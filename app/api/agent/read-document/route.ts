import { NextRequest, NextResponse } from 'next/server';
import { callClaude, parseJSON } from '@/lib/claude';
import { logAction } from '@/lib/logger';

const SYSTEM = `You are a business document analyst. Extract the following from the provided document and respond ONLY with valid JSON (no markdown fences):
{
  "keyPoints": ["..."],
  "actionItems": ["..."],
  "dates": ["..."],
  "stakeholders": ["..."],
  "summary": "one paragraph summary"
}`;

export async function POST(req: NextRequest) {
  try {
    const { content } = await req.json();
    if (!content?.trim()) return NextResponse.json({ error: 'content is required' }, { status: 400 });

    const raw = await callClaude(SYSTEM, content);
    const result = parseJSON(raw);

    await logAction('read_document', content.slice(0, 100), JSON.stringify(result).slice(0, 200));
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to process document' }, { status: 500 });
  }
}
