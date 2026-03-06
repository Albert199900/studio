
'use client';

/**
 * @fileOverview Client-side actions for Firestore mutations.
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
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  setDoc 
} from 'firebase/firestore';

const postSchema = z.object({
  description: z.string().min(3, 'Maudhui ni mafupi mno'),
  type: z.enum(['image', 'video', 'text']),
  url: z.string().optional(),
  creatorId: z.string(),
  creatorName: z.string(),
  backgroundColor: z.string().optional(),
});

export async function createPostAction(formData: FormData) {
  const rawData = {
    description: formData.get('description'),
    type: formData.get('type'),
    url: formData.get('url'),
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

    const { firestore } = initializeFirebase();
    
    addDoc(collection(firestore, 'posts'), {
      ...validated.data,
      timestamp: Date.now(),
      createdAt: serverTimestamp(),
      likesCount: 0,
      commentsCount: 0,
      url: validated.data.url || '',
    });
    
    return { success: true };
  } catch (e) {
    console.error('Create post error:', e);
    return { error: 'Hitilafu imetokea wakati wa kuchapisha.' };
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
    
    updateDoc(userRef, {
      mobileMoneyNumber: validated.data.mobileMoneyNumber || '',
      bankDetails: validated.data.bankDetails || '',
      bio: validated.data.bio || '',
      updatedAt: serverTimestamp(),
    });

    return { success: true };
  } catch (e) {
    console.error('Update payment error:', e);
    return { error: 'Imeshindikana kuhifadhi taarifa.' };
  }
}

export async function likePostAction(postId: string) {
  try {
    const { firestore } = initializeFirebase();
    const postRef = doc(firestore, 'posts', postId);
    updateDoc(postRef, {
      likesCount: increment(1)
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

    addDoc(commentsRef, {
      userId,
      userName,
      userAvatar: userAvatar || '',
      text,
      timestamp: Date.now()
    });

    updateDoc(postRef, {
      commentsCount: increment(1)
    });

    return { success: true };
  } catch (e) {
    console.error('Comment error:', e);
    return { error: 'Imeshindikana kuweka maoni.' };
  }
}

export async function followUserAction(followerId: string, followedId: string) {
  if (followerId === followedId) return { error: "Huwezi kujifuata mwenyewe." };
  
  try {
    const { firestore } = initializeFirebase();
    const followId = `${followerId}_${followedId}`;
    const followRef = doc(firestore, 'follows', followId);
    
    await setDoc(followRef, {
      followerId,
      followedId,
      timestamp: Date.now()
    });

    // Update counts
    updateDoc(doc(firestore, 'user_profiles', followerId), {
      followingCount: increment(1)
    });
    updateDoc(doc(firestore, 'user_profiles', followedId), {
      followersCount: increment(1)
    });

    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana kufuata.' };
  }
}

export async function unfollowUserAction(followerId: string, followedId: string) {
  try {
    const { firestore } = initializeFirebase();
    const followId = `${followerId}_${followedId}`;
    await deleteDoc(doc(firestore, 'follows', followId));

    updateDoc(doc(firestore, 'user_profiles', followerId), {
      followingCount: increment(-1)
    });
    updateDoc(doc(firestore, 'user_profiles', followedId), {
      followersCount: increment(-1)
    });

    return { success: true };
  } catch (e) {
    return { error: 'Imeshindikana kuacha kufuata.' };
  }
}

export async function handleGlobalSearch(query: string) {
  try {
    const results = await performGlobalSearch({ query });
    return { success: true, data: results };
  } catch (e) {
    console.error('Search error:', e);
    return { error: 'Pampu ya AI imeshindwa kupata majibu.' };
  }
}

export async function getCommunicationSummary(formData: FormData) {
  return { summary: "Maudhui ya mazungumzo yameshikiliwa (Mock)." };
}

export async function getSentimentAnalysis(formData: FormData) {
  return { sentiment: "Positive", score: 0.8, error: null };
}
