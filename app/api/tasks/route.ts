import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  const tasks = await sql`SELECT * FROM tasks ORDER BY created_at DESC`;
  return NextResponse.json(tasks);
}
