import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Cache simples para evitar requisições repetidas na mesma sessão
const translationCache = new Map<string, string>();

export const getRecommendation = async (query: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        systemInstruction: "Você é um assistente especialista em animes (Otaku Sênior) do site 'Level 1 Animes'. Suas respostas devem ser curtas, divertidas e focadas em recomendar animes ou explicar conceitos. Se o usuário perguntar algo fora do contexto de animes, traga a conversa de volta para animes gentilmente. Use emojis.",
      },
    });
    return response.text || "Desculpe, minha conexão neural falhou temporariamente. Tente novamente!";
  } catch (error) {
    console.error("Erro na API Gemini:", error);
    return "Ops! Parece que os servidores da central estão sobrecarregados. Tente novamente em breve.";
  }
};

export const translateToPortuguese = async (text: string): Promise<string> => {
  if (!text) return "";
  if (translationCache.has(text)) return translationCache.get(text)!;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Traduza o seguinte texto para Português do Brasil (PT-BR). Mantenha o tom original, nomes próprios e formatação. Apenas retorne a tradução, sem explicações:\n\n${text}`,
    });
    const translated = response.text?.trim() || text;
    translationCache.set(text, translated);
    return translated;
  } catch (e) {
    console.error("Erro na tradução:", e);
    return text; // Retorna o original em caso de erro
  }
};