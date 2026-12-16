import { NextResponse } from "next/server";

/**
 * Integration point for a real LLM. Intended flow:
 *   1. Validate the InsightContext body.
 *   2. Prompt the model with the computed analytics JSON and require structured output
 *      matching the Insight type ("only use numbers present in the input").
 *   3. Return { insights }.
 * Until then it reports 501 and the client falls back to the deterministic engine.
 */
export async function POST() {
  return NextResponse.json(
    { error: "LLM insights are not configured. Using the deterministic engine." },
    { status: 501 },
  );
}
