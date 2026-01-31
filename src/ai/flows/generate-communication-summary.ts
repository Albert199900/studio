'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating summaries of user communications.
 *
 * - generateCommunicationSummary - A function that triggers the communication summary flow.
 * - GenerateCommunicationSummaryInput - The input type for the generateCommunicationSummary function.
 * - GenerateCommunicationSummaryOutput - The output type for the generateCommunicationSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCommunicationSummaryInputSchema = z.object({
  communicationsData: z.string().describe('A string containing the communication data to summarize.'),
});
export type GenerateCommunicationSummaryInput = z.infer<typeof GenerateCommunicationSummaryInputSchema>;

const GenerateCommunicationSummaryOutputSchema = z.object({
  summary: z.string().describe('A summary of the communications data.'),
});
export type GenerateCommunicationSummaryOutput = z.infer<typeof GenerateCommunicationSummaryOutputSchema>;

export async function generateCommunicationSummary(input: GenerateCommunicationSummaryInput): Promise<GenerateCommunicationSummaryOutput> {
  return generateCommunicationSummaryFlow(input);
}

const communicationSummaryPrompt = ai.definePrompt({
  name: 'communicationSummaryPrompt',
  input: {schema: GenerateCommunicationSummaryInputSchema},
  output: {schema: GenerateCommunicationSummaryOutputSchema},
  prompt: `Summarize the following communications data.  Identify key topics, trends, and important points.\n\nCommunications Data:\n{{{communicationsData}}}`,
});

const generateCommunicationSummaryFlow = ai.defineFlow(
  {
    name: 'generateCommunicationSummaryFlow',
    inputSchema: GenerateCommunicationSummaryInputSchema,
    outputSchema: GenerateCommunicationSummaryOutputSchema,
  },
  async input => {
    const {output} = await communicationSummaryPrompt(input);
    return output!;
  }
);
