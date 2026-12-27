export interface ITranscriptUpdatePayload {
  sessionId: string;
  text: string;
  isFinal: boolean;
}

export interface ITranscriptUpdateBroadcast {
  text: string;
  isFinal: boolean;
}
