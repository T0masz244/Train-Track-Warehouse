
'use server';

import { generateRenewalDate } from '@/ai/flows/generate-renewal-date';
import type { GenerateRenewalDateInput } from '@/ai/flows/generate-renewal-date';

export async function getRenewalDateAction(input: {
  taskType: string;
  localRegulations: string;
}) {
  const aiInput: GenerateRenewalDateInput = {
    ...input,
    currentDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
  };

  try {
    const result = await generateRenewalDate(aiInput);
    return { success: true, data: result };
  } catch (error) {
    console.error('AI Error:', error);
    return { success: false, error: 'Failed to generate renewal date.' };
  }
}
