import { useRef, useEffect, useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { SessionPulse, StatusDot, SourceCard, ThinkingState } from '@/components/Indicators';
import { ChatMessage, ChatInput, EmptyState } from '@/components/Chat';
import type { Language } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   SG SUPPORT AGENT — Main Application Layout
   "The Instrument" — Precision-instrument aesthetic
   Split panel: Command Center (left) + Chat (right)
   ═══════════════════════════════════════════════════════════════ */

const LANGUAGE_OPTIONS: { value: Language; label: string; native: string }[] = [
  { value: 'EN', label: 'English', native: 'EN' },
  { value: 'ZH', label: 'Chinese', native: '中文' },
  { value: 'MS', label: 'Malay', native: 'BM' },
  { value: 'TA', label: 'Tamil', native: 'தமிழ்' },
];

export function App() {
  const messages = useChatStore(s => s.messages);
  const isThinking = useChatStore(s => s.isThinking);
  const thinkingPhase = useChatStore(s => s.thinkingPhase);
  const thinkingProgress = useChatStore(s => s.thinkingProgress);
  const sessionStartedAt = useChatStore(s => s.sessionStartedAt);
  const language = useChatStore(s => s.language);
  const setLanguage = useChatStore(s => s.setLanguage);
  const isConnected = useChatStore(s => s.isConnected);
  const activeSources = useChatStore(s => s.activeSources);
  const selectedSourceId = useChatStore(s => s.selectedSourceId);
  const selectSource = useChatStore(s => s.selectSource);
  const resetSession = useChatStore(s => s.resetSession);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const hasMessages = messages.length > 0;

  return (
    <div className="h-screen w-screen overflow-hidden bg-surface-primary text-zinc-100 grid-pattern">
      {/* ═══ TOP HEADER BAR ══════════════════════════════════════ */}
      <header className="h-14 border-b border-zinc-800/60 flex items-center px-5 bg-zinc-950/90 backdrop-blur-sm relative z-20">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <div
            className="relative w-9 h-9 flex items-center justify-center rounded-sm"
            style={{
              border: '1.5px solid hsl(168, 76%, 42%, 0.4)',
              backgroundColor: 'hsl(168, 76%, 42%, 0.06)',
            }}
          >
            <span
              className="font-manrope text-sm font-extrabold tracking-tight"
              style={{ color: 'hsl(168, 76%, 42%)' }}
            >
              SG
            </span>
            <div
              className="absolute -top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45"
              style={{ backgroundColor: 'hsl(168, 76%, 42%, 0.6)' }}
            />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-manrope text-sm font-bold tracking-wide text-zinc-200 leading-none">
              SUPPORT AGENT
            </h1>
            <p className="font-jetbrains text-[9px] text-zinc-600 tracking-widest mt-0.5">
              SINGAPORE SMB · AI-POWERED
            </p>
          </div>
        </div>

        {/* Center: Connection status */}
        <div className="flex-1 flex items-center justify-center">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-sm border border-zinc-800/40">
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse-precise"
              style={{
                backgroundColor: isConnected ? 'hsl(142, 71%, 45%)' : 'hsl(0, 84%, 60%)',
              }}
            />
            <span className="font-jetbrains text-[10px] text-zinc-500 tracking-wider">
              {isConnected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>
        </div>

        {/* Right: Session + Language + Sidebar toggle */}
        <div className="flex items-center gap-4">
          <SessionPulse startedAt={sessionStartedAt} />

          <div className="hidden sm:block h-4 w-px bg-zinc-800" />

          <select
            value={language}
            onChange={e => setLanguage(e.target.value as Language)}
            className="hidden sm:block bg-transparent font-jetbrains text-[11px] text-zinc-400 border border-zinc-800/60 rounded-sm px-2 py-1 outline-none transition-colors focus:border-zinc-600 cursor-pointer"
            style={{ WebkitAppearance: 'none', appearance: 'none', paddingRight: '8px' }}
            aria-label="Language selector"
          >
            {LANGUAGE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-300">
                {opt.native}
              </option>
            ))}
          </select>

          {/* Mobile sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded-sm border border-zinc-800/60 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 transition-colors"
            aria-label="Toggle sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 4h12M2 8h12M2 12h12" />
            </svg>
          </button>
        </div>
      </header>

      {/* ═══ MAIN CONTENT ════════════════════════════════════════ */}
      <div className="flex h-[calc(100vh-3.5rem)] relative">

        {/* ─── LEFT PANEL: Command Center ──────────────────────── */}
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex w-72 border-r border-zinc-800/50 flex-col bg-zinc-950/60 relative">
          {/* Activity spine — subtle animated border */}
          <div
            className="absolute right-0 top-0 bottom-0 w-px animate-spine-pulse"
            style={{ backgroundColor: 'hsl(168, 76%, 42%, 0.2)' }}
          />

          {/* System Status */}
          <div className="p-5 border-b border-zinc-800/40">
            <h3 className="text-label text-zinc-600 mb-4">SYSTEM STATUS</h3>
            <div className="space-y-1">
              <StatusDot label="RAG PIPELINE" status="operational" />
              <StatusDot label="VECTOR STORE" status="operational" />
              <StatusDot label="SESSION CACHE" status="operational" />
              <StatusDot label="LLM PROVIDER" status="operational" />
            </div>
          </div>

          {/* Session Info */}
          <div className="p-5 border-b border-zinc-800/40">
            <h3 className="text-label text-zinc-600 mb-4">ACTIVE SESSION</h3>
            <div className="space-y-2.5">
              <SessionRow label="Messages" value={String(messages.length)} />
              <SessionRow label="Language" value={LANGUAGE_OPTIONS.find(o => o.value === language)?.label ?? 'English'} />
              <SessionRow label="Mode" value="RAG + LLM" />
              <SessionRow label="Model" value="GPT-4o-mini" />
            </div>
          </div>

          {/* Knowledge Sources */}
          <div className="flex-1 p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-label text-zinc-600">CITED SOURCES</h3>
              {activeSources.length > 0 && (
                <span className="font-jetbrains text-[10px] text-zinc-500">
                  {activeSources.length}
                </span>
              )}
            </div>

            {activeSources.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-10 h-10 border border-zinc-800 rounded-sm flex items-center justify-center mb-3">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-zinc-700">
                    <rect x="2" y="1" width="12" height="14" rx="1" />
                    <path d="M5 5h6M5 8h4M5 11h5" />
                  </svg>
                </div>
                <p className="font-jetbrains text-[10px] text-zinc-600 leading-relaxed">
                  No sources cited yet.<br />
                  Ask a question to see<br />
                  referenced documents.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeSources.map(source => (
                  <SourceCard
                    key={source.id}
                    source={source}
                    isSelected={selectedSourceId === source.id}
                    onSelect={() => selectSource(selectedSourceId === source.id ? null : source.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* PDPA Compliance Footer */}
          <div className="p-5 border-t border-zinc-800/40">
            <div className="flex items-center gap-2 mb-2">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="shrink-0">
                <rect x="1" y="1" width="10" height="10" rx="1" stroke="hsl(142, 71%, 45%)" strokeWidth="1" />
                <path d="M3.5 6L5.5 8L8.5 4" stroke="hsl(142, 71%, 45%)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-label" style={{ color: 'hsl(142, 71%, 45%, 0.8)', fontSize: '9px' }}>
                PDPA COMPLIANT
              </span>
            </div>
            <p className="font-jetbrains text-[9px] text-zinc-600 leading-relaxed">
              Data minimization active. Session auto-expires at 30 minutes. All interactions subject to PDPC guidelines. No personal data retained beyond session.
            </p>
            <button
              onClick={resetSession}
              className="mt-3 w-full text-center font-jetbrains text-[10px] tracking-wider text-zinc-600 py-1.5 border border-zinc-800/60 rounded-sm transition-colors hover:border-zinc-700 hover:text-zinc-400"
            >
              RESET SESSION
            </button>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 z-30 bg-black/60 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="fixed left-0 top-14 bottom-0 z-40 w-72 border-r border-zinc-800/50 flex flex-col bg-zinc-950 lg:hidden overflow-y-auto">
              {/* Same content as desktop sidebar, simplified */}
              <div className="p-5 border-b border-zinc-800/40">
                <h3 className="text-label text-zinc-600 mb-4">SYSTEM STATUS</h3>
                <div className="space-y-1">
                  <StatusDot label="RAG PIPELINE" status="operational" />
                  <StatusDot label="VECTOR STORE" status="operational" />
                  <StatusDot label="SESSION CACHE" status="operational" />
                  <StatusDot label="LLM PROVIDER" status="operational" />
                </div>
              </div>
              <div className="p-5 border-b border-zinc-800/40">
                <h3 className="text-label text-zinc-600 mb-4">ACTIVE SESSION</h3>
                <div className="space-y-2.5">
                  <SessionRow label="Messages" value={String(messages.length)} />
                  <SessionRow label="Language" value={LANGUAGE_OPTIONS.find(o => o.value === language)?.label ?? 'English'} />
                  <SessionRow label="Mode" value="RAG + LLM" />
                </div>
              </div>
              <div className="flex-1 p-5 overflow-y-auto">
                <h3 className="text-label text-zinc-600 mb-4">CITED SOURCES</h3>
                {activeSources.length === 0 ? (
                  <p className="font-jetbrains text-[10px] text-zinc-600">No sources cited yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activeSources.map(source => (
                      <SourceCard
                        key={source.id}
                        source={source}
                        isSelected={selectedSourceId === source.id}
                        onSelect={() => selectSource(selectedSourceId === source.id ? null : source.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-zinc-800/40">
                <button
                  onClick={() => { resetSession(); setSidebarOpen(false); }}
                  className="w-full text-center font-jetbrains text-[10px] tracking-wider text-zinc-600 py-1.5 border border-zinc-800/60 rounded-sm transition-colors hover:border-zinc-700 hover:text-zinc-400"
                >
                  RESET SESSION
                </button>
              </div>
            </aside>
          </>
        )}

        {/* ─── RIGHT PANEL: Chat Area ──────────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto" role="log" aria-live="polite" aria-label="Chat messages">
            {!hasMessages ? (
              <EmptyState />
            ) : (
              <div className="pb-4">
                {messages.map(msg => (
                  <ChatMessage key={msg.id} message={msg} />
                ))}
                {isThinking && (
                  <ThinkingState phase={thinkingPhase} progress={thinkingProgress} />
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <ChatInput />
        </main>
      </div>
    </div>
  );
}

/* ─── SessionRow (Internal Helper) ──────────────────────────── */

function SessionRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-jetbrains text-[10px] text-zinc-600">{label}</span>
      <span className="font-jetbrains text-[11px] text-zinc-400">{value}</span>
    </div>
  );
}
