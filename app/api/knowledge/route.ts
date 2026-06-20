import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  const docs = await sql`SELECT * FROM knowledge_docs ORDER BY created_at DESC`;
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  const { title, content, tags } = await req.json();
  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json({ error: 'title and content are required' }, { status: 400 });
  }
  const [doc] = await sql`
    INSERT INTO knowledge_docs (title, content, tags)
    VALUES (${title}, ${content}, ${tags ?? null})
    RETURNING *
  `;
  return NextResponse.json(doc, { status: 201 });
}
