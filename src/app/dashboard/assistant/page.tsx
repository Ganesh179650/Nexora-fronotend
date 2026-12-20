'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { assistantApi } from '@/services/api';
import { api } from '@/lib/api';
import type { ChatResponse } from '@/types';
import { PageHeader } from '@/components/shared/states';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bot, Send, Copy, Trash2, Sparkles, User as UserIcon } from 'lucide-react';
import { toast } from '@/components/shared/toast';
import { cn } from '@/lib/utils';

const SUGGESTED = [
  'Summarize my project progress.',
  'Which projects are overdue?',
  'Show pending high-priority tasks.',
  'Summarize completed tasks.',
  'Suggest next steps based on my projects.',
];

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  refs?: ChatResponse['references'];
}

export default function AssistantPage() {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  const capabilities = useQuery({ queryKey: ['assistant', 'capabilities'], queryFn: assistantApi.capabilities });

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post<ChatResponse>('/assistant/chat', { message: trimmed, history });
      setMessages((m) => [...m, { role: 'assistant', content: res.data.message, refs: res.data.references }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, I could not process that request. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast('success', 'Copied to clipboard');
    } catch {
      toast('error', 'Copy failed');
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <PageHeader
        title="AI Assistant"
        description="Ask questions about your projects and tasks"
        actions={
          <>
            <Badge variant="secondary" className="gap-1"><Sparkles className="h-3 w-3" />Demo Assistant — Rule-Based Mode</Badge>
            <Button variant="outline" size="sm" onClick={() => setMessages([])} disabled={messages.length === 0}>
              <Trash2 className="mr-1 h-4 w-4" />Clear
            </Button>
          </>
        }
      />

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Bot className="h-7 w-7" />
              </div>
              <h3 className="font-heading text-lg font-semibold">How can I help?</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                I answer from your real project and task data. Try one of these:
              </p>
              <div className="mt-6 flex max-w-lg flex-wrap justify-center gap-2">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border bg-background px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
              <div className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary',
              )}>
                {m.role === 'user' ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={cn('max-w-[85%] sm:max-w-[75%]', m.role === 'user' && 'text-right')}>
                <div className={cn(
                  'inline-block rounded-2xl px-4 py-2.5 text-left text-sm',
                  m.role === 'user' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm border bg-muted/50',
                )}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
                {m.role === 'assistant' && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <button onClick={() => copy(m.content)} className="flex items-center gap-1 hover:text-foreground" aria-label="Copy response">
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                    <span>· Demo mode</span>
                  </div>
                )}
                {m.refs && m.refs.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.refs.slice(0, 4).map((r) => (
                      <Badge key={`${r.type}-${r.id}`} variant="secondary" className="text-[10px]">{r.label}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="h-4 w-4" /></div>
              <div className="rounded-2xl rounded-bl-sm border bg-muted/50 px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-2 w-2 animate-pulse-soft rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 200}ms` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Composer */}
        <div className="border-t p-4">
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              placeholder="Ask about your projects, tasks, deadlines…"
              rows={1}
              className="max-h-32 flex-1 resize-none rounded-xl border bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Message"
            />
            <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Demo Assistant — Rule-Based Mode · {capabilities.data?.note ?? 'Answers are generated from your data using deterministic rules, not a generative AI model.'}
          </p>
        </div>
      </Card>
    </div>
  );
}
