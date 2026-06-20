'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import ActionLog from '@/components/ActionLog';
import TaskList from '@/components/TaskList';
import ReadDocumentPanel from '@/components/panels/ReadDocumentPanel';
import SearchKnowledgePanel from '@/components/panels/SearchKnowledgePanel';
import CreateTaskPanel from '@/components/panels/CreateTaskPanel';
import SummariseNotesPanel from '@/components/panels/SummariseNotesPanel';
import GenerateEmailPanel from '@/components/panels/GenerateEmailPanel';

export default function Home() {
  const [taskRefreshKey, setTaskRefreshKey] = useState(0);
  const [actionRefreshKey, setActionRefreshKey] = useState(0);

  function bumpActionLog() {
    setActionRefreshKey((k) => k + 1);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b px-6 h-11 flex items-center shrink-0">
        <div className="flex items-baseline gap-3">
          <span className="font-heading text-[15px] font-bold tracking-tight">CBA</span>
          <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">
            Controlled Business Assistant
          </span>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="read">
            <TabsList className="tab-strip mb-6">
              <TabsTrigger value="read">Read Document</TabsTrigger>
              <TabsTrigger value="search">Search Knowledge</TabsTrigger>
              <TabsTrigger value="task">Create Task</TabsTrigger>
              <TabsTrigger value="summarise">Summarise Notes</TabsTrigger>
              <TabsTrigger value="email">Generate Email</TabsTrigger>
            </TabsList>

            <TabsContent value="read">
              <ReadDocumentPanel onComplete={bumpActionLog} />
            </TabsContent>

            <TabsContent value="search">
              <SearchKnowledgePanel onComplete={bumpActionLog} />
            </TabsContent>

            <TabsContent value="task">
              <CreateTaskPanel onTaskCreated={() => { setTaskRefreshKey((k) => k + 1); bumpActionLog(); }} />
              <Separator className="my-6" />
              <TaskList refreshKey={taskRefreshKey} />
            </TabsContent>

            <TabsContent value="summarise">
              <SummariseNotesPanel onComplete={bumpActionLog} />
            </TabsContent>

            <TabsContent value="email">
              <GenerateEmailPanel onComplete={bumpActionLog} />
            </TabsContent>
          </Tabs>
        </main>

        <aside className="w-64 border-l p-4 overflow-y-auto hidden lg:block bg-muted">
          <ActionLog refreshKey={actionRefreshKey} />
        </aside>
      </div>
    </div>
  );
}
