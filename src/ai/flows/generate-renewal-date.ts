'use server';

/**
 * @fileOverview Automatically generates renewal dates for tasks based on task type and local regulations.
 *
 * - generateRenewalDate - A function that handles the renewal date generation process.
 * - GenerateRenewalDateInput - The input type for the generateRenewalDate function.
 * - GenerateRenewalDateOutput - The return type for the generateRenewalDate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRenewalDateInputSchema = z.object({
  taskType: z
    .string()
    .describe('The type of task, e.g., safety training, equipment operation.'),
  localRegulations: z
    .string()
    .describe('Information about local regulations affecting the task.'),
  currentDate: z.string().describe('The current date.'),
});
export type GenerateRenewalDateInput = z.infer<typeof GenerateRenewalDateInputSchema>;

const GenerateRenewalDateOutputSchema = z.object({
  renewalDate: z
    .string()
    .describe(
      'The calculated renewal date based on task type and local regulations.'
    ),
  reasoning: z
    .string()
    .describe('The reasoning behind the calculated renewal date.'),
});
export type GenerateRenewalDateOutput = z.infer<typeof GenerateRenewalDateOutputSchema>;

export async function generateRenewalDate(
  input: GenerateRenewalDateInput
): Promise<GenerateRenewalDateOutput> {
  return generateRenewalDateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRenewalDatePrompt',
  input: {schema: GenerateRenewalDateInputSchema},
  output: {schema: GenerateRenewalDateOutputSchema},
  prompt: `You are an expert in regulatory compliance and training schedules.\n
  Based on the task type, local regulations, and current date, determine the appropriate renewal date for the task.\n  Provide a brief explanation of your reasoning. The current date is: {{{currentDate}}}.\n
  Task Type: {{{taskType}}}\n  Local Regulations: {{{localRegulations}}}\n
  Consider these examples:\n
  - Task Type: Safety Training, Local Regulations: OSHA guidelines require annual safety training renewal, Renewal Date: [calculated date one year from now].\n  - Task Type: Equipment Operation, Local Regulations: Company policy requires equipment operation certification every two years, Renewal Date: [calculated date two years from now].\n  `,
});

const generateRenewalDateFlow = ai.defineFlow(
  {
    name: 'generateRenewalDateFlow',
    inputSchema: GenerateRenewalDateInputSchema,
    outputSchema: GenerateRenewalDateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
