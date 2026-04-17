import { useState, useRef, useEffect } from 'react';
import type { Problem, TutorMessage } from '../types';
import { callTutor } from '../lib/claude';

const MAX_FREE = 5;
const COOLDOWN_MS = 2000; // 2 second cooldown between sends

interface TutorPanelProps {
  problem: Problem;
  currentCode: string;
  messages: TutorMessage[];
  onMessagesChange: (messages: TutorMessage[]) => void;
  onUserMessage?: (text: string) => void;
}

export default function TutorPanel({
  problem,
  currentCode,
  messages,
  onMessagesChange,
  onUserMessage,
}: TutorPanelProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastSendRef = useRef<number>(0);

  const userMessageCount = messages.filter(m => m.role === 'user').length;
  const overLimit = userMessageCount >= MAX_FREE;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const now = Date.now();
    if (now - lastSendRef.current < COOLDOWN_MS) return;
    lastSendRef.current = now;

    setInput('');
    if (inputRef.current) inputRef.current.style.height = '40px';
    setError(null);
    const updated: TutorMessage[] = [...messages, { role: 'user', content: text }];
    onUserMessage?.(text);
    onMessagesChange(updated);
    setLoading(true);

    try {
      const reply = await callTutor(problem, currentCode, updated);
      onMessagesChange([...updated, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach tutor');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  // Assist meter
  const filled = Math.min(userMessageCount, MAX_FREE);
  const meterBlocks = Array.from({ length: MAX_FREE }, (_, i) => i < filled);

  return (
    <div className="h-full flex flex-col bg-bg">
      {/* Assist meter */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-medium text-text-muted uppercase tracking-wider">Assist</span>
          <div className="flex gap-0.5">
            {meterBlocks.map((on, i) => (
              <div
                key={i}
                className={`w-3 h-2 rounded-sm ${on ? 'bg-accent' : 'bg-white/[0.04]'}`}
              />
            ))}
          </div>
          <span className="text-[10px] text-text-muted tabular-nums">{filled}/{MAX_FREE}</span>
        </div>
        {overLimit && (
          <div className="text-[10px] text-warning mt-1 leading-tight">
            Free assists used. Additional messages will impact your diagnostic score.
          </div>
        )}
      </div>

      {/* Message thread */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5 min-h-0">
        {messages.length === 0 && (
          <p className="text-xs text-text-muted text-center pt-8 leading-relaxed">
            Ask a question about the problem or your approach. The tutor will guide you without giving the answer.
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-text-secondary' : 'text-text-primary'}`}>
            <span className={`text-[10px] font-medium uppercase tracking-wider ${msg.role === 'user' ? 'text-accent' : 'text-success'}`}>
              {msg.role === 'user' ? 'you' : 'tutor'}
            </span>
            <p className="mt-0.5 whitespace-pre-wrap">{msg.content}</p>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-accent animate-pulse">thinking...</div>
        )}
        {error && (
          <div className="text-xs text-failure">{error}</div>
        )}
      </div>

      {/* Input */}
      <div className="px-5 py-4 border-t border-border flex items-end gap-2">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => {
            setInput(e.target.value);
            // Auto-grow: reset height then set to scrollHeight
            e.target.style.height = '40px';
            e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask the tutor..."
          disabled={loading}
          rows={1}
          className="flex-1 px-3 py-2.5 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none disabled:opacity-50 transition-colors duration-150 placeholder:text-text-muted resize-none overflow-y-auto"
          style={{ minHeight: '40px', maxHeight: '150px' }}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="rounded-md bg-accent text-white font-semibold text-sm px-6 h-10 shrink-0 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  );
}
