import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  const logs = await sql`SELECT * FROM action_logs ORDER BY created_at DESC LIMIT 50`;
  return NextResponse.json(logs);
}
