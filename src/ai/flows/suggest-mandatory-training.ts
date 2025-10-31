'use server';

/**
 * @fileOverview Suggests mandatory training modules for a new starter based on their department and job role.
 *
 * - suggestMandatoryTraining - A function that suggests which mandatory training a new starter must take immediately.
 * - SuggestMandatoryTrainingInput - The input type for the suggestMandatoryTraining function.
 * - SuggestMandatoryTrainingOutput - The return type for the suggestMandatoryTraining function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMandatoryTrainingInputSchema = z.object({
  department: z.string().describe('The department the new starter belongs to.'),
  jobRole: z.string().describe('The job role of the new starter.'),
});
export type SuggestMandatoryTrainingInput = z.infer<typeof SuggestMandatoryTrainingInputSchema>;

const SuggestMandatoryTrainingOutputSchema = z.object({
  mandatoryTrainings: z
    .array(z.string())
    .describe(
      'A list of mandatory training modules that the new starter must take immediately.'
    ),
  reasoning: z.string().describe('The reasoning behind the suggested mandatory trainings.'),
});
export type SuggestMandatoryTrainingOutput = z.infer<typeof SuggestMandatoryTrainingOutputSchema>;

export async function suggestMandatoryTraining(
  input: SuggestMandatoryTrainingInput
): Promise<SuggestMandatoryTrainingOutput> {
  return suggestMandatoryTrainingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMandatoryTrainingPrompt',
  input: {schema: SuggestMandatoryTrainingInputSchema},
  output: {schema: SuggestMandatoryTrainingOutputSchema},
  prompt: `You are an AI-powered compliance oracle for warehouse training.

  Based on the new starter's department and job role, suggest which mandatory training modules they must take immediately to meet the most critical compliance requirements.

  Department: {{{department}}}
  Job Role: {{{jobRole}}}`,
});

const suggestMandatoryTrainingFlow = ai.defineFlow(
  {
    name: 'suggestMandatoryTrainingFlow',
    inputSchema: SuggestMandatoryTrainingInputSchema,
    outputSchema: SuggestMandatoryTrainingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
