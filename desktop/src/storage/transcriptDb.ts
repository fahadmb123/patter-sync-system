import Dexie, { type Table } from 'dexie';
import {
  hasStorageFolderBridge,
  requestPersistentStorage,
  writeTranscriptBackupFile,
} from '../lib/bridge';
import { convertUnicodeToMlttKarthika } from '../utils/mlttKarthikaConverter';

export interface SavedTranscript {
  id: string;
  title: string;
  text: string;
  createdAt: number;
}

const LEGACY_HISTORY_STORAGE_KEY = 'pattersync.history';
const LEGACY_MOCK_IDS = new Set(['hist-1', 'hist-2', 'hist-3', 'hist-4']);
const MAX_TITLE_WORDS = 5;
const MAX_TITLE_CHARS = 48;

class PatterSyncDesktopDatabase extends Dexie {
  public transcripts!: Table<SavedTranscript, string>;

  public constructor() {
    super('pattersync-desktop');
    this.version(1).stores({
      transcripts: 'id, createdAt',
    });
  }
}

export const desktopTranscriptDb = new PatterSyncDesktopDatabase();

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
      const raw = localStorage.getItem(LEGACY_HISTORY_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as Array<{
        id?: unknown;
        unicode?: unknown;
      }>;
      if (Array.isArray(parsed)) {
        const existingCount = await desktopTranscriptDb.transcripts.count();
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
            await desktopTranscriptDb.transcripts.bulkPut(records);
          }
        }
      }

      localStorage.removeItem(LEGACY_HISTORY_STORAGE_KEY);
    } catch {
      return;
    }
  })();

  return legacyMigrationPromise;
}

export async function listSavedTranscripts(): Promise<SavedTranscript[]> {
  ensurePersistentStorage();
  await migrateLegacyLocalStorageHistory();
  return desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export interface SaveTranscriptOptions {
  overwrite?: boolean;
  mergeMatchingText?: boolean;
}

async function writeEntryBackup(entry: SavedTranscript, overwrite: boolean): Promise<void> {
  const karthika = convertUnicodeToMlttKarthika(entry.text);
  await writeTranscriptBackupFile({
    id: entry.id,
    title: entry.title,
    text: entry.text,
    createdAt: entry.createdAt,
    ...(karthika && karthika !== entry.text ? { karthika } : {}),
    overwrite,
  });
}

export async function syncTranscriptFolderBackups(
  entries?: SavedTranscript[],
): Promise<void> {
  if (!hasStorageFolderBridge()) return;
  const items =
    entries ?? (await desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray());
  for (const item of items) {
    await writeEntryBackup(item, false);
  }
}

export async function saveTranscriptRecord(
  entry: SavedTranscript,
  options: SaveTranscriptOptions = {},
): Promise<SavedTranscript[]> {
  ensurePersistentStorage();
  await migrateLegacyLocalStorageHistory();
  const normalizedIncomingText = entry.text.trim();
  const overwrite = options.overwrite !== false;
  const existingById = await desktopTranscriptDb.transcripts.get(entry.id);

  if (existingById) {
    const normalizedEntry: SavedTranscript = {
      ...entry,
      title: entry.title.trim() || buildTranscriptTitle(normalizedIncomingText, entry.createdAt),
      text: normalizedIncomingText,
    };
    await desktopTranscriptDb.transcripts.put(normalizedEntry);
    await writeEntryBackup(normalizedEntry, overwrite || existingById.title !== normalizedEntry.title);
    return desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
  }

  if (options.mergeMatchingText) {
    const existingEntries = await desktopTranscriptDb.transcripts.toArray();
    const matched = existingEntries.find(
      (item) => item.text.trim() === normalizedIncomingText,
    );
    if (matched) {
      const incomingTitle = entry.title.trim();
      const autoTitle = buildTranscriptTitle(normalizedIncomingText, matched.createdAt);
      const shouldUpdateTitle =
        Boolean(incomingTitle) &&
        incomingTitle !== matched.title &&
        incomingTitle !== autoTitle;
      if (shouldUpdateTitle) {
        const updated: SavedTranscript = { ...matched, title: incomingTitle };
        await desktopTranscriptDb.transcripts.put(updated);
        await writeEntryBackup(updated, true);
      } else {
        await writeEntryBackup(matched, false);
      }
      return desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
    }
  }

  await desktopTranscriptDb.transcripts.put(entry);
  await writeEntryBackup(entry, overwrite);
  return desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export async function renameTranscriptRecord(
  id: string,
  nextTitle: string,
): Promise<{ entries: SavedTranscript[]; updated: SavedTranscript | null }> {
  ensurePersistentStorage();
  const existing = await desktopTranscriptDb.transcripts.get(id);
  if (!existing) {
    return {
      entries: await desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray(),
      updated: null,
    };
  }

  const normalizedTitle = nextTitle.trim() || buildTranscriptTitle(existing.text, existing.createdAt);
  const updated: SavedTranscript = { ...existing, title: normalizedTitle };
  await desktopTranscriptDb.transcripts.put(updated);
  await writeEntryBackup(updated, true);
  return {
    entries: await desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray(),
    updated,
  };
}

export async function deleteTranscriptRecord(id: string): Promise<SavedTranscript[]> {
  await desktopTranscriptDb.transcripts.delete(id);
  return desktopTranscriptDb.transcripts.orderBy('createdAt').reverse().toArray();
}

export async function clearTranscriptRecords(): Promise<SavedTranscript[]> {
  await desktopTranscriptDb.transcripts.clear();
  return [];
}
