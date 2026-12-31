import Dexie, { type Table } from 'dexie';
import { requestPersistentStorage } from '../lib/bridge';

export interface SavedTranscript {
  id: string;
  title: string;
  text: string;
  createdAt: number;
}

const LEGACY_MOBILE_HISTORY_KEY = 'pattersync.mobile.history';
const LEGACY_MOCK_IDS = new Set(['m-1', 'm-2', 'm-3']);
const MAX_TITLE_WORDS = 5;
const MAX_TITLE_CHARS = 48;

class PatterSyncMobileDatabase extends Dexie {
  public transcripts!: Table<SavedTranscript, string>;

  public constructor() {
    super('pattersync-mobile');
    this.version(1).stores({
      transcripts: 'id, createdAt',
    });
  }
}

export const mobileTranscriptDb = new PatterSyncMobileDatabase();

export function formatTranscriptTimestamp(createdAt: number): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '';

  const timeText = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfTarget) / 86400000);

  if (dayDiff === 0) return timeText;
  if (dayDiff === 1) return `Yesterday, ${timeText}`;

  const dateText = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dateText}, ${timeText}`;
}

export function buildTranscriptTitle(text: string, createdAt = Date.now()): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return formatTranscriptTimestamp(createdAt) || 'Saved Transcript';
  }

  const head = words.slice(0, MAX_TITLE_WORDS).join(' ');
  const clipped =
    head.length > MAX_TITLE_CHARS ? `${head.slice(0, MAX_TITLE_CHARS).trimEnd()}...` : head;

  if (words.length > MAX_TITLE_WORDS && !clipped.endsWith('...')) {
    return `${clipped}...`;
  }
  return clipped;
}

export function createSavedTranscript(
  text: string,
  createdAt = Date.now(),
  customTitle?: string,
): SavedTranscript {
  const normalizedText = text.trim();
  const normalizedTitle = customTitle?.trim() || buildTranscriptTitle(normalizedText, createdAt);
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `tr-${createdAt}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    title: normalizedTitle,
    text: normalizedText,
    createdAt,
  };
}

export function parseSavedTranscriptPayload(raw: unknown): SavedTranscript | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
  const text = typeof candidate.text === 'string' ? candidate.text.trim() : '';
  const createdAt =
    typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
      ? candidate.createdAt
      : 0;
  if (!id || !text || createdAt <= 0) return null;

  const rawTitle = typeof candidate.title === 'string' ? candidate.title.trim() : '';
  return {
    id,
    title: rawTitle || buildTranscriptTitle(text, createdAt),
    text,
    createdAt,
  };
}

let legacyMigrationPromise: Promise<void> | null = null;
let persistenceRequested = false;

function ensurePersistentStorage(): void {
  if (persistenceRequested) return;
  persistenceRequested = true;
  void requestPersistentStorage();
}

async function migrateLegacyLocalStorageHistory(): Promise<void> {
  if (legacyMigrationPromise) return legacyMigrationPromise;

  legacyMigrationPromise = (async () => {
    try {
      const raw = localStorage.getItem(LEGACY_MOBILE_HISTORY_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as Array<{
        id?: unknown;
        unicode?: unknown;
      }>;
      if (Array.isArray(parsed)) {
        const existingCount = await mobileTranscriptDb.transcripts.count();
        if (existingCount === 0) {
          const baseTime = Date.now();
          const records: SavedTranscript[] = [];

          parsed.forEach((item, index) => {
            const id = typeof item.id === 'string' ? item.id.trim() : '';
            const text = typeof item.unicode === 'string' ? item.unicode.trim() : '';
            if (!id || !text || LEGACY_MOCK_IDS.has(id)) return;
            const createdAt = baseTime - index * 1000;
            records.push({
              id,
              title: buildTranscriptTitle(text, createdAt),
              text,
              createdAt,
            });
          });

          if (records.length > 0) {
            await mobileTranscriptDb.transcripts.bulkPut(records);
          }
        }
      }

      localStorage.removeItem(LEGACY_MOBILE_HISTORY_KEY);
    } catch {
      return;
    }
  })();

  return legacyMigrationPromise;
}

export async function listSavedTranscripts(): Promise<SavedTranscript[]> {
  ensurePersistentStorage();
  await migrateLegacyLocalStorageHistory();
  return mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export async function saveTranscriptRecord(
  entry: SavedTranscript,
): Promise<SavedTranscript[]> {
  ensurePersistentStorage();
  await migrateLegacyLocalStorageHistory();
  const normalizedText = entry.text.trim();
  const normalizedTitle = entry.title.trim() || buildTranscriptTitle(normalizedText, entry.createdAt);
  const existingById = await mobileTranscriptDb.transcripts.get(entry.id);

  if (existingById) {
    await mobileTranscriptDb.transcripts.put({
      ...entry,
      title: normalizedTitle,
      text: normalizedText,
    });
    return mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
  }

  const allEntries = await mobileTranscriptDb.transcripts.toArray();
  const matchedByText = allEntries.find((item) => item.text.trim() === normalizedText);
  if (matchedByText) {
    const autoTitle = buildTranscriptTitle(normalizedText, matchedByText.createdAt);
    const shouldAdoptIncomingTitle =
      normalizedTitle !== matchedByText.title && normalizedTitle !== autoTitle;
    if (shouldAdoptIncomingTitle) {
      await mobileTranscriptDb.transcripts.put({
        ...matchedByText,
        title: normalizedTitle,
      });
    }
    return mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
  }

  await mobileTranscriptDb.transcripts.put({
    ...entry,
    title: normalizedTitle,
    text: normalizedText,
  });
  return mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export async function renameTranscriptRecord(
  id: string,
  nextTitle: string,
): Promise<{ entries: SavedTranscript[]; updated: SavedTranscript | null }> {
  ensurePersistentStorage();
  const existing = await mobileTranscriptDb.transcripts.get(id);
  if (!existing) {
    return {
      entries: await mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray(),
      updated: null,
    };
  }

  const normalizedTitle = nextTitle.trim() || buildTranscriptTitle(existing.text, existing.createdAt);
  const updated: SavedTranscript = { ...existing, title: normalizedTitle };
  await mobileTranscriptDb.transcripts.put(updated);
  return {
    entries: await mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray(),
    updated,
  };
}

export async function deleteTranscriptRecord(id: string): Promise<SavedTranscript[]> {
  await mobileTranscriptDb.transcripts.delete(id);
  return mobileTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export async function clearTranscriptRecords(): Promise<SavedTranscript[]> {
  await mobileTranscriptDb.transcripts.clear();
  return [];
}
