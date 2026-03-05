'use client';

/**
 * @fileOverview Client-side actions for Firestore mutations.
 * Inatumia Client SDK kuruhusu optimistic updates na offline support.
 */

import { moderateContent } from '@/ai/flows/moderate-content';
import { performGlobalSearch } from '@/ai/flows/global-search.ts';
import { z } from 'zod';
import { initializeFirebase } from '@/firebase';
import { collection, addDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';

const postSchema = z.object({
  description: z.string().min(5, 'Maelezo ni mafupi mno'),
  type: z.enum(['image', 'video']),
  url: z.string(),
  creatorId: z.string(),
  creatorName: z.string(),
});

/**
 * Kutengeneza post mpya baada ya AI kukagua usalama.
 */
export async function createPostAction(formData: FormData) {
  const rawData = {
    description: formData.get('description'),
    type: formData.get('type'),
    url: formData.get('url'),
    creatorId: formData.get('creatorId'),
    creatorName: formData.get('creatorName'),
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
    });
    
    return { success: true };
  } catch (e) {
    return { error: 'Hitilafu imetokea wakati wa kuchapisha.' };
  }
}

/**
 * Kusasisha taarifa za malipo (Mobile Money/Bank) za mtumiaji.
 */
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
    return { error: 'Imeshindikana kuhifadhi taarifa.' };
  }
}

/**
 * AI Global Search Action
 */
export async function handleGlobalSearch(query: string) {
  try {
    const results = await performGlobalSearch({ query });
    return { success: true, data: results };
  } catch (e) {
    return { error: 'Pampu ya AI imeshindwa kupata majibu.' };
  }
}

export async function getCommunicationSummary(formData: FormData) {
  return { summary: "Maudhui ya mazungumzo yameshikiliwa (Mock)." };
}

export async function getSentimentAnalysis(formData: FormData) {
  return { sentiment: "Positive", score: 0.8, error: null };
}