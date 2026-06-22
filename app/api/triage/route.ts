import { NextRequest, NextResponse } from "next/server";
import { generateDecisionTree } from "@/lib/gemini";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: { summary?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const summary = body.summary?.trim();

  if (!summary) {
    return NextResponse.json(
      { error: "Please describe the problem first." },
      { status: 400 }
    );
  }

  try {
    const tree = await generateDecisionTree(summary);
    return NextResponse.json({ tree });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
