
import { GoogleGenAI, Type } from "@google/genai";
import { AppConfig, PowerDataPoint, PowerStation, DispatchStrategy } from "../types";

// 通用 OpenAI 格式请求函数
async function callOpenAICompatible(config: AppConfig, prompt: string, responseSchema?: any) {
  const url = `${config.baseUrl}/chat/completions`;
  const body = {
    model: config.model,
    messages: [
      { role: "system", content: "你是一个专业的电力调度专家。请务必严格按照JSON格式返回数据。" },
      { role: "user", content: prompt }
    ],
    response_format: responseSchema ? { type: "json_object" } : undefined,
    temperature: 0.7
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || '请求失败');
  }

  const result = await response.json();
  return result.choices[0].message.content;
}

export const generateForecast = async (config: AppConfig, dateStr: string): Promise<any> => {
  const prompt = `你现在是大理电网智能调度长。请生成 ${dateStr} 的24小时全维预测。
    数据需包含：solarMW, windMW, loadMW, price, frequency (50Hz上下波动), essMW (储能响应)。
    同时提供真实的场站列表（包含风电、光伏、储能）。
    必须严格返回 JSON 格式。`;

  if (config.provider === 'google') {
    const ai = new GoogleGenAI({ apiKey: config.apiKey });
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            forecast: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT, 
                properties: {
                  time: { type: Type.STRING },
                  solarMW: { type: Type.NUMBER },
                  windMW: { type: Type.NUMBER },
                  loadMW: { type: Type.NUMBER },
                  price: { type: Type.NUMBER },
                  frequency: { type: Type.NUMBER },
                  essMW: { type: Type.NUMBER }
                }
              }
            },
            summary: { type: Type.OBJECT, properties: { condition: { type: Type.STRING }, description: { type: Type.STRING }, temperature: { type: Type.NUMBER } } },
            stations: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, type: { type: Type.STRING }, capacityMW: { type: Type.NUMBER } } } }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } else {
    const text = await callOpenAICompatible(config, prompt, true);
    return JSON.parse(text);
  }
};

export const generateDispatcherDecision = async (
  config: AppConfig, 
  context: { forecast: PowerDataPoint[], stations: PowerStation[], faultInfo?: string }
): Promise<DispatchStrategy> => {
  const prompt = `基于以下情况生成调度决策：
    ${context.faultInfo ? `【故障】: ${context.faultInfo}` : '【运行】: 系统正常'}
    当前负荷: ${context.forecast[0]?.loadMW}MW, 频率: ${context.forecast[0]?.frequency}Hz.
    请给出具体的 4-5 条调度指令链。必须严格返回 JSON 格式。`;

  if (config.provider === 'google') {
    const ai = new GoogleGenAI({ apiKey: config.apiKey });
    const response = await ai.models.generateContent({
      model: config.model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenario: { type: Type.STRING },
            riskLevel: { type: Type.STRING },
            actions: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  cmd: { type: Type.STRING },
                  executed: { type: Type.BOOLEAN },
                  reason: { type: Type.STRING }
                }
              }
            },
            frequencyStatus: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } else {
    const text = await callOpenAICompatible(config, prompt, true);
    return JSON.parse(text);
  }
};

export const chatWithAI = async (config: AppConfig, history: any[], input: string) => {
  if (config.provider === 'google') {
    const ai = new GoogleGenAI({ apiKey: config.apiKey });
    const response = await ai.models.generateContent({
      model: config.model,
      contents: input
    });
    return response.text;
  } else {
    return await callOpenAICompatible(config, input);
  }
};
