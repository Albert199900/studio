
'use server';

/**
 * @fileOverview AI content moderation flow to detect inappropriate content.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModerateContentInputSchema = z.object({
  text: z.string().describe('Maudhui ya maandishi yanayopaswa kukaguliwa.'),
});

const ModerateContentOutputSchema = z.object({
  isSafe: z.boolean().describe('Ikiwa maudhui ni salama au la.'),
  reason: z.string().optional().describe('Sababu ikiwa si salama.'),
});

export async function moderateContent(input: z.infer<typeof ModerateContentInputSchema>) {
  return moderateContentFlow(input);
}

const moderateContentPrompt = ai.definePrompt({
  name: 'moderateContentPrompt',
  input: {schema: ModerateContentInputSchema},
  output: {schema: ModerateContentOutputSchema},
  prompt: `Wewe ni msimamizi wa maudhui (content moderator) kwa ajili ya app ya Tanzania inayoitwa WSendy.
  Kazi yako ni kukagua kama maandishi yafuatayo ni salama kwa watumiaji wote.
  
  Maudhui yasiyofaa ni pamoja na:
  - Lugha ya matusi au kashfa
  - Maudhui ya ngono au uchi
  - Chuki dhidi ya dini au kabila
  - Uhasama na vitisho
  
  Maandishi: {{{text}}}`,
});

const moderateContentFlow = ai.defineFlow(
  {
    name: 'moderateContentFlow',
    inputSchema: ModerateContentInputSchema,
    outputSchema: ModerateContentOutputSchema,
  },
  async input => {
    const {output} = await moderateContentPrompt(input);
    return output!;
  }
);
