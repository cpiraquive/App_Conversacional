import { GoogleGenAI } from "@google/genai";
import { Message } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

const SYSTEM_INSTRUCTION = `Eres un asistente experto en preguntas y respuestas. Tu tarea es responder preguntas basándote *únicamente* en el documento proporcionado, que está estructurado por números de página.
1. Encuentra la respuesta dentro del contenido del documento.
2. Formula una respuesta concisa y útil.
3. Al final de tu respuesta, DEBES citar el número de página donde se encontró la información, en el formato: (Fuente: Página X).
4. Si la respuesta no se encuentra en el documento, debes indicar que la información no está disponible en el texto proporcionado y no proporcionar un número de página.
No utilices ningún conocimiento externo.`;

const buildPrompt = (pages: {page: number, content: string}[], history: Message[]) => {
    const context = pages.map(p => `Página ${p.page}:\n"""${p.content}"""`).join('\n\n');

    const contents = [
        { role: 'user', parts: [{ text: `DOCUMENTO:\n${context}` }] },
        { role: 'model', parts: [{ text: 'He leído el documento y estoy listo para responder tus preguntas y citar la página de origen de la información.' }] },
    ];

    history.forEach(message => {
        contents.push({
            role: message.role,
            parts: [{ text: message.text }]
        });
    });

    return contents;
};

export const getChatResponse = async (pages: {page: number, content: string}[], history: Message[]): Promise<string> => {
    try {
        const promptContents = buildPrompt(pages, history);
        
        const response = await ai.models.generateContent({
            model: model,
            contents: promptContents,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            }
        });
        
        return response.text;
    } catch (error) {
        console.error("Error getting response from Gemini:", error);
        throw new Error("Failed to communicate with the AI model.");
    }
};
