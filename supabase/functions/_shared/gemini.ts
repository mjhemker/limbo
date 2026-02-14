import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai@0.21.0';

const apiKey = Deno.env.get('GEMINI_API_KEY');

if (!apiKey) {
  throw new Error('GEMINI_API_KEY environment variable is not set');
}

const genAI = new GoogleGenerativeAI(apiKey);

// Use gemini-2.5-flash (latest stable, fast and cost-effective)
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
