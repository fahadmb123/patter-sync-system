import { z } from 'zod';
import type {
  ISessionCreatePayload,
  ISessionJoinPayload,
  ISessionLeavePayload,
} from '../../../application/dtos/pairing/request/pairing-session.dto';
import type { ITranscriptSavePayload } from '../../../application/dtos/relay/request/transcript-save.payload';
import type { ITranscriptUpdatePayload } from '../../../application/dtos/relay/request/transcript-update.payload';
import type { IVoiceStatusPayload } from '../../../application/dtos/relay/request/voice-status.payload';

const sessionIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/);

const clientRoleSchema = z.enum(['laptop', 'mobile']);

const sessionCreateSchema = z.object({
  savedSessionId: z.string().optional(),
});

const sessionJoinSchema = z.object({
  sessionId: sessionIdSchema,
  role: clientRoleSchema.optional(),
});

const sessionLeaveSchema = z.object({
  sessionId: sessionIdSchema.optional(),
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

const savedTranscriptSchema = z.object({
  id: z.string().trim().min(1).max(128),
  title: z.string().trim().min(1).max(160),
  text: z.string().trim().min(1),
  createdAt: z.number().finite().positive(),
});

const transcriptSaveSchema = z.object({
  sessionId: sessionIdSchema,
  transcript: savedTranscriptSchema,
});

export function parseSessionCreatePayload(payload: unknown): ISessionCreatePayload {
  const result = sessionCreateSchema.safeParse(payload ?? {});
  if (!result.success || !result.data.savedSessionId) return {};

  const parsedCode = sessionIdSchema.safeParse(result.data.savedSessionId);
  return parsedCode.success ? { savedSessionId: parsedCode.data } : {};
}

export function parseSessionJoinPayload(payload: unknown): ISessionJoinPayload | null {
  const result = sessionJoinSchema.safeParse(payload);
  return result.success ? result.data : null;
}

export function parseSessionLeavePayload(payload: unknown): ISessionLeavePayload {
  const result = sessionLeaveSchema.safeParse(payload ?? {});
  return result.success ? result.data : {};
}

export function parseVoiceStatusPayload(payload: unknown): IVoiceStatusPayload | null {
  const result = voiceStatusSchema.safeParse(payload);
  return result.success ? result.data : null;
}

export function parseTranscriptUpdatePayload(payload: unknown): ITranscriptUpdatePayload | null {
  const result = transcriptUpdateSchema.safeParse(payload);
  return result.success ? result.data : null;
}

export function parseTranscriptSavePayload(payload: unknown): ITranscriptSavePayload | null {
  const result = transcriptSaveSchema.safeParse(payload);
  return result.success ? result.data : null;
}
