import { NextRequest, NextResponse } from 'next/server';
import { PDFParse } from 'pdf-parse';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop()?.toLowerCase();

    let text: string;

    if (ext === 'pdf') {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      text = result.text.trim();
    } else {
      text = buffer.toString('utf-8').trim();
    }

    if (!text) {
      return NextResponse.json({ error: 'No text could be extracted from this file' }, { status: 422 });
    }

    return NextResponse.json({ text, filename: file.name });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to extract document text' }, { status: 500 });
  }
}
