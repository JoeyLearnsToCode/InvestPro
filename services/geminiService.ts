import { GoogleGenAI, Type } from "@google/genai";
import { Category } from "../types";

const getAI = () => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return ai;
}

export const parseAssetsWithGemini = async (
  input: { text?: string; imageBase64?: string; mimeType?: string },
  existingCategories: Category[]
): Promise<any[]> => {
  const ai = getAI();
  const categoryNames = existingCategories.map(c => c.name).join(", ");
  const prompt = `
    你是一个专业的投资组合助手。分析提供的输入（文本或图片），它代表了一系列投资资产。
    
    请为每个资产提取以下信息：
    1. 名称 (Name) (例如 "腾讯控股", "易方达蓝筹精选")
    2. 代码 (Code) (股票代码、基金代码或唯一标识符, 例如 "00700", "005827"). 如果没有，尽量猜测或留空。
    3. 市值/金额 (Value) (当前的持仓金额，纯数字).
    
    同时，尝试将每个资产归类到以下现有类别之一: [${categoryNames}].
    如果不匹配，请使用最接近的匹配项或通用名称，如 "股票" 或 "其他"。
  `;

  const parts: any[] = [{ text: prompt }];

  if (input.imageBase64 && input.mimeType) {
    parts.push({
      inlineData: {
        data: input.imageBase64,
        mimeType: input.mimeType,
      },
    });
  }

  if (input.text) {
    parts.push({ text: `这里是文本数据: ${input.text}` });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: parts
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            code: { type: Type.STRING },
            value: { type: Type.NUMBER },
            suggestedCategory: { type: Type.STRING }
          },
          required: ["name", "value"]
        }
      }
    }
  });

  if (response.text) {
    try {
      return JSON.parse(response.text);
    } catch (e) {
      console.error("Failed to parse JSON", e);
      return [];
    }
  }
  
  return [];
};