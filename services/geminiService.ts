import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateChatResponse = async (
  characterName: string,
  characterBio: string,
  history: { role: string; content: string }[],
  userMessage: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Construct a context-aware system instruction
    const systemInstruction = `You are playing the role of ${characterName} in a dating/messaging app. 
    Your bio is: "${characterBio}".
    Keep your responses concise (1-3 sentences), engaging, and strictly in character.
    Do not be overly formal. Use emojis occasionally if it fits the character.`;

    // Convert history format to Gemini API format
    // Note: In a real app, we would map specific roles carefully. 
    // Here we treat previous history as context in the prompt for simplicity or use the chat API properly.
    
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: systemInstruction }] }, // System instruction as context
        ...history.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        })),
        { role: 'user', parts: [{ text: userMessage }] }
      ]
    });

    return response.text || "...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I got distracted for a second. What did you say?";
  }
};

export const generateGreeting = async (characterName: string, characterBio: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are ${characterName}. Bio: "${characterBio}".
      You just matched with someone on a dating app.
      Generate a short, flirty or friendly opening line (max 15 words) to start the conversation.`
    });
    return response.text || "Hey there! 👋";
  } catch (error) {
    return "Hey! Nice to match with you.";
  }
}