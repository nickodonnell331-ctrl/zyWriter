import { NextResponse } from "next/server";

export const maxDuration = 30;

const DEFAULT_MODEL = "deepseek/deepseek-v4.1-flash-1214";

type ExplanationRequestBody = {
  profile?: unknown;
  question?: unknown;
  choices?: unknown;
  selectedAnswer?: unknown;
  correctAnswer?: unknown;
  authoredExplanation?: unknown;
  topic?: unknown;
};

function getSiteUrl(request: Request) {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit;

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  let body: ExplanationRequestBody;
  try {
    body = (await request.json()) as ExplanationRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const {
    profile,
    question,
    choices,
    selectedAnswer,
    correctAnswer,
    authoredExplanation,
    topic,
  } = body ?? {};

  const hasValidChoices =
    Array.isArray(choices) &&
    choices.length > 0 &&
    choices.every((choice) => typeof choice === "string");

  if (
    typeof question !== "string" ||
    !question.trim() ||
    !hasValidChoices ||
    typeof selectedAnswer !== "string" ||
    !selectedAnswer ||
    typeof correctAnswer !== "string" ||
    !correctAnswer
  ) {
    return NextResponse.json({ error: "Missing question context." }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "OpenRouter is not configured. Add OPENROUTER_API_KEY to your environment (or local .env file).",
        code: "MISSING_API_KEY",
      },
      { status: 503 },
    );
  }

  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;

  const systemPrompt = `You are a concise, supportive AI tutor embedded in an ungraded active-reading question set.
Your job is to help the learner understand the concept, not to grade or shame them.

Rules:
- Explain the misconception behind the selected incorrect answer.
- Use the authored explanation as the primary source of truth. Do not contradict it.
- Adapt vocabulary, pacing, and assumed prior knowledge to the learner profile.
- Do not mention profile labels or make assumptions about intelligence.
- Do not simply repeat the correct answer without explaining the concept.
- Keep the response short: about 70-110 words.
- Use Markdown: a short opening sentence, then 1-2 bullets or a small example if useful.
- Do not expose hidden chain-of-thought.
- If the provided context is insufficient, say what is missing rather than inventing details.`;

  const userPrompt = `LEARNER CONTEXT
${JSON.stringify(profile, null, 2)}

QUESTION TOPIC
${typeof topic === "string" && topic ? topic : "Not specified"}

QUESTION
${question}

ANSWER CHOICES
${(choices as string[])
  .map((choice, index) => `${String.fromCharCode(65 + index)}. ${choice}`)
  .join("\n")}

STUDENT'S SELECTED ANSWER
${selectedAnswer}

CORRECT ANSWER
${correctAnswer}

AUTHORED EXPLANATION FOR THIS QUESTION
${
  typeof authoredExplanation === "string" && authoredExplanation
    ? authoredExplanation
    : "No authored explanation supplied."
}

Write a short, personalized explanation for this learner. Help them understand why their selected answer does not work and guide them toward the underlying idea. Do not be overly revealing or condescending.`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": getSiteUrl(request),
        "X-Title": "Question Sets AI Tutor Prototype",
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        max_tokens: 240,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: AbortSignal.timeout(25_000),
    });

    const data = await response.json();

    if (!response.ok) {
      const message = data?.error?.message || `OpenRouter returned ${response.status}`;
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const explanation = data?.choices?.[0]?.message?.content?.trim();
    if (!explanation) {
      return NextResponse.json(
        { error: "The model returned an empty explanation." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      explanation,
      model: data.model || model,
      usage: data.usage || null,
      source: "openrouter",
    });
  } catch (error) {
    console.error("Tutor request failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to reach OpenRouter.",
      },
      { status: 502 },
    );
  }
}
