import { useState, useRef, useCallback, type KeyboardEvent, type ReactNode } from 'react';
import type { Message } from '@/types';
import { getTrustColor } from '@/types';
import { ConfidenceRing } from './Indicators';
import { useChatStore } from '@/stores/chatStore';

/* ═══════════════════════════════════════════════════════════════
   CHAT COMPONENTS — Message rendering + Input
   ═══════════════════════════════════════════════════════════════ */

/* ─── Markdown-lite Renderer ────────────────────────────────── */

function processInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <strong key={`b-${keyIdx++}`} className="font-semibold text-zinc-100">
        {match[1]}
      </strong>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

function renderContent(content: string): ReactNode {
  const blocks = content.split('\n\n');

  return (
    <div className="space-y-3">
      {blocks.map((block, bi) => (
        <div key={bi}>
          {block.split('\n').map((line, li) => {
            const trimmed = line.trim();
            if (!trimmed) return null;

            // Numbered items
            const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
            if (numMatch) {
              return (
                <div key={li} className="flex gap-2.5 py-[2px]">
                  <span className="font-jetbrains text-[11px] text-zinc-500 shrink-0 mt-[1px] w-4 text-right">
                    {numMatch[1]}
                  </span>
                  <span className="text-sm leading-relaxed text-zinc-300">
                    {processInline(numMatch[2])}
                  </span>
                </div>
              );
            }

            // Arrow items
            if (trimmed.startsWith('→ ')) {
              return (
                <div key={li} className="flex gap-2 py-[2px]">
                  <span className="shrink-0 mt-[1px]" style={{ color: 'hsl(168, 76%, 42%, 0.6)' }}>→</span>
                  <span className="text-sm leading-relaxed text-zinc-300">
                    {processInline(trimmed.slice(2))}
                  </span>
                </div>
              );
            }

            // Bullet items
            if (trimmed.startsWith('- ')) {
              return (
                <div key={li} className="flex gap-2.5 py-[2px]">
                  <span className="text-zinc-600 shrink-0 mt-[7px] w-1 h-1 rounded-full bg-zinc-600" />
                  <span className="text-sm leading-relaxed text-zinc-300">
                    {processInline(trimmed.slice(2))}
                  </span>
                </div>
              );
            }

            // Warning line
            if (trimmed.startsWith('⚠️')) {
              return (
                <p key={li} className="text-sm leading-relaxed text-trust-amber/90 py-[2px]"
                   style={{ color: 'hsl(38, 80%, 55%)' }}>
                  {processInline(trimmed)}
                </p>
              );
            }

            // Regular paragraph
            return (
              <p key={li} className="text-sm leading-relaxed text-zinc-300 py-[2px]">
                {processInline(trimmed)}
              </p>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ─── ChatMessage ───────────────────────────────────────────── */

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const selectSource = useChatStore(s => s.selectSource);
  const isAgent = message.role === 'agent';
  const isSystem = message.role === 'system';

  const time = new Date(message.timestamp);
  const timeStr = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`;

  const borderColor = isAgent && message.confidence != null
    ? getTrustColor(message.confidence)
    : 'transparent';

  if (isSystem) {
    return (
      <div className="py-3 px-6 animate-slide-up">
        <div className="max-w-2xl mx-auto text-center">
          <span className="font-jetbrains text-[10px] text-zinc-600">{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`px-6 py-4 animate-slide-up ${isAgent ? '' : 'bg-zinc-900/30'}`}>
      <div className="max-w-2xl">
        {/* Meta row */}
        <div className="flex items-center gap-3 mb-2.5">
          {isAgent ? (
            <div className="flex items-center gap-1.5">
              <div
                className="w-4 h-4 rounded-sm flex items-center justify-center"
                style={{ backgroundColor: 'hsl(168, 76%, 42%, 0.12)', border: '1px solid hsl(168, 76%, 42%, 0.25)' }}
              >
                <span className="font-jetbrains text-[7px] font-bold" style={{ color: 'hsl(168, 76%, 42%)' }}>
                  AI
                </span>
              </div>
              <span className="text-label text-zinc-500">AGENT</span>
            </div>
          ) : (
            <span className="text-label text-zinc-500">YOU</span>
          )}

          <span className="font-jetbrains text-[10px] text-zinc-600">{timeStr}</span>

          {isAgent && message.confidence != null && (
            <div className="ml-auto">
              <ConfidenceRing confidence={message.confidence} size={22} />
            </div>
          )}
        </div>

        {/* Content */}
        <div
          className="pl-3"
          style={{
            borderLeft: isAgent ? `2px solid ${borderColor}` : 'none',
            paddingLeft: isAgent ? '14px' : '0',
          }}
        >
          {isAgent ? (
            renderContent(message.content)
          ) : (
            <p className="text-sm leading-relaxed text-zinc-200">{message.content}</p>
          )}
        </div>

        {/* Citation badges */}
        {isAgent && message.sources && message.sources.length > 0 && (
          <div className="mt-3 flex items-center gap-2 pl-4">
            <span className="text-label text-zinc-600" style={{ fontSize: '9px', letterSpacing: '0.15em' }}>
              SOURCES
            </span>
            {message.sources.map(source => (
              <button
                key={source.id}
                onClick={() => selectSource(source.id)}
                className="inline-flex items-center px-1.5 py-0.5 font-jetbrains text-[10px] font-medium border rounded-sm transition-all duration-150 hover:scale-105"
                style={{
                  color: 'hsl(168, 76%, 42%, 0.8)',
                  borderColor: 'hsl(168, 76%, 42%, 0.2)',
                  backgroundColor: 'hsl(168, 76%, 42%, 0.05)',
                }}
                onMouseEnter={e => {
                  (e.target as HTMLElement).style.borderColor = 'hsl(168, 76%, 42%, 0.5)';
                  (e.target as HTMLElement).style.backgroundColor = 'hsl(168, 76%, 42%, 0.1)';
                }}
                onMouseLeave={e => {
                  (e.target as HTMLElement).style.borderColor = 'hsl(168, 76%, 42%, 0.2)';
                  (e.target as HTMLElement).style.backgroundColor = 'hsl(168, 76%, 42%, 0.05)';
                }}
                aria-label={`View source: ${source.title}`}
              >
                [{source.id}]
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── ChatInput ─────────────────────────────────────────────── */

export function ChatInput() {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useChatStore(s => s.sendMessage);
  const isThinking = useChatStore(s => s.isThinking);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || isThinking) return;
    sendMessage(trimmed);
    setValue('');
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [value, isThinking, sendMessage]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="border-t border-zinc-800/60 bg-zinc-950/80 backdrop-blur-sm px-6 py-4">
      <div className="max-w-2xl">
        <div
          className="flex items-end gap-3 border border-zinc-800/80 rounded-sm bg-zinc-900/50 px-4 py-3 transition-colors duration-200 focus-within:border-zinc-600"
          style={{ outline: 'none' }}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => {
              setValue(e.target.value);
              handleInput();
            }}
            onKeyDown={handleKeyDown}
            placeholder={isThinking ? 'Agent is processing...' : 'Type your message...'}
            disabled={isThinking}
            rows={1}
            className="flex-1 bg-transparent text-sm text-zinc-200 placeholder:text-zinc-600 resize-none outline-none disabled:opacity-40 leading-relaxed"
            style={{ maxHeight: '120px' }}
            aria-label="Message input"
          />
          <button
            onClick={handleSend}
            disabled={!value.trim() || isThinking}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-sm transition-all duration-200 disabled:opacity-20"
            style={{
              backgroundColor: value.trim() && !isThinking ? 'hsl(168, 76%, 42%)' : 'transparent',
              color: value.trim() && !isThinking ? 'hsl(240, 10%, 3.9%)' : 'hsl(240, 5%, 40%)',
            }}
            aria-label="Send message"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2L7 9" />
              <path d="M14 2L9.5 14L7 9L2 6.5L14 2Z" />
            </svg>
          </button>
        </div>

        {/* Footer compliance text */}
        <div className="flex items-center justify-between mt-2.5 px-1">
          <span className="font-jetbrains text-[9px] text-zinc-700 tracking-wide">
            PDPA COMPLIANT · DATA MINIMIZED · END-TO-END ENCRYPTED
          </span>
          <span className="font-jetbrains text-[9px] text-zinc-700">
            SHIFT+ENTER FOR NEW LINE
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── EmptyState ────────────────────────────────────────────── */

export function EmptyState() {
  const sendMessage = useChatStore(s => s.sendMessage);

  const suggestions = [
    { text: 'What are the PDPA requirements for my business?' },
    { text: 'Explain GST filing deadlines for Singapore SMBs' },
    { text: 'How do I register a company with ACRA?' },
    { text: 'What employment leave policies are mandatory?' },
    { text: 'What government grants are available for SMBs?' },
  ];

  return (
    <div className="flex-1 flex items-center justify-center p-8 animate-fade-in">
      <div className="max-w-lg w-full">
        {/* Brand mark */}
        <div className="mb-10 text-center">
          {/* Geometric SG mark */}
          <div className="inline-flex flex-col items-center mb-8">
            <div className="relative">
              <div
                className="w-16 h-16 flex items-center justify-center rounded-sm"
                style={{
                  border: '1.5px solid hsl(168, 76%, 42%, 0.35)',
                  backgroundColor: 'hsl(168, 76%, 42%, 0.04)',
                }}
              >
                <span
                  className="font-manrope text-xl font-extrabold tracking-tight"
                  style={{ color: 'hsl(168, 76%, 42%)' }}
                >
                  SG
                </span>
              </div>
              {/* Top accent diamond */}
              <div
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45"
                style={{ backgroundColor: 'hsl(168, 76%, 42%, 0.5)' }}
              />
            </div>
          </div>

          <h1 className="font-manrope text-3xl font-bold tracking-tight text-zinc-100 mb-3">
            Ready to Assist
          </h1>
          <p className="text-sm text-zinc-500 leading-relaxed max-w-sm mx-auto">
            AI-powered support for Singapore SMBs. Source-cited responses with confidence indicators for every answer.
          </p>
        </div>

        {/* Metrics strip */}
        <div className="flex items-center justify-center gap-0 mb-10 border-y border-zinc-800/60">
          <MetricCell label="INDEXED" value="47" unit="docs" />
          <MetricCell label="THRESHOLD" value="85" unit="%" />
          <MetricCell label="LANGUAGES" value="4" unit="" />
          <MetricCell label="SESSION" value="30" unit="min" />
        </div>

        {/* Suggestion queries */}
        <div className="space-y-1.5">
          <span className="text-label text-zinc-600 block mb-3 pl-1">SUGGESTED QUERIES</span>
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => sendMessage(s.text)}
              className="w-full text-left px-4 py-3 border border-zinc-800/50 rounded-sm text-sm text-zinc-400 transition-all duration-200 group hover:border-zinc-700 hover:bg-zinc-900/40 hover:text-zinc-200 active:scale-[0.995]"
            >
              <span
                className="font-jetbrains text-[10px] mr-3 transition-colors"
                style={{ color: 'hsl(168, 76%, 42%, 0.4)' }}
              >
                ◆
              </span>
              {s.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── MetricCell (Internal) ─────────────────────────────────── */

function MetricCell({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="flex-1 py-4 text-center border-r border-zinc-800/60 last:border-r-0">
      <div className="flex items-baseline justify-center gap-1">
        <span className="font-manrope text-lg font-bold text-zinc-200">{value}</span>
        {unit && <span className="font-jetbrains text-[10px] text-zinc-500">{unit}</span>}
      </div>
      <span className="text-label text-zinc-600" style={{ fontSize: '9px' }}>{label}</span>
    </div>
  );
}
