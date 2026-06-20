'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ReadResult {
  keyPoints: string[];
  actionItems: string[];
  dates: string[];
  stakeholders: string[];
  summary: string;
}

interface Props {
  onComplete?: () => void;
}

export default function ReadDocumentPanel({ onComplete }: Props) {
  const [content, setContent] = useState('');
  const [result, setResult] = useState<ReadResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    setFileName(file.name);
    setResult(null);
    setError('');

    if (ext === 'pdf') {
      setExtracting(true);
      try {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/extract-document', { method: 'POST', body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setContent(data.text);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to extract text from file');
        setFileName('');
      } finally {
        setExtracting(false);
      }
    } else {
      setContent(await file.text());
    }

    if (fileRef.current) fileRef.current.value = '';
  }

  function clearFile() {
    setFileName('');
    setContent('');
    setResult(null);
    setError('');
  }

  async function run() {
    if (!content.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/read-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.csv,.pdf"
          className="hidden"
          onChange={handleFileSelect}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileRef.current?.click()}
          disabled={extracting}
        >
          {extracting ? 'Extracting…' : 'Upload file'}
        </Button>
        {fileName && (
          <>
            <span className="text-sm text-muted-foreground truncate max-w-xs" title={fileName}>
              {fileName}
            </span>
            <button
              onClick={clearFile}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors leading-none"
              aria-label="Clear file"
            >
              ✕
            </button>
          </>
        )}
      </div>

      <Textarea
        placeholder={fileName ? 'Extracted text (edit before analysing)…' : 'Or paste your document here…'}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={8}
        className="font-mono text-sm"
      />

      <Button onClick={run} disabled={loading || !content.trim()}>
        {loading ? 'Analysing…' : 'Read Document'}
      </Button>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {result && (
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Summary</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">{result.summary}</CardContent>
          </Card>

          {result.keyPoints?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Key Points</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {result.keyPoints.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}

          {result.actionItems?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Action Items</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {result.actionItems.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap gap-2">
            {result.stakeholders?.map((s, i) => <Badge key={i} variant="secondary">{s}</Badge>)}
            {result.dates?.map((d, i) => <Badge key={i} variant="outline">{d}</Badge>)}
          </div>
        </div>
      )}
    </div>
  );
}
