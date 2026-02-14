import { GoogleGenerativeAI } from '@google/generative-ai';
import config from './index';

// Initialize Gemini AI client
const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

// Get the generative model (using gemini-pro for text generation)
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });

export default geminiModel;
