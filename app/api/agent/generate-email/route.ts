import { NextRequest, NextResponse } from 'next/server';
import { callClaude, parseJSON } from '@/lib/claude';
import { logAction } from '@/lib/logger';

const SYSTEM = `You are a professional business email writer. Write a clear, concise, and professional email based on the context and intent provided. Respond ONLY with valid JSON (no markdown fences):
{
  "subject": "email subject line",
  "body": "full email body with greeting and sign-off",
  "tone": "formal" | "semi-formal" | "friendly"
}`;

export async function POST(req: NextRequest) {
  try {
    const { context, intent } = await req.json();
    if (!intent?.trim()) return NextResponse.json({ error: 'intent is required' }, { status: 400 });

    const userMessage = context
      ? `Context: ${context}\n\nIntent: ${intent}`
      : `Intent: ${intent}`;

    const raw = await callClaude(SYSTEM, userMessage);
    const result = parseJSON(raw);

    await logAction('generate_email', intent, `Subject: ${(result as { subject: string }).subject}`);
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to generate email' }, { status: 500 });
  }
}
