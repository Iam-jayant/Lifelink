import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

export async function chatWithGemini(message: string, conversationHistory: { role: string; text: string }[] = []) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const context = `You are a helpful healthcare assistant for LifeLink, a platform for organ donation, blood donation, and health records management. 
    Provide accurate, compassionate medical information. Always recommend consulting healthcare professionals for serious concerns.
    Be concise but informative. If asked about blood donation, organ donation, or health records, provide relevant guidance.`;

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: context }],
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I will provide helpful healthcare information while encouraging users to consult medical professionals for serious concerns.' }],
        },
        ...conversationHistory.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        })),
      ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error:', error);
    return 'I apologize, but I am having trouble processing your request. Please try again later.';
  }
}

