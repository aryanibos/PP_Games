
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMissionIntel(wave: number, isBoss: boolean): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a short, gritty, futuristic mission intel for a soldier fighting mutant rats in an old industrial factory. Wave number: ${wave}. ${isBoss ? 'This is the BOSS level.' : ''}. Maximum 2 sentences. Sound like a military dispatcher.`,
      config: {
        temperature: 0.7,
      },
    });
    return response.text || "Purge the infestation. No survivors.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Mission update: Heavy resistance expected.";
  }
}
