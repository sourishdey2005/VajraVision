'use server';

/**
 * @fileOverview A predictive analysis AI agent that uses historical diagnostic data to predict future failures.
 *
 * - predictFutureFailures - A function that handles the prediction of future failures based on historical data.
 * - PredictFutureFailuresInput - The input type for the predictFutureFailures function.
 * - PredictFutureFailuresOutput - The return type for the predictFutureFailures function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictFutureFailuresInputSchema = z.object({
  historicalData: z
    .string()
    .describe(
      'Historical diagnostic data of transformers and electrical devices, including dates, conditions, and maintenance records.'
    ),
});
export type PredictFutureFailuresInput = z.infer<typeof PredictFutureFailuresInputSchema>;

const PredictFutureFailuresOutputSchema = z.object({
  predictedFailures: z
    .string()
    .describe(
      'A report detailing predicted future failures, including dates, affected components, and severity.'
    ),
  maintenanceRecommendations: z
    .string()
    .describe(
      'Proactive maintenance recommendations to prevent predicted failures, advising on necessary repairs, replacements, or further diagnostic tests.'
    ),
  riskAssessment: z
    .string()
    .describe(
      'An assessment of the risk associated with predicted failures, categorizing them as low, medium, or high based on their impact on device performance and safety.'
    ),
});
export type PredictFutureFailuresOutput = z.infer<typeof PredictFutureFailuresOutputSchema>;

export async function predictFutureFailures(
  input: PredictFutureFailuresInput
): Promise<PredictFutureFailuresOutput> {
  return predictFutureFailuresFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictFutureFailuresPrompt',
  input: {schema: PredictFutureFailuresInputSchema},
  output: {schema: PredictFutureFailuresOutputSchema},
  prompt: `You are an expert in predictive maintenance for electrical transformers and devices.
  Analyze the provided historical diagnostic data to predict potential future failures, offering proactive maintenance recommendations, and assessing the risk associated with each failure.

  Historical Data: {{{historicalData}}}

  Provide a detailed report including predicted failures, maintenance recommendations, and a risk assessment based on the historical data.
  `,
});

const predictFutureFailuresFlow = ai.defineFlow(
  {
    name: 'predictFutureFailuresFlow',
    inputSchema: PredictFutureFailuresInputSchema,
    outputSchema: PredictFutureFailuresOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
