'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SummaryResult {
  attendees: string[];
  decisions: string[];
  actionItems: { owner: string; task: string }[];
  nextSteps: string[];
  summary: string;
}

interface Props {
  onComplete?: () => void;
}

export default function SummariseNotesPanel({ onComplete }: Props) {
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run() {
    if (!notes.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/summarise-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      onComplete?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="Paste raw client meeting notes here..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={8}
        className="font-mono text-sm"
      />
      <Button onClick={run} disabled={loading || !notes.trim()}>
        {loading ? 'Summarising...' : 'Summarise Notes'}
      </Button>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {result && (
        <div className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Executive Summary</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">{result.summary}</CardContent>
          </Card>

          {result.attendees?.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-1 text-muted-foreground uppercase tracking-wide">Attendees</p>
              <div className="flex flex-wrap gap-1">
                {result.attendees.map((a, i) => <Badge key={i} variant="secondary">{a}</Badge>)}
              </div>
            </div>
          )}

          {result.decisions?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Key Decisions</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {result.decisions.map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}

          {result.actionItems?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Action Items</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {result.actionItems.map((a, i) => (
                    <li key={i} className="flex gap-2">
                      <Badge variant="outline" className="shrink-0">{a.owner}</Badge>
                      <span>{a.task}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {result.nextSteps?.length > 0 && (
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Next Steps</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {result.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
