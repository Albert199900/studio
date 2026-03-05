'use client';

/**
 * @fileOverview Client-side actions for Firestore mutations.
 * Inatumia Client SDK kuruhusu optimistic updates na offline support.
 * Imeondolewa 'revalidatePath' kwa sababu haifanyi kazi kwenye Client Components.
 */

import { moderateContent } from '@/ai/flows/moderate-content';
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
    // AI Content Moderation - Hii inaita Server Flow
    const moderation = await moderateContent({ text: validated.data.description });
    if (!moderation.isSafe) {
      return { error: `Maudhui yamezuiliwa: ${moderation.reason}` };
    }

    const { firestore } = initializeFirebase();
    
    // Tunatumia Client SDK hapa. Hatutumii await kuzuia blocking ya UI.
    addDoc(collection(firestore, 'posts'), {
      ...validated.data,
      timestamp: Date.now(),
      createdAt: serverTimestamp(),
      likesCount: 0,
    });
    
    return { success: true };
  } catch (e) {
    console.error('Create Post Error:', e);
    return { error: 'Hitilafu imetokea wakati wa kuchapisha.' };
  }
}

const paymentInfoSchema = z.object({
  userId: z.string(),
  mobileMoneyNumber: z.string().optional(),
  bankDetails: z.string().optional(),
  bio: z.string().optional(),
});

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

  const validated = paymentInfoSchema.safeParse(rawData);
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
    console.error('Update Payment Error:', e);
    return { error: 'Imeshindikana kuhifadhi taarifa.' };
  }
}

/** Mock functions kwa ajili ya AI summary na sentiment */
export async function getCommunicationSummary(formData: FormData) {
  return { summary: "Maudhui ya mazungumzo yameshikiliwa (Mock)." };
}

export async function getSentimentAnalysis(formData: FormData) {
  return { sentiment: "Positive", score: 0.8, error: null };
}
