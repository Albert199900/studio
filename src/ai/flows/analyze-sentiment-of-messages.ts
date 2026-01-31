'use server';

/**
 * @fileOverview A Genkit flow for analyzing the sentiment of user messages.
 *
 * - analyzeSentimentOfMessages - A function that analyzes the sentiment of user messages.
 * - AnalyzeSentimentOfMessagesInput - The input type for the analyzeSentimentOfMessages function.
 * - AnalyzeSentimentOfMessagesOutput - The return type for the analyzeSentimentOfMessages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSentimentOfMessagesInputSchema = z.object({
  messages: z.string().describe('The messages to analyze.'),
});
export type AnalyzeSentimentOfMessagesInput = z.infer<typeof AnalyzeSentimentOfMessagesInputSchema>;

const AnalyzeSentimentOfMessagesOutputSchema = z.object({
  sentiment: z.string().describe('The sentiment of the messages.'),
  score: z.number().describe('The sentiment score of the messages.'),
});
export type AnalyzeSentimentOfMessagesOutput = z.infer<typeof AnalyzeSentimentOfMessagesOutputSchema>;

export async function analyzeSentimentOfMessages(
  input: AnalyzeSentimentOfMessagesInput
): Promise<AnalyzeSentimentOfMessagesOutput> {
  return analyzeSentimentOfMessagesFlow(input);
}

const analyzeSentimentOfMessagesPrompt = ai.definePrompt({
  name: 'analyzeSentimentOfMessagesPrompt',
  input: {schema: AnalyzeSentimentOfMessagesInputSchema},
  output: {schema: AnalyzeSentimentOfMessagesOutputSchema},
  prompt: `You are a sentiment analysis expert. Analyze the sentiment of the following messages and provide a sentiment and a score between -1 and 1.

Messages: {{{messages}}}`,
});

const analyzeSentimentOfMessagesFlow = ai.defineFlow(
  {
    name: 'analyzeSentimentOfMessagesFlow',
    inputSchema: AnalyzeSentimentOfMessagesInputSchema,
    outputSchema: AnalyzeSentimentOfMessagesOutputSchema,
  },
  async input => {
    const {output} = await analyzeSentimentOfMessagesPrompt(input);
    return output!;
  }
);
