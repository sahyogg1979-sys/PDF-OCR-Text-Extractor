
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Extracts text from a base64 encoded image using Gemini API.
 * @param base64Image The base64 encoded image string (without the data URL prefix).
 * @returns A promise that resolves to the extracted text.
 */
export const extractTextFromImage = async (base64Image: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    };

    const textPart = {
      text: "Perform OCR on this image. It may contain English or various Indian languages (like Hindi, Bengali, Tamil, etc.). Extract all text accurately. Return only the extracted text without any additional commentary, formatting, or explanations."
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
    });

    return response.text;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to extract text from the image using AI. Please try again.");
  }
};
