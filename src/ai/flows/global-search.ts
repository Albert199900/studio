'use server';

/**
 * @fileOverview AI-powered global search flow for WSendy.
 * Provides results from both internal logic and general knowledge.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GlobalSearchInputSchema = z.object({
  query: z.string().describe('The search query entered by the user.'),
});

const GlobalSearchOutputSchema = z.object({
  summary: z.string().describe('An AI summary answering the query.'),
  results: z.array(z.object({
    title: z.string(),
    description: z.string(),
    type: z.enum(['internal', 'external']),
    url: z.string().optional()
  })).describe('Specific search result items.'),
});

export async function performGlobalSearch(input: z.infer<typeof GlobalSearchInputSchema>) {
  return globalSearchFlow(input);
}

const globalSearchPrompt = ai.definePrompt({
  name: 'globalSearchPrompt',
  input: { schema: GlobalSearchInputSchema },
  output: { schema: GlobalSearchOutputSchema },
  prompt: `You are the WSendy AI Search assistant for a Tanzanian social platform. 
  The user is searching for: "{{{query}}}".
  
  Provide a helpful summary and a list of results. 
  If the query is about Tanzanian talents, sports, or local news, prioritize that.
  Include "external" results from your general knowledge to help the user find what they need even if it is not on WSendy.
  
  Format the output as a clean summary and a list of relevant items.`,
});

const globalSearchFlow = ai.defineFlow(
  {
    name: 'globalSearchFlow',
    inputSchema: GlobalSearchInputSchema,
    outputSchema: GlobalSearchOutputSchema,
  },
  async (input) => {
    const { output } = await globalSearchPrompt(input);
    return output!;
  }
);