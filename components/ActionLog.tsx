'use client';

import { useEffect, useState } from 'react';

interface LogEntry {
  id: number;
  action_type: string;
  input_summary: string;
  output_summary: string;
  created_at: string;
}

const ACTION_LABELS: Record<string, string> = {
  read_document: 'Read',
  search_knowledge: 'Search',
  create_task: 'Task',
  summarise_notes: 'Summarise',
  generate_email: 'Email',
};

const ACTION_COLORS: Record<string, string> = {
  read_document: 'var(--primary)',
  search_knowledge: 'var(--primary)',
  create_task: 'var(--accent)',
  summarise_notes: 'var(--muted-foreground)',
  generate_email: 'var(--primary)',
};

interface Props {
  refreshKey: number;
}

export default function ActionLog({ refreshKey }: Props) {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch('/api/logs');
        if (res.ok) setLogs(await res.json());
      } catch {}
    }
    fetchLogs();
  }, [refreshKey]);

  return (
    <div className="h-full flex flex-col">
      <div className="font-heading text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Action Log
      </div>
      <div className="flex-1 overflow-y-auto space-y-3">
        {logs.length === 0 && (
          <p className="text-xs text-muted-foreground">No actions yet.</p>
        )}
        {logs.map((log) => {
          const color = ACTION_COLORS[log.action_type] ?? 'var(--muted-foreground)';
          return (
            <div
              key={log.id}
              className="border-l-2 pl-3 py-1 space-y-0.5"
              style={{ borderColor: color }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-heading text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color }}
                >
                  {ACTION_LABELS[log.action_type] ?? log.action_type}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                  {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate" title={log.input_summary}>
                {log.input_summary}
              </p>
              <p className="text-xs truncate opacity-70" title={log.output_summary}>
                {log.output_summary}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
