export interface Source {
  id: number;
  title: string;
  snippet: string;
  relevance: number;
}

export interface Message {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: number;
  confidence?: number;
  sources?: Source[];
}

export interface ThinkingPhaseConfig {
  label: string;
  duration: number;
}

export type TrustLevel = 'high' | 'medium' | 'low';
export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';
export type Language = 'EN' | 'ZH' | 'MS' | 'TA';

export function getTrustLevel(confidence: number): TrustLevel {
  if (confidence >= 0.85) return 'high';
  if (confidence >= 0.70) return 'medium';
  return 'low';
}

export function getTrustColor(confidence: number): string {
  if (confidence >= 0.85) return 'hsl(142, 71%, 45%)';
  if (confidence >= 0.70) return 'hsl(38, 92%, 50%)';
  return 'hsl(0, 84%, 60%)';
}
