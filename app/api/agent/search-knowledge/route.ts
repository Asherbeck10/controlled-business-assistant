import { NextRequest, NextResponse } from 'next/server';
import { callClaude } from '@/lib/claude';
import { logAction } from '@/lib/logger';
import { sql } from '@/lib/db';

const SYSTEM = `You are a knowledge base assistant. You will be given a collection of internal documents and a user query. Answer the query concisely and accurately, citing relevant documents by title where appropriate. If the documents don't contain enough information, say so clearly.`;

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query?.trim()) return NextResponse.json({ error: 'query is required' }, { status: 400 });

    const docs = await sql`SELECT title, content, tags FROM knowledge_docs ORDER BY created_at DESC` as {
      title: string;
      content: string;
      tags: string | null;
    }[];

    if (docs.length === 0) {
      return NextResponse.json({ answer: 'No knowledge base documents found. Add some documents first.' });
    }

    const docsText = docs.map((d, i) => `[Doc ${i + 1}: ${d.title}]\n${d.content}`).join('\n\n---\n\n');
    const userMessage = `KNOWLEDGE BASE DOCUMENTS:\n${docsText}\n\nQUERY: ${query}`;

    const answer = await callClaude(SYSTEM, userMessage);
    await logAction('search_knowledge', query, answer.slice(0, 200));
    return NextResponse.json({ answer, docCount: docs.length });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to search knowledge base' }, { status: 500 });
  }
}
