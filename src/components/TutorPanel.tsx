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
}

export default function TutorPanel({ problem, currentCode, messages, onMessagesChange }: TutorPanelProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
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
    setError(null);
    const updated: TutorMessage[] = [...messages, { role: 'user', content: text }];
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
      <div className="px-4 py-2.5 border-b border-border">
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
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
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
      <div className="px-4 py-3 border-t border-border flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask the tutor..."
          disabled={loading}
          className="flex-1 px-3 h-10 rounded-md bg-white/[0.03] border border-white/10 text-text-primary text-sm focus:border-accent focus:outline-none disabled:opacity-50 transition-colors duration-150 placeholder:text-text-muted"
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className="rounded-md bg-accent text-white font-semibold text-sm px-5 h-10 cursor-pointer transition-all duration-150 hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  );
}
