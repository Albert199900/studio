'use server';

import { generateCommunicationSummary } from '@/ai/flows/generate-communication-summary';
import { analyzeSentimentOfMessages } from '@/ai/flows/analyze-sentiment-of-messages';
import { moderateContent } from '@/ai/flows/moderate-content';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

const summarySchema = z.object({
  communicationsData: z.string(),
});

export async function getCommunicationSummary(formData: FormData) {
  const rawData = {
    communicationsData: formData.get('communicationsData'),
  };
  const validated = summarySchema.safeParse(rawData);
  if (!validated.success) {
    return { error: 'Invalid input.' };
  }
  try {
    const result = await generateCommunicationSummary(validated.data);
    revalidatePath('/reports');
    return { summary: result.summary };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to generate summary.' };
  }
}

const sentimentSchema = z.object({
  messages: z.string(),
});

export async function getSentimentAnalysis(formData: FormData) {
  const rawData = {
    messages: formData.get('messages'),
  };
  const validated = sentimentSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: 'Invalid input.' };
  }
  if (!validated.data.messages) {
    return { sentiment: null, score: null, error: 'Messages cannot be empty.' };
  }
  try {
    const result = await analyzeSentimentOfMessages(validated.data);
    revalidatePath('/reports');
    return { sentiment: result.sentiment, score: result.score, error: null };
  } catch (e) {
    console.error(e);
    return { sentiment: null, score: null, error: 'Failed to analyze sentiment.' };
  }
}

const postSchema = z.object({
  description: z.string().min(5, 'Maelezo ni mafupi mno'),
  type: z.enum(['image', 'video']),
  url: z.string(), // This would be the storage URL in production
});

export async function createPostAction(formData: FormData) {
  const rawData = {
    description: formData.get('description'),
    type: formData.get('type'),
    url: formData.get('url'),
  };

  const validated = postSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.errors[0].message };
  }

  // AI Moderation
  try {
    const moderation = await moderateContent({ text: validated.data.description });
    if (!moderation.isSafe) {
      return { error: `Maudhui yamezuiliwa: ${moderation.reason}` };
    }

    // Note: In a production app, we would upload the local file to Firebase Storage
    // and save the returned URL to Firestore. For this prototype, we simulate success.
    
    revalidatePath('/dashboard');
    revalidatePath('/profile');
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: 'Hitilafu imetokea wakati wa kukagua maudhui.' };
  }
}
