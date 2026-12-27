export interface ISavedTranscriptDto {
  id: string;
  title: string;
  text: string;
  createdAt: number;
}

export interface ITranscriptSavePayload {
  sessionId: string;
  transcript: ISavedTranscriptDto;
}

export type ITranscriptSaveBroadcast = ISavedTranscriptDto;
