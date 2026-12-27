export type ClientDeviceRole = 'laptop' | 'mobile';

export interface ISessionCreatePayload {
  savedSessionId?: string;
}

export interface ISessionJoinPayload {
  sessionId: string;
  role?: ClientDeviceRole;
}

export interface ISessionLeavePayload {
  sessionId?: string;
}
