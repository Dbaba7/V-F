import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ParsedResponse, Persona, Priority, Task } from "../types";
import { uriToBase64, playBase64Audio } from "./audioUtils";

// NOTE: In Expo, use .env files with babel-plugin-transform-inline-environment-variables
// or EXPO_PUBLIC_API_KEY. For now, ensure your API key is available here.
const apiKey = process.env.EXPO_PUBLIC_API_KEY || process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const parseVoiceCommand = async (
  audioUri: string,
  persona: Persona
): Promise<ParsedResponse> => {
  // Convert local file URI to Base64
  const base64Audio = await uriToBase64(audioUri);

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      task: {
        type: Type.OBJECT,
        nullable: true,
        properties: {
          title: { type: Type.STRING, description: "A concise summary of the task (max 5-7 words)" },
          description: { type: Type.STRING, description: "Full details, lists, or context mentioned", nullable: true },
          priority: { type: Type.STRING, enum: [Priority.HIGH, Priority.MEDIUM, Priority.LOW] },
          date: { type: Type.STRING, description: "Due date/time if mentioned, otherwise null", nullable: true },
          recurrence: { type: Type.STRING, enum: ['daily', 'weekly', 'monthly', 'yearly'], nullable: true },
          tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "1-3 categorization tags (e.g. Work, Home)", nullable: true }
        },
        description: "The extracted task details. Null if no task was detected."
      },
      confirmationText: {
        type: Type.STRING,
        description: "The text response to speak back to the user."
      }
    },
    required: ["confirmationText"],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'audio/mp4', // Mime type depends on recording settings in RecordButton
              data: base64Audio
            }
          },
          {
            text: "Listen to the audio. Extract task details including recurrence and tags. Keep title short."
          }
        ]
      },
      config: {
        systemInstruction: persona.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ParsedResponse;
    }
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Error parsing voice command:", error);
    throw error;
  }
};

export const speakConfirmation = async (text: string, voiceName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      await playBase64Audio(base64Audio);
    }
  } catch (error) {
    console.error("Error generating speech:", error);
  }
};

export const generateDailyBriefing = async (tasks: Task[], persona: Persona) => {
  const activeTasks = tasks.filter(t => !t.completed);
  const highPriority = activeTasks.filter(t => t.priority === Priority.HIGH);
  
  const prompt = `
    Here are the user's tasks:
    Total Active: ${activeTasks.length}
    High Priority: ${highPriority.map(t => t.title).join(', ')}
    
    Generate a concise, motivating morning briefing (max 3 sentences) summarizing what needs to be done. 
    Do not read every task, just highlight the important ones.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        systemInstruction: `You are a ${persona.name} assistant. ${persona.description}.`,
      }
    });

    const text = response.text || "I couldn't generate a briefing right now.";
    await speakConfirmation(text, persona.voiceName);
  } catch (e) {
    console.error("Briefing error", e);
  }
};
