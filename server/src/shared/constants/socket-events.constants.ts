export const SOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  SESSION_CREATE: 'session:create',
  SESSION_JOIN: 'session:join',
  SESSION_LEAVE: 'session:leave',
  DEVICE_CONNECTED: 'device:connected',
  DEVICE_DISCONNECTED: 'device:disconnected',
  VOICE_STATUS: 'voice:status',
  TRANSCRIPT_UPDATE: 'transcript:update',
  TRANSCRIPT_SAVE: 'transcript:save',
} as const;

export const SOCKET_ROLES = {
  LAPTOP: 'laptop',
  MOBILE: 'mobile',
} as const;

export const SESSION_CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const SESSION_CODE_LENGTH = 6;
export const SESSION_IDLE_TTL_MS = 15 * 60 * 1000;

export const REQUIRED_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://192.168.0.102:5173',
  'http://localhost',
  'capacitor://localhost',
] as const;
