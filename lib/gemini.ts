import { GoogleGenAI, Modality } from "@google/genai";

const IMAGE_MODEL = "gemini-2.5-flash-image";

export interface GeneratedImage {
  data: string; // base64
  mimeType: string;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({ apiKey });
}

const NO_PEOPLE_INSTRUCTION =
  "Do not depict any people, human figures, faces, hands, or body parts anywhere in the image.";

/**
 * Generates an image from a text prompt, optionally grounded on one or more
 * reference images (used to keep the product consistent across mediums).
 */
export async function generateImage(
  prompt: string,
  referenceImages: GeneratedImage[] = []
): Promise<GeneratedImage> {
  const ai = getClient();

  const parts: ({ text: string } | { inlineData: GeneratedImage })[] = [];
  for (const ref of referenceImages) {
    parts.push({ inlineData: ref });
  }
  parts.push({ text: `${prompt}\n\n${NO_PEOPLE_INSTRUCTION}` });

  const response = await ai.models.generateContent({
    model: IMAGE_MODEL,
    contents: [{ role: "user", parts }],
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  const candidate = response.candidates?.[0];
  const imagePart = candidate?.content?.parts?.find((p) => p.inlineData?.data);

  if (!imagePart?.inlineData?.data || !imagePart.inlineData.mimeType) {
    const textPart = candidate?.content?.parts?.find((p) => p.text)?.text;
    throw new Error(
      textPart
        ? `Image generation failed: ${textPart}`
        : "Image generation failed: no image was returned."
    );
  }

  return {
    data: imagePart.inlineData.data,
    mimeType: imagePart.inlineData.mimeType,
  };
}
