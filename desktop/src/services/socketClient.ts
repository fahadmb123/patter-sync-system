import { io, type Socket } from 'socket.io-client';
import type { SavedTranscript } from '../storage/transcriptDb';

export const SOCKET_EVENTS = {
  SESSION_CREATE: 'session:create',
  SESSION_JOIN: 'session:join',
  SESSION_LEAVE: 'session:leave',
  DEVICE_CONNECTED: 'device:connected',
  DEVICE_DISCONNECTED: 'device:disconnected',
  VOICE_STATUS: 'voice:status',
  TRANSCRIPT_UPDATE: 'transcript:update',
  TRANSCRIPT_SAVE: 'transcript:save',
} as const;

export type ClientDeviceRole = 'laptop' | 'mobile';

export interface SessionCreatePayload {
  savedSessionId?: string;
}

export interface SessionCreateResponse {
  sessionId: string;
}

export interface SessionJoinPayload {
  sessionId: string;
  role?: ClientDeviceRole;
}

export type SessionJoinResponse =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

export interface DeviceConnectionBroadcast {
  role: ClientDeviceRole;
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
    import.meta.env.VITE_API_URL?.trim() ||
    import.meta.env.VITE_API_BASE_URL?.trim() ||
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

export function createPairingSession(
  socket: Socket | null,
  savedSessionId?: string | null,
): Promise<string | null> {
  if (!socket || !socket.connected) return Promise.resolve(null);

  const payload: SessionCreatePayload = savedSessionId?.trim()
    ? { savedSessionId: savedSessionId.trim().toUpperCase() }
    : {};

  return new Promise((resolve) => {
    socket.emit(
      SOCKET_EVENTS.SESSION_CREATE,
      payload,
      (response?: SessionCreateResponse) => {
        const nextId = response?.sessionId?.trim().toUpperCase() ?? '';
        resolve(nextId || null);
      },
    );
  });
}

export function joinRelaySession(
  socket: Socket | null,
  sessionId: string,
  role: ClientDeviceRole = 'laptop',
): Promise<SessionJoinResponse> {
  const cleanId = sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) {
    return Promise.resolve({ ok: false, error: 'Socket not connected' });
  }

  return new Promise((resolve) => {
    const payload: SessionJoinPayload = { sessionId: cleanId, role };
    socket.emit(
      SOCKET_EVENTS.SESSION_JOIN,
      payload,
      (response?: SessionJoinResponse) => {
        resolve(response ?? { ok: false, error: 'Session not found or expired' });
      },
    );
  });
}

export function leaveRelaySession(socket: Socket | null, sessionId: string): Promise<void> {
  const cleanId = sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) return Promise.resolve();

  return new Promise((resolve) => {
    socket.emit(SOCKET_EVENTS.SESSION_LEAVE, { sessionId: cleanId }, () => resolve());
  });
}

export function emitTranscriptSave(
  socket: Socket | null,
  sessionId: string,
  transcript: SavedTranscript,
): void {
  const cleanId = sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) return;
  socket.emit(SOCKET_EVENTS.TRANSCRIPT_SAVE, {
    sessionId: cleanId,
    transcript,
  });
}
