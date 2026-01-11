
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const API_KEY = process.env.API_KEY || "";

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    interactions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          drugs: { type: Type.ARRAY, items: { type: Type.STRING } },
          severity: { type: Type.STRING, description: "One of: High, Moderate, Low, Safe" },
          description: { type: Type.STRING },
          recommendation: { type: Type.STRING }
        },
        required: ["drugs", "severity", "description", "recommendation"]
      }
    },
    sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
    contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
    personalizedCautions: { type: Type.ARRAY, items: { type: Type.STRING } },
    summary: { type: Type.STRING }
  },
  required: ["interactions", "sideEffects", "contraindications", "personalizedCautions", "summary"]
};

export const analyzePrescriptionAI = async (text: string, imageBase64?: string, useThinking?: boolean): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const model = "gemini-3-pro-preview";
  
  const contents: any[] = [{ text: `Analyze the following medical prescription for drug interactions, side effects, and contraindications. ${text}` }];
  
  if (imageBase64) {
    contents.unshift({
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageBase64,
      },
    });
  }

  const config: any = {
    responseMimeType: "application/json",
    responseSchema: ANALYSIS_SCHEMA,
  };

  if (useThinking) {
    config.thinkingConfig = { thinkingBudget: 32768 };
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config,
  });

  const result = JSON.parse(response.text);
  return result as AnalysisResult;
};

export const editImageAI = async (imageBase64: string, prompt: string): Promise<string | undefined> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: 'image/png',
          },
        },
        { text: prompt },
      ],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return undefined;
};
