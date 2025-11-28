
import { config } from 'dotenv';
config();

import '@/ai/flows/predict-future-failures.ts';
import '@/ai/flows/analyze-transformer-image.ts';
import '@/ai/flows/generate-maintenance-recommendations.ts';
import '@/ai/flows/analyze-transformer-image-stream.ts';
import '@/ai/flows/text-to-speech.ts';
