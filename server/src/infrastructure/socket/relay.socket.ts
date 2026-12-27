import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { inject, injectable } from 'tsyringe';
import type { ITranscriptUpdateBroadcast } from '../../application/dtos/relay/request/transcript-update.payload';
import type { IVoiceStatusBroadcast } from '../../application/dtos/relay/request/voice-status.payload';
import type { ILogger } from '../../application/interfaces/services/logger.interface';
import { createCorsOptions } from '../../config/cors.config';
import {
  parseSessionJoinPayload,
  parseTranscriptUpdatePayload,
  parseVoiceStatusPayload,
} from '../../presentation/validators/relay/relay.validator';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { SOCKET_EVENTS } from '../../shared/constants/socket-events.constants';

@injectable()
export class RelaySocketGateway {
  private io: SocketIOServer | null = null;

  constructor(@inject(DI_TOKENS.Logger) private readonly logger: ILogger) {}

  public attach(httpServer: HttpServer): SocketIOServer {
    if (this.io) return this.io;

    this.io = new SocketIOServer(httpServer, { cors: createCorsOptions() });
    this.io.on(SOCKET_EVENTS.CONNECTION, (socket) => this.handleConnection(socket));
    return this.io;
  }

  public async close(): Promise<void> {
    if (!this.io) return;

    await new Promise<void>((resolve) => {
      this.io?.close(() => resolve());
    });
    this.io = null;
  }

  private handleConnection(socket: Socket): void {
    const activeVoiceSessions = new Set<string>();

    socket.on(SOCKET_EVENTS.SESSION_JOIN, (rawPayload: unknown) => {
      const payload = parseSessionJoinPayload(rawPayload);
      if (!payload) return;

      void socket.join(payload.sessionId);
      this.logger.debug('Relay socket joined session', { socketId: socket.id, sessionId: payload.sessionId });
    });

    socket.on(SOCKET_EVENTS.VOICE_STATUS, (rawPayload: unknown) => {
      const payload = parseVoiceStatusPayload(rawPayload);
      if (!payload) return;

      if (!socket.rooms.has(payload.sessionId)) void socket.join(payload.sessionId);
      if (payload.active) {
        activeVoiceSessions.add(payload.sessionId);
      } else {
        activeVoiceSessions.delete(payload.sessionId);
      }

      const broadcast: IVoiceStatusBroadcast = { active: payload.active };
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.VOICE_STATUS, broadcast);
    });

    socket.on(SOCKET_EVENTS.TRANSCRIPT_UPDATE, (rawPayload: unknown) => {
      const payload = parseTranscriptUpdatePayload(rawPayload);
      if (!payload) return;

      if (!socket.rooms.has(payload.sessionId)) void socket.join(payload.sessionId);

      const broadcast: ITranscriptUpdateBroadcast = { text: payload.text, isFinal: payload.isFinal };
      socket.to(payload.sessionId).emit(SOCKET_EVENTS.TRANSCRIPT_UPDATE, broadcast);
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      for (const sessionId of activeVoiceSessions) {
        const broadcast: IVoiceStatusBroadcast = { active: false };
        socket.to(sessionId).emit(SOCKET_EVENTS.VOICE_STATUS, broadcast);
      }
      activeVoiceSessions.clear();
    });
  }
}
