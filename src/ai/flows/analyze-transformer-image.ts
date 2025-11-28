// src/ai/flows/analyze-transformer-image.ts
'use server';

/**
 * @fileOverview Analyzes transformer images for defects and provides a report.
 *
 * - analyzeTransformerImage - A function that analyzes a transformer image and returns a report.
 * - AnalyzeTransformerImageInput - The input type for the analyzeTransformerImage function.
 * - AnalyzeTransformerImageOutput - The return type for the analyzeTransformerImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTransformerImageInputSchema = z.object({
  transformerImageDataUri: z
    .string()
    .describe(
      'A photo of a transformer, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type AnalyzeTransformerImageInput = z.infer<
  typeof AnalyzeTransformerImageInputSchema
>;

const AnalyzeTransformerImageOutputSchema = z.object({
  report: z.string().describe('A detailed report of potential issues and their severity.'),
  defectsDetected: z.boolean().describe('Whether or not defects were detected in the image.'),
  severity: z
    .enum(['low', 'medium', 'high'])
    .describe('The severity of the detected defects.'),
});

export type AnalyzeTransformerImageOutput = z.infer<
  typeof AnalyzeTransformerImageOutputSchema
>;

export async function analyzeTransformerImage(
  input: AnalyzeTransformerImageInput
): Promise<AnalyzeTransformerImageOutput> {
  return analyzeTransformerImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeTransformerImagePrompt',
  input: {schema: AnalyzeTransformerImageInputSchema},
  output: {schema: AnalyzeTransformerImageOutputSchema},
  prompt: `You are an expert in analyzing transformer images for defects.

You will analyze the provided transformer image and generate a report highlighting potential issues and their severity.

Analyze the following transformer image for defects:

Image: {{media url=transformerImageDataUri}}

Based on your analysis, provide a detailed report, indicate whether defects were detected, and assess the severity of the defects (low, medium, or high).`,
});

const analyzeTransformerImageFlow = ai.defineFlow(
  {
    name: 'analyzeTransformerImageFlow',
    inputSchema: AnalyzeTransformerImageInputSchema,
    outputSchema: AnalyzeTransformerImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
