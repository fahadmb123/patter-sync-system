import { Capacitor } from '@capacitor/core';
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

export interface SessionJoinPayload {
  sessionId: string;
  role: ClientDeviceRole;
}

export type SessionJoinResponse =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

export interface DeviceConnectionBroadcast {
  role: ClientDeviceRole;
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
    import.meta.env.VITE_API_URL?.trim() ||
    import.meta.env.VITE_API_BASE_URL?.trim() ||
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

export function joinRelaySession(
  socket: Socket | null,
  sessionId: string,
  role: ClientDeviceRole = 'mobile',
): Promise<SessionJoinResponse> {
  const cleanId = sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) {
    return Promise.resolve({
      ok: false,
      error:
        "Can't reach PatterSync. Make sure the desktop app is open and both devices are on the same Wi-Fi.",
    });
  }

  return new Promise((resolve) => {
    const payload: SessionJoinPayload = { sessionId: cleanId, role };
    socket.emit(
      SOCKET_EVENTS.SESSION_JOIN,
      payload,
      (response?: SessionJoinResponse) => {
        resolve(
          response ?? {
            ok: false,
            error:
              "Can't reach PatterSync. Make sure the desktop app is open and check the pairing code.",
          },
        );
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

export function emitVoiceStatus(socket: Socket | null, payload: VoiceStatusPayload): void {
  const cleanId = payload.sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) return;
  socket.emit(SOCKET_EVENTS.VOICE_STATUS, { sessionId: cleanId, active: payload.active });
}

export function emitTranscriptUpdate(socket: Socket | null, payload: TranscriptUpdatePayload): void {
  const cleanId = payload.sessionId.trim().toUpperCase();
  if (!socket || !socket.connected || !cleanId) return;
  socket.emit(SOCKET_EVENTS.TRANSCRIPT_UPDATE, {
    sessionId: cleanId,
    text: payload.text,
    isFinal: payload.isFinal,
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
