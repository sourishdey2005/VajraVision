'use server';

/**
 * @fileOverview Generates proactive maintenance recommendations based on identified defects.
 *
 * - generateMaintenanceRecommendations - A function that generates maintenance recommendations.
 * - MaintenanceRecommendationsInput - The input type for the generateMaintenanceRecommendations function.
 * - MaintenanceRecommendationsOutput - The return type for the generateMaintenanceRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MaintenanceRecommendationsInputSchema = z.object({
  identifiedDefects: z
    .string()
    .describe("A description of the identified defects in the electrical transformer or device."),
  severityAssessment: z
    .string()
    .describe("The severity assessment of the identified defects (e.g., low, medium, high)."),
  deviceType: z
    .string()
    .describe("The type of electrical device (e.g., transformer, circuit breaker)."),
});
export type MaintenanceRecommendationsInput = z.infer<typeof MaintenanceRecommendationsInputSchema>;

const MaintenanceRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe("Proactive maintenance recommendations based on the identified defects."),
});
export type MaintenanceRecommendationsOutput = z.infer<typeof MaintenanceRecommendationsOutputSchema>;

export async function generateMaintenanceRecommendations(
  input: MaintenanceRecommendationsInput
): Promise<MaintenanceRecommendationsOutput> {
  return generateMaintenanceRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMaintenanceRecommendationsPrompt',
  input: {schema: MaintenanceRecommendationsInputSchema},
  output: {schema: MaintenanceRecommendationsOutputSchema},
  prompt: `You are an expert maintenance advisor for electrical devices.
  Based on the identified defects, their severity, and the device type, you will generate proactive maintenance recommendations.

  Identified Defects: {{{identifiedDefects}}}
  Severity Assessment: {{{severityAssessment}}}
  Device Type: {{{deviceType}}}

  Provide detailed and actionable maintenance recommendations to prevent future failures.`,
});

const generateMaintenanceRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateMaintenanceRecommendationsFlow',
    inputSchema: MaintenanceRecommendationsInputSchema,
    outputSchema: MaintenanceRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
