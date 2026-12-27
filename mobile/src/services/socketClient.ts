import { Capacitor } from '@capacitor/core';
import { io, type Socket } from 'socket.io-client';

export const SOCKET_EVENTS = {
  SESSION_JOIN: 'session:join',
  VOICE_STATUS: 'voice:status',
  TRANSCRIPT_UPDATE: 'transcript:update',
} as const;

export interface SessionJoinPayload {
  sessionId: string;
}

export interface VoiceStatusPayload {
  sessionId: string;
  active: boolean;
}

export interface TranscriptUpdatePayload {
  sessionId: string;
  text: string;
  isFinal: boolean;
}

export function resolveSocketServerUrl(): string {
  return (
    import.meta.env.VITE_API_URL ??
    import.meta.env.VITE_API_BASE_URL ??
    (Capacitor.isNativePlatform() ? 'http://10.0.2.2:5000' : 'http://localhost:5000')
  ).replace(/\/+$/, '');
}

export function createRelaySocket(): Socket {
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

export function emitVoiceStatus(socket: Socket | null, payload: VoiceStatusPayload): void {
  const cleanId = payload.sessionId.trim();
  if (!socket || !socket.connected || !cleanId) return;
  socket.emit(SOCKET_EVENTS.VOICE_STATUS, { sessionId: cleanId, active: payload.active });
}

export function emitTranscriptUpdate(socket: Socket | null, payload: TranscriptUpdatePayload): void {
  const cleanId = payload.sessionId.trim();
  if (!socket || !socket.connected || !cleanId) return;
  socket.emit(SOCKET_EVENTS.TRANSCRIPT_UPDATE, {
    sessionId: cleanId,
    text: payload.text,
    isFinal: payload.isFinal,
  });
}
