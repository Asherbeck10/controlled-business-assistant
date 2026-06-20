'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  due_date: string | null;
  created_at: string;
}

const PRIORITY_COLOURS: Record<string, 'default' | 'secondary' | 'outline'> = {
  high: 'default',
  medium: 'secondary',
  low: 'outline',
};

interface Props {
  refreshKey: number;
}

export default function TaskList({ refreshKey }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    fetch('/api/tasks').then((r) => r.json()).then(setTasks).catch(() => {});
  }, [refreshKey]);

  if (tasks.length === 0) return (
    <p className="text-xs text-muted-foreground mt-2">No tasks yet.</p>
  );

  return (
    <div className="mt-4 space-y-2">
      <p className="font-heading text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Tasks ({tasks.length})</p>
      {tasks.map((t) => (
        <div key={t.id} className="rounded-md border p-3 text-sm space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">{t.title}</span>
            <Badge variant={PRIORITY_COLOURS[t.priority] ?? 'secondary'}>{t.priority}</Badge>
          </div>
          {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
          {t.due_date && <p className="text-xs text-muted-foreground">Due: {t.due_date}</p>}
        </div>
      ))}
    </div>
  );
}
