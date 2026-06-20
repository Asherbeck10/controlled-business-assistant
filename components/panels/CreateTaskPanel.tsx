'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  due_date: string | null;
  created_at: string;
}

const PRIORITY_COLOURS: Record<string, string> = {
  high: 'destructive',
  medium: 'secondary',
  low: 'outline',
};

interface Props {
  onTaskCreated: () => void;
}

export default function CreateTaskPanel({ onTaskCreated }: Props) {
  const [intent, setIntent] = useState('');
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run() {
    if (!intent.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/agent/create-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTask(data);
      setIntent('');
      onTaskCreated();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Textarea
        placeholder='Describe the task in plain language, e.g. "Schedule a follow-up call with Acme Corp next Friday, high priority"'
        value={intent}
        onChange={(e) => setIntent(e.target.value)}
        rows={4}
      />
      <Button onClick={run} disabled={loading || !intent.trim()}>
        {loading ? 'Creating task...' : 'Create Task'}
      </Button>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {task && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Task Created</CardTitle>
              <Badge variant={PRIORITY_COLOURS[task.priority] as 'destructive' | 'secondary' | 'outline' | 'default'}>
                {task.priority}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="font-medium">{task.title}</p>
            <p className="text-sm text-muted-foreground">{task.description}</p>
            {task.due_date && (
              <p className="text-xs text-muted-foreground">Due: {task.due_date}</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
