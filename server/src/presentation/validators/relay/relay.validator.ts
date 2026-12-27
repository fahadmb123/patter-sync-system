import { z } from 'zod';
import type { ISessionJoinPayload } from '../../../application/dtos/relay/request/session-join.payload';
import type { ITranscriptUpdatePayload } from '../../../application/dtos/relay/request/transcript-update.payload';
import type { IVoiceStatusPayload } from '../../../application/dtos/relay/request/voice-status.payload';

const sessionIdSchema = z.string().trim().min(1).max(128);

const sessionJoinSchema = z.object({
  sessionId: sessionIdSchema,
});

const voiceStatusSchema = z.object({
  sessionId: sessionIdSchema,
  active: z.boolean(),
});

const transcriptUpdateSchema = z.object({
  sessionId: sessionIdSchema,
  text: z.string(),
  isFinal: z.boolean(),
});

export function parseSessionJoinPayload(payload: unknown): ISessionJoinPayload | null {
  const result = sessionJoinSchema.safeParse(payload);
  return result.success ? result.data : null;
}

export function parseVoiceStatusPayload(payload: unknown): IVoiceStatusPayload | null {
  const result = voiceStatusSchema.safeParse(payload);
  return result.success ? result.data : null;
}

export function parseTranscriptUpdatePayload(payload: unknown): ITranscriptUpdatePayload | null {
  const result = transcriptUpdateSchema.safeParse(payload);
  return result.success ? result.data : null;
}
