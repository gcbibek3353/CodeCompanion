import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY
});

const GoogleModel = google('gemini-2.5-flash');

export const ai = async (message: string, systemPrompt?: string) => {
    const finalPrompt = systemPrompt ? `${systemPrompt}\n${message}` : message;

    const { text } = await generateText({
        model: GoogleModel,
        prompt: finalPrompt,
    });

    return text.trim(); 
};

ai('Hello, how are you?');