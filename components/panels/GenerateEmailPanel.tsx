'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface EmailResult {
  subject: string;
  body: string;
  tone: string;
}

interface Props {
  onComplete?: () => void;
}

export default function GenerateEmailPanel({ onComplete }: Props) {
  const [context, setContext] = useState('');
  const [intent, setIntent] = useState('');
  const [result, setResult] = useState<EmailResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function run() {
    if (!intent.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context, intent }),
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

  function copyEmail() {
    if (!result) return;
    navigator.clipboard.writeText(`Subject: ${result.subject}\n\n${result.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <Textarea
        placeholder="Background context (optional): who is the recipient, what is the relationship, any relevant details..."
        value={context}
        onChange={(e) => setContext(e.target.value)}
        rows={3}
      />
      <Textarea
        placeholder="What should this email do? e.g. Follow up on last week's proposal and ask for a decision by Friday"
        value={intent}
        onChange={(e) => setIntent(e.target.value)}
        rows={3}
      />
      <Button onClick={run} disabled={loading || !intent.trim()}>
        {loading ? 'Drafting...' : 'Generate Email Draft'}
      </Button>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {result && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Email Draft</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{result.tone}</Badge>
                <Button size="sm" variant="ghost" onClick={copyEmail}>
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
            </div>
            <p className="text-sm font-medium mt-1">Subject: {result.subject}</p>
          </CardHeader>
          <CardContent>
            <pre className="text-sm whitespace-pre-wrap font-sans">{result.body}</pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
