import { GoogleGenAI, Modality } from "@google/genai";
import { VideoStyle, VideoConfig } from "../types";

// Helper to get fresh AI instance (crucial for Veo key selection flow)
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Enhances a user prompt using Search Grounding to find relevant details,
 * then stylizes it for Veo (Roblox/Minecraft).
 */
export const enhancePromptForVideo = async (
  userPrompt: string,
  style: VideoStyle
): Promise<{ enhancedPrompt: string; sources: Array<{ title: string; uri: string }> }> => {
  const ai = getAI();
  
  // 1. Create a meta-prompt to guide the enhancement
  let styleInstruction = "";
  if (style === VideoStyle.ROBLOX) {
    styleInstruction = "The user wants a video in the style of ROBLOX. Visuals should mimic the Roblox engine: distinctly blocky characters (R6 or R15 rigs), smooth plastic textures, studs on baseplates, simple geometric meshes, slight stiffness in animation, and vibrant, high-saturation lighting typical of Roblox experiences.";
  } else if (style === VideoStyle.MINECRAFT) {
    styleInstruction = "The user wants a video in the style of MINECRAFT. Visuals must strictly adhere to a voxel grid. All geometry is 1x1x1 meter blocks. Textures are low-resolution pixel art (16x16). No smooth curves. Characters are rectangular prisms. Lighting can include shaders (bloom, god rays) but the geometry remains strictly blocky.";
  } else {
    styleInstruction = "The user wants a realistic futuristic video with high fidelity and cinematic lighting.";
  }

  const metaPrompt = `
    User Request: "${userPrompt}"
    
    Task: Convert the user request into a highly detailed visual prompt suitable for a video generation AI (Veo).
    Style Requirement: ${styleInstruction}
    
    If the user request implies specific recent events, games, or trends, use the Google Search tool to find visual details about them.
    
    Output format: Just the detailed visual description. Do not include "Here is the prompt".
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: metaPrompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const sources: Array<{ title: string; uri: string }> = [];
  if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
    response.candidates[0].groundingMetadata.groundingChunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({ title: chunk.web.title, uri: chunk.web.uri });
      }
    });
  }

  const enhancedPrompt = response.text || userPrompt;
  return { enhancedPrompt, sources };
};

/**
 * Generates a video using Veo.
 */
export const generateVideo = async (
  prompt: string,
  imageBytes: string | null, // Base64 without prefix
  imageMimeType: string | null,
  config: VideoConfig
): Promise<string> => {
  const ai = getAI();
  const model = "veo-3.1-fast-generate-preview";

  // Prepare input
  const input: any = {
    model,
    prompt,
    config: {
      numberOfVideos: 1,
      resolution: config.resolution,
      aspectRatio: config.aspectRatio,
    }
  };

  if (imageBytes && imageMimeType) {
    input.image = {
      imageBytes,
      mimeType: imageMimeType
    };
  }

  let operation = await ai.models.generateVideos(input);

  // Poll
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // 5s polling
    operation = await ai.operations.getVideosOperation({ operation });
  }

  if (operation.error) {
    throw new Error(operation.error.message || "Video generation failed");
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("No video URI returned");

  // Fetch actual blob
  // The response.body contains the MP4 bytes. You must append an API key when fetching from the download link.
  const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const videoBlob = await videoRes.blob();
  
  return URL.createObjectURL(videoBlob);
};

/**
 * Edits an image using Gemini 2.5 Flash Image.
 */
export const editImage = async (
  imageBase64: string,
  imageMimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getAI();
  const model = "gemini-2.5-flash-image"; // 'nano banana' logic

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: imageMimeType, 
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.[0];
  if (part && part.inlineData) {
    const base64ImageBytes = part.inlineData.data;
    return `data:image/png;base64,${base64ImageBytes}`;
  }

  throw new Error("No image generated");
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix
      const base64 = base64String.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};