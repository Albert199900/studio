import { config } from 'dotenv';
config();

import '@/ai/flows/generate-communication-summary.ts';
import '@/ai/flows/analyze-sentiment-of-messages.ts';
import '@/ai/flows/global-search.ts';
import '@/ai/flows/moderate-content.ts';