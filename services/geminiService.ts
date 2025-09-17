import { GoogleGenAI, Modality } from "@google/genai";
import { EditImageResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const editImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<EditImageResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const result: EditImageResult = { imageBase64: '', text: '' };
    if (response.candidates && response.candidates.length > 0) {
        for (const part of response.candidates[0].content.parts) {
            if (part.text) {
                result.text = part.text;
            } else if (part.inlineData) {
                result.imageBase64 = part.inlineData.data;
            }
        }
    } else {
        throw new Error("No content generated. The response may have been blocked.");
    }

    if (!result.imageBase64) {
      throw new Error("AI did not return an edited image.");
    }
    
    return result;
  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error(`Failed to edit image. ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const generateVideo = async (prompt: string, imageBase64?: string, mimeType?: string): Promise<string> => {
    try {
        let operation;
        if (imageBase64 && mimeType) {
            operation = await ai.models.generateVideos({
                model: 'veo-2.0-generate-001',
                prompt: prompt,
                image: {
                    imageBytes: imageBase64,
                    mimeType: mimeType,
                },
                config: {
                    numberOfVideos: 1,
                },
            });
        } else {
            operation = await ai.models.generateVideos({
                model: 'veo-2.0-generate-001',
                prompt: prompt,
                config: {
                    numberOfVideos: 1,
                },
            });
        }

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error('Video generation failed to produce a download link.');
        }

        // The API key must be appended to the URI for access
        return `${downloadLink}&key=${process.env.API_KEY}`;
    } catch (error) {
        console.error("Error generating video:", error);
        throw new Error(`Failed to generate video. ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};
