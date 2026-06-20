import { NextRequest, NextResponse } from 'next/server';
import { callClaude, parseJSON } from '@/lib/claude';
import { logAction } from '@/lib/logger';

const SYSTEM = `You are a professional meeting notes analyst. Produce a clean, structured summary from the provided notes and respond ONLY with valid JSON (no markdown fences):
{
  "attendees": ["name or role if mentioned, otherwise empty array"],
  "decisions": ["key decisions made"],
  "actionItems": [{"owner": "person or team", "task": "what needs to be done"}],
  "nextSteps": ["..."],
  "summary": "one paragraph executive summary"
}`;

export async function POST(req: NextRequest) {
  try {
    const { notes } = await req.json();
    if (!notes?.trim()) return NextResponse.json({ error: 'notes is required' }, { status: 400 });

    const raw = await callClaude(SYSTEM, notes);
    const result = parseJSON(raw);

    await logAction('summarise_notes', notes.slice(0, 100), JSON.stringify(result).slice(0, 200));
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to summarise notes' }, { status: 500 });
  }
}
