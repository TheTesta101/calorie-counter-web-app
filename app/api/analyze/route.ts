import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const MODEL = "claude-opus-4-8";

const analysisSchema = {
  type: "object",
  properties: {
    dishName: {
      type: "string",
      description: "Short name for the dish or meal shown in the photo",
    },
    items: {
      type: "array",
      description: "Each distinct food item visible, with its own estimate",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          calories: { type: "integer" },
          protein_g: { type: "integer" },
          carbs_g: { type: "integer" },
          fat_g: { type: "integer" },
        },
        required: ["name", "calories", "protein_g", "carbs_g", "fat_g"],
        additionalProperties: false,
      },
    },
    totalCalories: { type: "integer" },
    protein_g: { type: "integer" },
    carbs_g: { type: "integer" },
    fat_g: { type: "integer" },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
    notes: {
      type: "string",
      description:
        "One or two sentences on assumptions made (portion size, hidden ingredients, cooking method)",
    },
  },
  required: [
    "dishName",
    "items",
    "totalCalories",
    "protein_g",
    "carbs_g",
    "fat_g",
    "confidence",
    "notes",
  ],
  additionalProperties: false,
} as const;

const PROMPT = `Analyze the food in this photo and estimate its nutritional content.

Identify each distinct food item, estimate realistic portion sizes from visual cues (plate size, utensils, packaging), and account for likely cooking methods and hidden ingredients like oil or butter. The totals must equal the sum of the items. If the photo does not contain food, return zero totals, an empty items array, confidence "low", and explain in notes.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it to .env.local and restart." },
      { status: 500 },
    );
  }

  let body: { image?: string; mediaType?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { image, mediaType } = body;
  if (!image || typeof image !== "string") {
    return NextResponse.json({ error: "Missing base64 'image' field" }, { status: 400 });
  }
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
  const media = allowedTypes.includes(mediaType as (typeof allowedTypes)[number])
    ? (mediaType as (typeof allowedTypes)[number])
    : "image/jpeg";

  const client = new Anthropic();

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      output_config: {
        format: { type: "json_schema", schema: analysisSchema },
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: media, data: image },
            },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    });

    const text = response.content.find((b) => b.type === "text")?.text;
    if (!text) {
      return NextResponse.json(
        { error: "The model returned no analysis. Please try again." },
        { status: 502 },
      );
    }
    return NextResponse.json(JSON.parse(text));
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "Invalid Anthropic API key. Check ANTHROPIC_API_KEY in .env.local." },
        { status: 500 },
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Rate limited by the Claude API. Wait a moment and try again." },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `Claude API error: ${error.message}` },
        { status: 502 },
      );
    }
    console.error("analyze route failed:", error);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}
