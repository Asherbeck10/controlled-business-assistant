import { NextRequest, NextResponse } from 'next/server';
import { callClaude, parseJSON } from '@/lib/claude';
import { logAction } from '@/lib/logger';
import { sql } from '@/lib/db';

const SYSTEM = `You are a task management assistant. Extract a structured task from the user's intent and respond ONLY with valid JSON (no markdown fences):
{
  "title": "short task title",
  "description": "detailed description of what needs to be done",
  "priority": "low" | "medium" | "high",
  "due_date": "YYYY-MM-DD or null if not mentioned"
}`;

export async function POST(req: NextRequest) {
  try {
    const { intent } = await req.json();
    if (!intent?.trim()) return NextResponse.json({ error: 'intent is required' }, { status: 400 });

    const raw = await callClaude(SYSTEM, intent);
    const task = parseJSON<{ title: string; description: string; priority: string; due_date: string | null }>(raw);

    const [created] = await sql`
      INSERT INTO tasks (title, description, priority, due_date)
      VALUES (${task.title}, ${task.description}, ${task.priority ?? 'medium'}, ${task.due_date ?? null})
      RETURNING *
    `;

    await logAction('create_task', intent, `Created: ${task.title}`);
    return NextResponse.json(created);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
