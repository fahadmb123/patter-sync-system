export const SOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  SESSION_JOIN: 'session:join',
  VOICE_STATUS: 'voice:status',
  TRANSCRIPT_UPDATE: 'transcript:update',
} as const;

export const REQUIRED_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://192.168.0.102:5173',
  'http://localhost',
  'capacitor://localhost',
] as const;
