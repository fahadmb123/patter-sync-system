import { io, type Socket } from 'socket.io-client';

export const SOCKET_EVENTS = {
  SESSION_JOIN: 'session:join',
  VOICE_STATUS: 'voice:status',
  TRANSCRIPT_UPDATE: 'transcript:update',
} as const;

export interface SessionJoinPayload {
  sessionId: string;
}

export interface VoiceStatusBroadcast {
  active: boolean;
}

export interface TranscriptUpdateBroadcast {
  text: string;
  isFinal: boolean;
}

export function resolveSocketServerUrl(): string {
  return (
    import.meta.env.VITE_API_URL ??
    import.meta.env.VITE_API_BASE_URL ??
    'http://localhost:5000'
  ).replace(/\/+$/, '');
}

export function createDesktopRelaySocket(): Socket {
  return io(resolveSocketServerUrl(), {
    autoConnect: false,
    transports: ['websocket', 'polling'],
    withCredentials: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
}

export function joinRelaySession(socket: Socket | null, sessionId: string): void {
  const cleanId = sessionId.trim();
  if (!socket || !socket.connected || !cleanId) return;
  const payload: SessionJoinPayload = { sessionId: cleanId };
  socket.emit(SOCKET_EVENTS.SESSION_JOIN, payload);
}
