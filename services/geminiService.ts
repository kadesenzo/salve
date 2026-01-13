
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, OperationalPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateOperationalPlan = async (profile: UserProfile): Promise<OperationalPlan | null> => {
  const prompt = `
    Você é o Consultor Estratégico Chefe da kades | Network. Sua missão é gerar um Plano Operacional lucrativo e de execução imediata.
    DADOS DO MEMBRO: Meta Financeira: R$ ${profile.monthlyGoal}, Nível: ${profile.level}.
    Retorne APENAS o JSON válido.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            product: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['ebook', 'template', 'checklist', 'service', 'affiliate'] },
                difficulty: { type: Type.STRING, enum: ['Fácil', 'Médio', 'Difícil'] },
                reasoning: { type: Type.STRING },
                price: { type: Type.STRING }
              },
              required: ["name", "type", "difficulty", "reasoning", "price"]
            },
            platform: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                strategy: { type: Type.STRING }
              },
              required: ["name", "strategy"]
            },
            creation: {
              type: Type.OBJECT,
              properties: {
                structure: { type: Type.ARRAY, items: { type: Type.STRING } },
                checklist: { type: Type.ARRAY, items: { type: Type.STRING } },
                deadline: { type: Type.STRING }
              },
              required: ["structure", "checklist", "deadline"]
            },
            sales: {
              type: Type.OBJECT,
              properties: {
                mainCopy: { type: Type.STRING },
                whatsappMessage: { type: Type.STRING },
                instagramBio: { type: Type.STRING },
                videoScript: { type: Type.STRING }
              },
              required: ["mainCopy", "whatsappMessage", "instagramBio", "videoScript"]
            }
          },
          required: ["product", "platform", "creation", "sales"]
        }
      }
    });

    return response.text ? (JSON.parse(response.text) as OperationalPlan) : null;
  } catch (error) {
    console.error("Erro na geração do plano:", error);
    return null;
  }
};

export const generateEbook = async (topic: string) => {
  const prompt = `Crie um E-book completo sobre "${topic}". Retorne apenas JSON: {title, coverSuggestion, index: [], chapters: [{title, content}]}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const generateChecklist = async (topic: string) => {
  const prompt = `Crie um Checklist prático sobre "${topic}". Retorne apenas JSON: {title, steps: [{label, details}]}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const generateCourse = async (topic: string) => {
  const prompt = `Crie a estrutura de um curso sobre "${topic}". Retorne apenas JSON: {title, description, modules: [{name, lessons: []}]}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
};

export const getTaskSuggestions = async (profile: UserProfile) => {
  const prompt = `Gere 3 tarefas práticas em PORTUGUÊS para bater a meta de R$ ${profile.monthlyGoal}. Responda apenas o JSON. {tasks: [{title, type: 'STUDY'|'APPLY', deadlineDays, description}]}`;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text).tasks || [];
  } catch (error) { return []; }
};
