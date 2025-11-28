'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { analyzeTransformerImage } from '@/ai/flows/analyze-transformer-image';
import type { AnalyzeTransformerImageOutput } from '@/ai/flows/analyze-transformer-image';
import { generateMaintenanceRecommendations } from '@/ai/flows/generate-maintenance-recommendations';
import type { MaintenanceRecommendationsOutput } from '@/ai/flows/generate-maintenance-recommendations';
import { predictFutureFailures } from '@/ai/flows/predict-future-failures';
import type { PredictFutureFailuresOutput } from '@/ai/flows/predict-future-failures';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import type { TextToSpeechOutput } from '@/ai/flows/text-to-speech';


async function fileToDataUri(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return `data:${file.type};base64,${buffer.toString('base64')}`;
}

// Defect Analysis Action
const analysisSchema = z.object({
  image: z.instanceof(File).refine(file => file.size > 0, "Image is required."),
});

export type AnalysisState = {
  result?: AnalyzeTransformerImageOutput;
  error?: string;
  formKey?: number;
};

export async function analyzeImageAction(prevState: AnalysisState, formData: FormData): Promise<AnalysisState> {
  const validatedFields = analysisSchema.safeParse({
    image: formData.get('image'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.image?.[0],
      formKey: prevState.formKey,
    };
  }

  try {
    const dataUri = await fileToDataUri(validatedFields.data.image);
    const result = await analyzeTransformerImage({ transformerImageDataUri: dataUri });
    return { result, formKey: (prevState.formKey ?? 0) + 1 };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
    return { error, formKey: prevState.formKey };
  }
}


// Maintenance Recommendation Action
const recommendationSchema = z.object({
  identifiedDefects: z.string(),
  severityAssessment: z.string(),
  deviceType: z.string().min(1, 'Device type is required.'),
});

export type RecommendationState = {
  result?: MaintenanceRecommendationsOutput;
  error?: string;
};

export async function generateRecommendationsAction(prevState: RecommendationState, formData: FormData): Promise<RecommendationState> {
  const validatedFields = recommendationSchema.safeParse({
    identifiedDefects: formData.get('identifiedDefects'),
    severityAssessment: formData.get('severityAssessment'),
    deviceType: formData.get('deviceType'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.deviceType?.[0],
    };
  }
  
  try {
    const result = await generateMaintenanceRecommendations(validatedFields.data);
    return { result };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred while generating recommendations.';
    return { error };
  }
}


// Predictive Analysis Action
const predictionSchema = z.object({
  historicalData: z.string().min(10, 'Historical data is required and must be descriptive enough for analysis.'),
});

export type PredictionState = {
  result?: PredictFutureFailuresOutput;
  error?: string;
};

export async function predictFailuresAction(prevState: PredictionState, formData: FormData): Promise<PredictionState> {
  const validatedFields = predictionSchema.safeParse({
    historicalData: formData.get('historicalData'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.historicalData?.[0],
    };
  }

  try {
    const result = await predictFutureFailures(validatedFields.data);
    revalidatePath('/predictive-analysis');
    return { result };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred during prediction.';
    return { error };
  }
}

// Text-to-Speech Action
const ttsSchema = z.object({
  text: z.string().min(1, 'Text is required for speech synthesis.'),
});

export type TTSState = {
  result?: TextToSpeechOutput;
  error?: string;
};

export async function textToSpeechAction(prevState: TTSState, formData: FormData): Promise<TTSState> {
  const validatedFields = ttsSchema.safeParse({
    text: formData.get('text'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.text?.[0],
    };
  }
  
  try {
    const result = await textToSpeech(validatedFields.data);
    return { result };
  } catch (e) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred during speech synthesis.';
    return { error };
  }
}
