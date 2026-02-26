import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Slide {
  title: string;
  content: string[];
}

export interface PresentationData {
  title: string;
  slides: Slide[];
}

export async function generateSlides(topic: string): Promise<PresentationData> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Mavzu: ${topic}. Ushbu mavzu bo'yicha prezentatsiya uchun slaydlar strukturasini yaratib ber. Har bir slayd sarlavha va bir nechta punktlardan iborat bo'lsin. Kamida 5 ta slayd bo'lsin.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: "Prezentatsiyaning umumiy sarlavhasi",
          },
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "Slayd sarlavhasi",
                },
                content: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Slayd ichidagi asosiy punktlar",
                },
              },
              required: ["title", "content"],
            },
          },
        },
        required: ["title", "slides"],
      },
    },
  });

  try {
    return JSON.parse(response.text || "{}") as PresentationData;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Slaydlarni yaratishda xatolik yuz berdi.");
  }
}
