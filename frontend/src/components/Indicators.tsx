import { useState, useEffect, useMemo } from 'react';
import { getTrustColor } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   PRECISION INDICATORS — The Instrument's gauges
   ConfidenceRing: SVG arc gauge for AI trust visualization
   ThinkingState: Scan-beam processing indicator
   SessionPulse: PDPA-compliant countdown timer
   ═══════════════════════════════════════════════════════════════ */

/* ─── ConfidenceRing ────────────────────────────────────────── */

interface ConfidenceRingProps {
  confidence: number;
  size?: number;
  showLabel?: boolean;
}

export function ConfidenceRing({ confidence, size = 28, showLabel = true }: ConfidenceRingProps) {
  const percentage = Math.round(confidence * 100);
  const color = getTrustColor(confidence);

  const strokeWidth = 2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - confidence);

  return (
    <div className="inline-flex items-center gap-1.5">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`Confidence: ${percentage}%`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(240, 3.7%, 15.9%)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="butt"
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
      </svg>
      {showLabel && (
        <span
          className="font-jetbrains text-[10px] font-medium"
          style={{ color }}
        >
          {percentage}%
        </span>
      )}
    </div>
  );
}

/* ─── ThinkingState ─────────────────────────────────────────── */

interface ThinkingStateProps {
  phase: string;
  progress?: number;
}

export function ThinkingState({ phase, progress = 0 }: ThinkingStateProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="px-6 py-4 animate-slide-up">
      <div className="max-w-2xl">
        {/* Container with scan effect */}
        <div className="relative overflow-hidden border border-zinc-800/80 rounded-sm bg-zinc-900/40">
          {/* Scan beam */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="absolute inset-y-0 w-24 animate-scan-beam"
              style={{
                background: 'linear-gradient(90deg, transparent, hsl(168 76% 42% / 0.08), transparent)',
              }}
            />
          </div>

          <div className="relative px-4 py-3">
            {/* Phase label */}
            <div className="flex items-center gap-3">
              <div
                className="w-1.5 h-1.5 rounded-sm animate-pulse-precise"
                style={{ backgroundColor: 'hsl(168, 76%, 42%)' }}
              />
              <span className="text-label text-zinc-500">
                {phase || 'PROCESSING'}{dots}
              </span>
            </div>

            {/* Progress track */}
            <div className="mt-3 h-px bg-zinc-800 overflow-hidden rounded-sm">
              <div
                className="h-full rounded-sm transition-all duration-500 ease-out"
                style={{
                  width: `${Math.max(progress * 100, 8)}%`,
                  backgroundColor: 'hsl(168, 76%, 42%, 0.5)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── SessionPulse ──────────────────────────────────────────── */

interface SessionPulseProps {
  startedAt: number;
  duration?: number;
}

export function SessionPulse({ startedAt, duration = 30 * 60 * 1000 }: SessionPulseProps) {
  const [remaining, setRemaining] = useState(duration);

  useEffect(() => {
    const tick = () => {
      const elapsed = Date.now() - startedAt;
      setRemaining(Math.max(0, duration - elapsed));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [startedAt, duration]);

  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const color = useMemo(() => {
    if (minutes > 20) return 'hsl(142, 71%, 45%)';
    if (minutes > 5) return 'hsl(38, 92%, 50%)';
    return 'hsl(0, 84%, 60%)';
  }, [minutes]);

  return (
    <div className="flex items-center gap-2" role="timer" aria-label={`Session expires in ${minutes} minutes ${seconds} seconds`}>
      <div
        className="w-1.5 h-1.5 rounded-sm animate-pulse-precise"
        style={{ backgroundColor: color }}
      />
      <span className="font-jetbrains text-[11px] font-medium tabular-nums" style={{ color }}>
        {formatted}
      </span>
      <span className="text-label text-zinc-600 hidden sm:inline">SESSION</span>
    </div>
  );
}

/* ─── StatusDot ─────────────────────────────────────────────── */

interface StatusDotProps {
  label: string;
  status: 'operational' | 'degraded' | 'offline';
}

export function StatusDot({ label, status }: StatusDotProps) {
  const color =
    status === 'operational'
      ? 'hsl(142, 71%, 45%)'
      : status === 'degraded'
        ? 'hsl(38, 92%, 50%)'
        : 'hsl(0, 84%, 60%)';

  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <div className="w-1.5 h-1.5 rounded-sm" style={{ backgroundColor: color }} />
      <span className="text-label text-zinc-500">{label}</span>
      <span
        className="font-jetbrains text-[9px] uppercase ml-auto"
        style={{ color, letterSpacing: '0.1em' }}
      >
        {status}
      </span>
    </div>
  );
}

/* ─── SourceCard ────────────────────────────────────────────── */

interface SourceCardProps {
  source: { id: number; title: string; snippet: string; relevance: number };
  isSelected: boolean;
  onSelect: () => void;
}

export function SourceCard({ source, isSelected, onSelect }: SourceCardProps) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-3 border rounded-sm transition-all duration-200 group ${
        isSelected
          ? 'border-accent/40 bg-accent/5'
          : 'border-zinc-800/60 bg-transparent hover:border-zinc-700 hover:bg-zinc-900/50'
      }`}
    >
      <div className="flex items-start gap-2 mb-1.5">
        <span
          className="font-jetbrains text-[10px] font-medium shrink-0 mt-0.5 px-1 border rounded-sm"
          style={{
            color: isSelected ? 'hsl(168, 76%, 42%)' : 'hsl(240, 5%, 40%)',
            borderColor: isSelected ? 'hsl(168, 76%, 42%, 0.3)' : 'hsl(240, 3.7%, 15.9%)',
          }}
        >
          [{source.id}]
        </span>
        <span className="text-xs font-medium text-zinc-300 leading-snug group-hover:text-zinc-200 transition-colors">
          {source.title}
        </span>
      </div>
      <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-2 pl-6">
        {source.snippet}
      </p>
      <div className="flex items-center gap-1.5 mt-2 pl-6">
        <span className="text-label text-zinc-600" style={{ fontSize: '9px' }}>
          RELEVANCE
        </span>
        <span className="font-jetbrains text-[9px] text-zinc-400">
          {Math.round(source.relevance * 100)}%
        </span>
      </div>
    </button>
  );
}
