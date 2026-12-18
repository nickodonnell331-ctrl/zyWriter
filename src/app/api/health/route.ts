import { connection, NextResponse } from "next/server";

const DEFAULT_MODEL = "deepseek/deepseek-v4.1-flash-1214";

export async function GET() {
  // Evaluate environment configuration at request time, not at build time.
  await connection();

  return NextResponse.json({
    ok: true,
    configured: Boolean(process.env.OPENROUTER_API_KEY),
    model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
  });
}
