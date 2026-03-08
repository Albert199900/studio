'use client';

/**
 * @fileOverview Client-side actions for Firestore and Storage mutations.
 */

import { moderateContent } from '@/ai/flows/moderate-content';
import { performGlobalSearch } from '@/ai/flows/global-search.ts';
import { z } from 'zod';
import { initializeFirebase } from '@/firebase';
import { 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  serverTimestamp, 
  increment, 
  setDoc,
  getDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const postSchema = z.object({
  description: z.string().min(3, 'Maudhui ni mafupi mno'),
  type: z.enum(['image', 'video', 'text']),
  creatorId: z.string(),
  creatorName: z.string(),
  backgroundColor: z.string().optional(),
});

export async function createPostAction(formData: FormData, file?: File | null) {
  const rawData = {
    description: formData.get('description'),
    type: formData.get('type'),
    creatorId: formData.get('creatorId'),
    creatorName: formData.get('creatorName'),
    backgroundColor: formData.get('backgroundColor'),
  };

  const validated = postSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.errors[0].message };
  }

  try {
    const moderation = await moderateContent({ text: validated.data.description });
    if (!moderation.isSafe) {
      return { error: `Maudhui yamezuiliwa: ${moderation.reason}` };
    }

    const { firestore, storage } = initializeFirebase();
    let finalUrl = '';

    // Handle File Upload to Storage first to get a permanent URL
    if (validated.data.type !== 'text' && file) {
      const storagePath = `posts/${validated.data.creatorId}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadResult = await uploadBytes(storageRef, file);
      finalUrl = await getDownloadURL(uploadResult.ref);
    }

    const postsRef = collection(firestore, 'posts');
    const newPostData = {
      ...validated.data,
      timestamp: Date.now(),
      createdAt: serverTimestamp(),
      likesCount: 0,
      commentsCount: 0,
      url: finalUrl,
    };

    // Non-blocking Firestore write
    addDoc(postsRef, newPostData)
      .catch(async (serverError) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'posts',
          operation: 'create',
          requestResourceData: newPostData,
        }));
      });
    
    return { success: true };
  } catch (e: any) {
    console.error('Create post error:', e);
    return { error: e.message || 'Hitilafu imetokea wakati wa kuchapisha.' };
  }
}

export async function updatePaymentInfoAction(formData: FormData) {
  const rawData = {
    userId: formData.get('userId'),
    mobileMoneyNumber: formData.get('mobileMoneyNumber'),
    bankDetails: formData.get('bankDetails'),
    bio: formData.get('bio'),
  };

  const validated = z.object({
    userId: z.string(),
    mobileMoneyNumber: z.string().optional(),
    bankDetails: z.string().optional(),
    bio: z.string().optional(),
  }).safeParse(rawData);

  if (!validated.success) {
    return { error: 'Taarifa haziko sahihi.' };
  }

  try {
    const { firestore } = initializeFirebase();
    const userRef = doc(firestore, 'user_profiles', validated.data.userId);
    const updateData = {
      mobileMoneyNumber: validated.data.mobileMoneyNumber || '',
      bankDetails: validated.data.bankDetails || '',
      bio: validated.data.bio || '',
      updatedAt: serverTimestamp(),
    };

    updateDoc(userRef, updateData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: updateData,
        }));
      });

    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana kuhifadhi taarifa.' };
  }
}

export async function likePostAction(postId: string) {
  try {
    const { firestore } = initializeFirebase();
    const postRef = doc(firestore, 'posts', postId);
    updateDoc(postRef, {
      likesCount: increment(1)
    }).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: postRef.path,
        operation: 'update',
        requestResourceData: { likesCount: 'increment' },
      }));
    });
    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana ku-like.' };
  }
}

export async function addCommentAction(postId: string, userId: string, userName: string, text: string, userAvatar?: string) {
  try {
    const moderation = await moderateContent({ text });
    if (!moderation.isSafe) {
      return { error: `Maoni yamezuiliwa: ${moderation.reason}` };
    }

    const { firestore } = initializeFirebase();
    const postRef = doc(firestore, 'posts', postId);
    const commentsRef = collection(postRef, 'comments');
    const commentData = {
      userId,
      userName,
      userAvatar: userAvatar || '',
      text,
      timestamp: Date.now()
    };

    addDoc(commentsRef, commentData)
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: `posts/${postId}/comments`,
          operation: 'create',
          requestResourceData: commentData,
        }));
      });

    updateDoc(postRef, {
      commentsCount: increment(1)
    }).catch(() => {});

    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana kuweka maoni.' };
  }
}

export async function followUserAction(followerId: string, followedId: string) {
  if (followerId === followedId) return { error: "Huwezi kujifuata mwenyewe." };
  
  try {
    const { firestore } = initializeFirebase();
    const followId = `${followerId}_${followedId}`;
    const followRef = doc(firestore, 'follows', followId);
    
    setDoc(followRef, {
      followerId,
      followedId,
      timestamp: Date.now()
    }).catch(async () => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: followRef.path,
        operation: 'write',
        requestResourceData: { followerId, followedId },
      }));
    });

    const followerProfileRef = doc(firestore, 'user_profiles', followerId);
    const followedProfileRef = doc(firestore, 'user_profiles', followedId);

    updateDoc(followerProfileRef, {
      followingCount: increment(1)
    }).catch(() => {});
    
    updateDoc(followedProfileRef, {
      followersCount: increment(1)
    }).catch(() => {});

    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana kufuata.' };
  }
}

export async function handleGlobalSearch(query: string) {
  try {
    const results = await performGlobalSearch({ query });
    return { success: true, data: results };
  } catch (e) {
    return { error: 'Pampu ya AI imeshindwa kupata majibu.' };
  }
}