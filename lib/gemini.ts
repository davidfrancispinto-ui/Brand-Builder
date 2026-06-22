import { GoogleGenAI, Modality, Type } from "@google/genai";

const IMAGE_MODEL = "gemini-2.5-flash-image";
const TEXT_MODEL = "gemini-2.5-flash";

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

export interface DecisionTreeNode {
  id: string;
  // Present on branch nodes.
  question?: string;
  yesNext?: string;
  noNext?: string;
  // Present on leaf nodes.
  resolution?: string;
  ticketNote?: string;
}

export interface DecisionTree {
  rootId: string;
  nodes: DecisionTreeNode[];
}

const DECISION_TREE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    rootId: { type: Type.STRING },
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          yesNext: { type: Type.STRING },
          noNext: { type: Type.STRING },
          resolution: { type: Type.STRING },
          ticketNote: { type: Type.STRING },
        },
        required: ["id"],
      },
    },
  },
  required: ["rootId", "nodes"],
};

const DECISION_TREE_INSTRUCTIONS =
  "You are building a branching yes/no decision tree to help a support or operations " +
  "team triage a recurring problem and standardize how it gets resolved.\n\n" +
  "Given a free-text problem summary, produce a decision tree of 4-8 nodes:\n" +
  "- Branch nodes have a short yes/no diagnostic `question`, plus `yesNext` and `noNext` " +
  "ids pointing to other nodes in the tree.\n" +
  "- Leaf nodes (no question) have a `resolution` (1-3 sentences describing the recommended " +
  "fix or next step) and a `ticketNote` (a copy-paste-ready ticket note written in plain " +
  "text, summarizing the diagnosis path and the recommended resolution, suitable for pasting " +
  "into a support ticket so anyone handling a similar problem follows the same process).\n" +
  "- Every yesNext/noNext id must reference a node that exists in `nodes`.\n" +
  "- `rootId` must reference the first question to ask.\n" +
  "- Keep questions short, concrete, and answerable with yes/no.\n" +
  "Respond with JSON only, matching the schema.";

export async function generateDecisionTree(problemSummary: string): Promise<DecisionTree> {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: TEXT_MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: `${DECISION_TREE_INSTRUCTIONS}\n\nProblem summary:\n${problemSummary}` }],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: DECISION_TREE_SCHEMA,
      maxOutputTokens: 4096,
      thinkingConfig: {
        thinkingBudget: 0,
      },
    },
  });

  const text = response.text;
  if (!text) {
    const finishReason = response.candidates?.[0]?.finishReason;
    throw new Error(
      `Decision tree generation failed: no content was returned${
        finishReason ? ` (finish reason: ${finishReason})` : ""
      }.`
    );
  }

  let parsed: DecisionTree;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      `Decision tree generation failed: malformed JSON returned. Raw response: ${text.slice(0, 500)}`
    );
  }

  if (!parsed.rootId || !Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
    throw new Error("Decision tree generation failed: incomplete tree returned.");
  }

  return parsed;
}
