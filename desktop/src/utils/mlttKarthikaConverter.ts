export type TranscriptOutputEncoding = 'unicode' | 'karthika';

export type MlttKarthikaConverter = (unicodeText: string) => string;

let registeredMlttConverter: MlttKarthikaConverter | null = null;

export function registerMlttKarthikaConverter(
  converter: MlttKarthikaConverter | null,
): void {
  registeredMlttConverter = converter;
}

export function hasMlttKarthikaConverter(): boolean {
  return registeredMlttConverter !== null;
}

export function convertUnicodeToMlttKarthika(
  unicodeText: string,
  customConverter?: MlttKarthikaConverter,
): string {
  if (!unicodeText.trim()) return '';
  const converter = customConverter ?? registeredMlttConverter;
  return converter ? converter(unicodeText) : unicodeText;
}

export function formatTranscriptOutput(
  unicodeText: string,
  encoding: TranscriptOutputEncoding,
  customConverter?: MlttKarthikaConverter,
): string {
  if (encoding === 'karthika') {
    return convertUnicodeToMlttKarthika(unicodeText, customConverter);
  }
  return unicodeText;
}
