import dotenv from 'dotenv';
dotenv.config();

export const config = {
  groqApiKey: process.env.GROQ_API_KEY,
  groqApiUrl: process.env.GROQ_API_URL,
  port: process.env.PORT || 3000,
};