import axios from 'axios';
import { config } from '../config/dotenv.js';

export async function askGrok(userMessage) {
  const response = await axios.post(
    `${config.groqApiUrl}/chat/completions`,
    {
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 1024,
    },
    {
      headers: {
        Authorization: `Bearer ${config.groqApiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data.choices[0].message.content;
}