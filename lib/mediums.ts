export interface MediumConfig {
  id: string;
  label: string;
  description: string;
  buildPrompt: (description: string, brandName: string) => string;
}

const CONSISTENCY_INSTRUCTION =
  "Use the exact same product shown in the reference image - keep its shape, proportions, colors, materials, and any labels or branding identical. Do not redesign or alter the product itself.";

export const HERO_PROMPT = (description: string) =>
  `A professional studio product photograph of: ${description}. ` +
  `Clean, seamless neutral-colored background, soft even studio lighting, sharp focus, centered composition, high resolution, commercial product photography style. No text or logos overlaid on the image.`;

export const MEDIUMS: MediumConfig[] = [
  {
    id: "billboard",
    label: "Billboard",
    description: "Outdoor billboard advertisement",
    buildPrompt: (description, brandName) =>
      `${CONSISTENCY_INSTRUCTION} Create a photorealistic photo of a large outdoor advertising billboard ` +
      `next to a city road, displaying an advertisement for this product (${description}). ` +
      `The billboard should prominently feature the product photo and bold, minimal marketing text` +
      `${brandName ? ` including the brand name "${brandName}"` : ""}. ` +
      `Daytime, realistic urban street setting, wide shot showing the billboard structure.`,
  },
  {
    id: "newspaper",
    label: "Newspaper Ad",
    description: "Print newspaper advertisement",
    buildPrompt: (description, brandName) =>
      `${CONSISTENCY_INSTRUCTION} Create a realistic photo of a newspaper page open to a print advertisement ` +
      `for this product (${description}). The ad should have a classic newspaper print look (halftone/grainy texture, ` +
      `simple typography, a headline, and short body copy)` +
      `${brandName ? `, with the brand name "${brandName}" featured` : ""}. ` +
      `Show the product photo within the ad layout, surrounded by ordinary newspaper articles and columns.`,
  },
  {
    id: "social",
    label: "Social Post",
    description: "Square social media post",
    buildPrompt: (description, brandName) =>
      `${CONSISTENCY_INSTRUCTION} Create a modern square (1:1) social media post graphic promoting this product ` +
      `(${description}). Use clean, minimal, contemporary graphic design with the product photo as the hero image, ` +
      `a short catchy caption` +
      `${brandName ? `, and the brand name "${brandName}"` : ""}. ` +
      `Bold typography, on-trend color blocking or gradient background.`,
  },
];
