
'use server';

/**
 * @fileOverview Analyzes a single frame from a video stream for transformer defects.
 *
 * - analyzeTransformerImageStream - A function that analyzes a transformer image and returns a report.
 * - AnalyzeTransformerImageStreamInput - The input type for the analyzeTransformerImageStream function.
 * - AnalyzeTransformerImageStreamOutput - The return type for the analyzeTransformerImageStream function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTransformerImageStreamInputSchema = z.object({
  transformerImageDataUri: z
    .string()
    .describe(
      'A photo of a transformer from a video stream, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type AnalyzeTransformerImageStreamInput = z.infer<
  typeof AnalyzeTransformerImageStreamInputSchema
>;

const AnalyzeTransformerImageStreamOutputSchema = z.object({
  report: z.string().describe('A concise, real-time report of potential issues and their severity.'),
  defectsDetected: z.boolean().describe('Whether or not defects were detected in the image.'),
  severity: z
    .enum(['low', 'medium', 'high'])
    .describe('The severity of the detected defects.'),
});

export type AnalyzeTransformerImageStreamOutput = z.infer<
  typeof AnalyzeTransformerImageStreamOutputSchema
>;

export async function analyzeTransformerImageStream(
  input: AnalyzeTransformerImageStreamInput
): Promise<AnalyzeTransformerImageStreamOutput> {
  return analyzeTransformerImageStreamFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeTransformerImageStreamPrompt',
  input: {schema: AnalyzeTransformerImageStreamInputSchema},
  output: {schema: AnalyzeTransformerImageStreamOutputSchema},
  prompt: `You are an expert in analyzing transformer images for defects in real-time. The analysis needs to be fast.

You will analyze the provided transformer image from a video feed and generate a concise report highlighting potential issues and their severity. Be brief and to the point.

Analyze the following transformer image frame for defects:

Image: {{media url=transformerImageDataUri}}

Based on your analysis, provide a short report, indicate whether defects were detected, and assess the severity (low, medium, or high).`,
});

const analyzeTransformerImageStreamFlow = ai.defineFlow(
  {
    name: 'analyzeTransformerImageStreamFlow',
    inputSchema: AnalyzeTransformerImageStreamInputSchema,
    outputSchema: AnalyzeTransformerImageStreamOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
