import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import type { DayLog, FoodEntry } from "@/lib/types";

export const maxDuration = 60;

const MODEL = "claude-opus-4-8";

const SYSTEM_PROMPT = `You are a supportive, practical nutrition coach inside a calorie-tracking app. The user will send you their recent food log as JSON: daily totals plus their most recent individual entries.

Write personalized advice grounded in what the log actually shows. Cover: notable patterns or trends (calorie consistency, macro balance, meal timing if visible), one or two things going well, and two or three specific, actionable suggestions with concrete food examples. If the log is sparse, say what limits your read and encourage consistent logging rather than guessing.

Format as markdown with short sections (## headings) and bullet points. Keep it under 350 words, warm but direct. Do not give medical advice; if something looks concerning (e.g. sustained very low intake), suggest speaking to a professional.`;

interface AdviceRequest {
  days?: DayLog[];
  recentEntries?: Pick<FoodEntry, "dishName" | "totalCalories" | "protein_g" | "carbs_g" | "fat_g" | "timestamp">[];
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it to .env.local and restart." },
      { status: 500 },
    );
  }

  let body: AdviceRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const days = Array.isArray(body.days) ? body.days.slice(0, 30) : [];
  const recentEntries = Array.isArray(body.recentEntries)
    ? body.recentEntries.slice(0, 40)
    : [];

  if (days.length === 0) {
    return NextResponse.json(
      { error: "No logged meals yet. Snap a few meals first, then ask for advice." },
      { status: 400 },
    );
  }

  const client = new Anthropic();

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Here is my food log. Today's date is ${new Date().toISOString().slice(0, 10)}.\n\nDaily totals:\n${JSON.stringify(days, null, 2)}\n\nMost recent entries:\n${JSON.stringify(recentEntries, null, 2)}`,
        },
      ],
    });

    const text = response.content.find((b) => b.type === "text")?.text;
    if (!text) {
      return NextResponse.json(
        { error: "The model returned no advice. Please try again." },
        { status: 502 },
      );
    }
    return NextResponse.json({ advice: text });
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
    console.error("advice route failed:", error);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}
