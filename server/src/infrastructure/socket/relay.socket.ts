import { randomInt } from 'node:crypto';
import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { inject, injectable } from 'tsyringe';
import type { ClientDeviceRole } from '../../application/dtos/pairing/request/pairing-session.dto';
import type {
  IDeviceConnectionBroadcast,
  ISessionCreateResponse,
  ISessionJoinResponse,
} from '../../application/dtos/pairing/response/pairing-session.response.dto';
import type { ITranscriptSaveBroadcast } from '../../application/dtos/relay/request/transcript-save.payload';
import type { ITranscriptUpdateBroadcast } from '../../application/dtos/relay/request/transcript-update.payload';
import type { IVoiceStatusBroadcast } from '../../application/dtos/relay/request/voice-status.payload';
import type { ILogger } from '../../application/interfaces/services/logger.interface';
import { createCorsOptions } from '../../config/cors.config';
import {
  parseSessionCreatePayload,
  parseSessionJoinPayload,
  parseSessionLeavePayload,
  parseTranscriptSavePayload,
  parseTranscriptUpdatePayload,
  parseVoiceStatusPayload,
} from '../../presentation/validators/relay/relay.validator';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import {
  SESSION_CODE_CHARSET,
  SESSION_CODE_LENGTH,
  SESSION_IDLE_TTL_MS,
  SOCKET_EVENTS,
  SOCKET_ROLES,
} from '../../shared/constants/socket-events.constants';

interface PairingRoomSession {
  id: string;
  laptopSocketId: string | null;
  mobileSocketIds: Set<string>;
  cleanupTimer: NodeJS.Timeout | null;
}

type SessionCreateAck = (response: ISessionCreateResponse) => void;
type SessionJoinAck = (response: ISessionJoinResponse) => void;

@injectable()
export class RelaySocketGateway {
  private io: SocketIOServer | null = null;
  private readonly sessions = new Map<string, PairingRoomSession>();

  constructor(@inject(DI_TOKENS.Logger) private readonly _logger: ILogger) {}

  public generateCode(): string {
    let code = '';
    do {
      code = Array.from(
        { length: SESSION_CODE_LENGTH },
        () => SESSION_CODE_CHARSET[randomInt(0, SESSION_CODE_CHARSET.length)],
      ).join('');
    } while (this.sessions.has(code));
    return code;
  }

  public attach(httpServer: HttpServer): SocketIOServer {
    if (this.io) return this.io;

    this.io = new SocketIOServer(httpServer, { cors: createCorsOptions() });
    this.io.on(SOCKET_EVENTS.CONNECTION, (socket) => this.handleConnection(socket));
    return this.io;
  }

  public async close(): Promise<void> {
    for (const session of this.sessions.values()) {
      this.clearCleanupTimer(session);
    }
    this.sessions.clear();

    if (!this.io) return;

    await new Promise<void>((resolve) => {
      this.io?.close(() => resolve());
    });
    this.io = null;
  }

  private clearCleanupTimer(session: PairingRoomSession): void {
    if (session.cleanupTimer) {
      clearTimeout(session.cleanupTimer);
      session.cleanupTimer = null;
    }
  }

  private scheduleCleanup(session: PairingRoomSession): void {
    this.clearCleanupTimer(session);
    session.cleanupTimer = setTimeout(() => {
      if (!session.laptopSocketId && session.mobileSocketIds.size === 0) {
        this.sessions.delete(session.id);
      }
    }, SESSION_IDLE_TTL_MS);
  }

  private isSocketAlive(socketId: string | null): boolean {
    if (!socketId || !this.io) return false;
    return this.io.sockets.sockets.has(socketId);
  }

  private pruneMobileSockets(session: PairingRoomSession): number {
    for (const id of session.mobileSocketIds) {
      if (!this.isSocketAlive(id)) {
        session.mobileSocketIds.delete(id);
      }
    }
    return session.mobileSocketIds.size;
  }

  private leaveCurrentSession(socket: Socket, invalidateIfLaptop: boolean): void {
    const sessionId = socket.data.sessionId as string | undefined;
    const role = (socket.data.role as ClientDeviceRole | undefined) ?? SOCKET_ROLES.MOBILE;
    if (!sessionId) return;

    socket.data.sessionId = undefined;
    void socket.leave(sessionId);

    const session = this.sessions.get(sessionId);
    if (session) {
      if (role === SOCKET_ROLES.LAPTOP && session.laptopSocketId === socket.id) {
        session.laptopSocketId = null;
      } else {
        session.mobileSocketIds.delete(socket.id);
      }

      if (role === SOCKET_ROLES.MOBILE) {
        const voiceOff: IVoiceStatusBroadcast = { active: false };
        socket.to(sessionId).emit(SOCKET_EVENTS.VOICE_STATUS, voiceOff);
      }

      const disconnected: IDeviceConnectionBroadcast = { role };
      socket.to(sessionId).emit(SOCKET_EVENTS.DEVICE_DISCONNECTED, disconnected);

      if (invalidateIfLaptop && role === SOCKET_ROLES.LAPTOP) {
        this.clearCleanupTimer(session);
        this.sessions.delete(sessionId);
      } else if (!this.isSocketAlive(session.laptopSocketId) && this.pruneMobileSockets(session) === 0) {
        this.scheduleCleanup(session);
      }
    }
  }

  private handleConnection(socket: Socket): void {
    socket.on(SOCKET_EVENTS.SESSION_CREATE, (rawPayload: unknown, callback?: SessionCreateAck) => {
      const { savedSessionId } = parseSessionCreatePayload(rawPayload);
      const reply = typeof callback === 'function' ? callback : () => {};

      const existing = savedSessionId ? this.sessions.get(savedSessionId) : undefined;
      const laptopActiveElsewhere =
        existing?.laptopSocketId &&
        existing.laptopSocketId !== socket.id &&
        this.isSocketAlive(existing.laptopSocketId);

      const sessionId =
        savedSessionId && !laptopActiveElsewhere ? savedSessionId : this.generateCode();

      if (socket.data.sessionId && socket.data.sessionId !== sessionId) {
        this.leaveCurrentSession(socket, true);
      }

      let session = this.sessions.get(sessionId);
      if (!session) {
        session = {
          id: sessionId,
          laptopSocketId: socket.id,
          mobileSocketIds: new Set<string>(),
          cleanupTimer: null,
        };
        this.sessions.set(sessionId, session);
      } else {
        this.clearCleanupTimer(session);
        session.laptopSocketId = socket.id;
      }

      void socket.join(sessionId);
      socket.data.sessionId = sessionId;
      socket.data.role = SOCKET_ROLES.LAPTOP;
      this._logger.debug('Pairing session created', { socketId: socket.id, sessionId });

      reply({ sessionId });

      if (this.pruneMobileSockets(session) > 0) {
        const laptopConnected: IDeviceConnectionBroadcast = { role: SOCKET_ROLES.LAPTOP };
        const mobileConnected: IDeviceConnectionBroadcast = { role: SOCKET_ROLES.MOBILE };
        socket.to(sessionId).emit(SOCKET_EVENTS.DEVICE_CONNECTED, laptopConnected);
        socket.emit(SOCKET_EVENTS.DEVICE_CONNECTED, mobileConnected);
      }
    });

    socket.on(SOCKET_EVENTS.SESSION_JOIN, (rawPayload: unknown, callback?: SessionJoinAck) => {
      const reply = typeof callback === 'function' ? callback : () => {};
      const payload = parseSessionJoinPayload(rawPayload);
      if (!payload) {
        reply({ ok: false, error: 'Session not found or expired' });
        return;
      }

      const session = this.sessions.get(payload.sessionId);
      if (!session) {
        reply({ ok: false, error: 'Session not found or expired' });
        return;
      }

      const role: ClientDeviceRole = payload.role ?? SOCKET_ROLES.MOBILE;
      if (socket.data.sessionId && socket.data.sessionId !== payload.sessionId) {
        this.leaveCurrentSession(socket, socket.data.role === SOCKET_ROLES.LAPTOP);
      }

      this.clearCleanupTimer(session);
      void socket.join(payload.sessionId);
      socket.data.sessionId = payload.sessionId;
      socket.data.role = role;

      if (role === SOCKET_ROLES.LAPTOP) {
        session.laptopSocketId = socket.id;
      } else {
        session.mobileSocketIds.add(socket.id);
      }

      this._logger.debug('Device joined pairing session', {
        socketId: socket.id,
        sessionId: payload.sessionId,
        role,
      });

      const joinedBroadcast: IDeviceConnectionBroadcast = { role };
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.DEVICE_CONNECTED, joinedBroadcast);

      if (role === SOCKET_ROLES.MOBILE && this.isSocketAlive(session.laptopSocketId)) {
        const laptopPresent: IDeviceConnectionBroadcast = { role: SOCKET_ROLES.LAPTOP };
        socket.emit(SOCKET_EVENTS.DEVICE_CONNECTED, laptopPresent);
      } else if (role === SOCKET_ROLES.LAPTOP && this.pruneMobileSockets(session) > 0) {
        const mobilePresent: IDeviceConnectionBroadcast = { role: SOCKET_ROLES.MOBILE };
        socket.emit(SOCKET_EVENTS.DEVICE_CONNECTED, mobilePresent);
      }

      reply({ ok: true, sessionId: payload.sessionId });
    });

    socket.on(SOCKET_EVENTS.SESSION_LEAVE, (rawPayload: unknown, callback?: () => void) => {
      const parsed = parseSessionLeavePayload(rawPayload);
      if (!parsed.sessionId || parsed.sessionId === socket.data.sessionId) {
        this.leaveCurrentSession(socket, socket.data.role === SOCKET_ROLES.LAPTOP);
      }
      if (typeof callback === 'function') callback();
    });

    socket.on(SOCKET_EVENTS.VOICE_STATUS, (rawPayload: unknown) => {
      const payload = parseVoiceStatusPayload(rawPayload);
      if (!payload || !this.sessions.has(payload.sessionId)) return;
      if (socket.data.sessionId !== payload.sessionId) return;

      const broadcast: IVoiceStatusBroadcast = { active: payload.active };
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.VOICE_STATUS, broadcast);
    });

    socket.on(SOCKET_EVENTS.TRANSCRIPT_UPDATE, (rawPayload: unknown) => {
      const payload = parseTranscriptUpdatePayload(rawPayload);
      if (!payload || !this.sessions.has(payload.sessionId)) return;
      if (socket.data.sessionId !== payload.sessionId) return;

      this._logger.debug('Relaying transcript update', {
        sessionId: payload.sessionId,
        isFinal: payload.isFinal,
        length: payload.text.length,
      });
      const broadcast: ITranscriptUpdateBroadcast = { text: payload.text, isFinal: payload.isFinal };
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.TRANSCRIPT_UPDATE, broadcast);
    });

    socket.on(SOCKET_EVENTS.TRANSCRIPT_SAVE, (rawPayload: unknown) => {
      const payload = parseTranscriptSavePayload(rawPayload);
      if (!payload || !this.sessions.has(payload.sessionId)) return;
      if (socket.data.sessionId !== payload.sessionId) return;

      const broadcast: ITranscriptSaveBroadcast = payload.transcript;
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.TRANSCRIPT_SAVE, broadcast);
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      this.leaveCurrentSession(socket, false);
    });
  }
}
