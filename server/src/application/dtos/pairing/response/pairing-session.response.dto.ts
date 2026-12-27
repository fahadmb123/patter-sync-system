import type { ClientDeviceRole } from '../request/pairing-session.dto';

export interface ISessionCreateResponse {
  sessionId: string;
}

export type ISessionJoinResponse =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

export interface IDeviceConnectionBroadcast {
  role: ClientDeviceRole;
}
