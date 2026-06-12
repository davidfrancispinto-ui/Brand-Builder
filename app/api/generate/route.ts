import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/gemini";
import { HERO_PROMPT, MEDIUMS } from "@/lib/mediums";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  let body: { description?: string; brandName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const description = body.description?.trim();
  const brandName = body.brandName?.trim() ?? "";

  if (!description) {
    return NextResponse.json(
      { error: "Please provide a product description." },
      { status: 400 }
    );
  }

  try {
    const hero = await generateImage(HERO_PROMPT(description));

    const mediumResults = await Promise.all(
      MEDIUMS.map(async (medium) => {
        const image = await generateImage(medium.buildPrompt(description, brandName), [
          hero,
        ]);
        return {
          id: medium.id,
          label: medium.label,
          image: `data:${image.mimeType};base64,${image.data}`,
        };
      })
    );

    return NextResponse.json({
      hero: `data:${hero.mimeType};base64,${hero.data}`,
      mediums: mediumResults,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
