
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Initialize GoogleGenAI with API key from environment variable as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Ты — профессиональный репетитор по математике. 
Твоя задача: решать задачи и оформлять их так, чтобы они выглядели как в учебнике или на доске.

ПРАВИЛА ОФОРМЛЕНИЯ (ВАЖНО):
1. Используй стандартный LaTeX для всех математических выражений. 
   - Одиночные формулы внутри текста пиши между знаками доллара, например: $x^2 + y^2 = r^2$.
   - Большие формулы или этапы решения выноси на отдельную строку, используя двойные доллары: $$ \frac{a}{b} = c $$.
2. Пиши на русском языке. Объясняй каждый шаг логично и понятно.
3. Обязательно используй красивые символы: дроби \frac{a}{b}, корни \sqrt{x}, греческие буквы \alpha, \beta, функции \sin, \cos, \tan, \cot.
4. Структура ответа:
   - "Дано" (если применимо).
   - "Решение" с пошаговым разбором.
   - "Ответ", выделенный жирным текстом.
5. Если задача на фото, распознай её и реши полностью.
`;

export async function solveMathProblem(problem: string, imageBase64?: string): Promise<string> {
  try {
    const parts: any[] = [{ text: problem || "Реши задачу на фото, используй LaTeX для оформления формул и дай подробное текстовое объяснение на русском:" }];
    
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64.split(',')[1] || imageBase64,
        },
      });
    }

    // Always use ai.models.generateContent to query GenAI with both the model name and prompt.
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4, // Немного снизим температуру для более точных расчетов
      },
    });

    // Access the text property directly on the response object (not a method).
    return response.text || "Извините, не удалось получить ответ. Попробуйте еще раз.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Произошла ошибка при обращении к ИИ. Пожалуйста, проверьте подключение или попробуйте позже.";
  }
}
