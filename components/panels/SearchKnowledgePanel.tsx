'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  onComplete?: () => void;
}

export default function SearchKnowledgePanel({ onComplete }: Props) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ answer: string; docCount?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [addTitle, setAddTitle] = useState('');
  const [addContent, setAddContent] = useState('');
  const [addTags, setAddTags] = useState('');
  const [adding, setAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState('');

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/search-knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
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

  async function addDoc() {
    if (!addTitle.trim() || !addContent.trim()) return;
    setAdding(true);
    setAddSuccess('');
    try {
      const res = await fetch('/api/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: addTitle, content: addContent, tags: addTags }),
      });
      if (!res.ok) throw new Error('Failed to add document');
      setAddTitle('');
      setAddContent('');
      setAddTags('');
      setAddSuccess('Document added to knowledge base.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="font-medium text-sm">Search Knowledge Base</div>
        <Textarea
          placeholder="Ask a question about your internal docs..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rows={3}
        />
        <Button onClick={search} disabled={loading || !query.trim()}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
        {error && <p className="text-destructive text-sm">{error}</p>}
        {result && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                Answer {result.docCount !== undefined && <span className="font-normal text-muted-foreground">({result.docCount} doc{result.docCount !== 1 ? 's' : ''} searched)</span>}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm whitespace-pre-wrap">{result.answer}</CardContent>
          </Card>
        )}
      </div>

      <div className="border-t pt-4 space-y-3">
        <div className="font-medium text-sm">Add Document to Knowledge Base</div>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Document title"
          value={addTitle}
          onChange={(e) => setAddTitle(e.target.value)}
        />
        <Textarea
          placeholder="Document content..."
          value={addContent}
          onChange={(e) => setAddContent(e.target.value)}
          rows={5}
        />
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Tags (optional, comma-separated)"
          value={addTags}
          onChange={(e) => setAddTags(e.target.value)}
        />
        <Button variant="outline" onClick={addDoc} disabled={adding || !addTitle.trim() || !addContent.trim()}>
          {adding ? 'Adding...' : 'Add to Knowledge Base'}
        </Button>
        {addSuccess && <p className="text-sm text-green-600">{addSuccess}</p>}
      </div>
    </div>
  );
}
