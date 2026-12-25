import {
  INITIAL_MOBILE_HISTORY,
  MOCK_LIVE_STREAM,
  type MobileTranscript,
  type SyncMode,
} from './mockData';

const STORAGE_KEYS = {
  paired: 'pattersync.mobile.paired',
  pairingCode: 'pattersync.mobile.pairingCode',
  syncMode: 'pattersync.mobile.syncMode',
  autoSend: 'pattersync.mobile.autoSend',
  history: 'pattersync.mobile.history',
} as const;

export interface PairingState {
  connected: boolean;
  desktopName: string;
  pairingCode: string;
}

export interface StreamCallbacks {
  onLevel: (levels: number[]) => void;
  onTranscript: (entry: MobileTranscript) => void;
}

export function getPairingState(): PairingState {
  try {
    const connected = localStorage.getItem(STORAGE_KEYS.paired) !== 'false';
    const pairingCode = localStorage.getItem(STORAGE_KEYS.pairingCode) ?? '482915';
    return {
      connected,
      desktopName: 'Windows Desktop',
      pairingCode,
    };
  } catch {
    return {
      connected: true,
      desktopName: 'Windows Desktop',
      pairingCode: '482915',
    };
  }
}

export async function connectRelay(code: string): Promise<PairingState> {
  const cleanCode = code.replace(/\D/g, '').slice(0, 6) || '482915';
  try {
    localStorage.setItem(STORAGE_KEYS.paired, 'true');
    localStorage.setItem(STORAGE_KEYS.pairingCode, cleanCode);
  } catch {
    // Ignore storage errors
  }
  return {
    connected: true,
    desktopName: 'Windows Desktop',
    pairingCode: cleanCode,
  };
}

export async function disconnectRelay(): Promise<PairingState> {
  const current = getPairingState();
  try {
    localStorage.setItem(STORAGE_KEYS.paired, 'false');
  } catch {
    // Ignore storage errors
  }
  return {
    ...current,
    connected: false,
  };
}

/**
 * Starts mock mic capture & live Malayalam transcript simulation.
 * Replace internals with WebRTC / WebSocket PCM audio streaming later.
 */
export function startMicCapture(callbacks: StreamCallbacks): () => void {
  let step = 0;

  const levelTimer = window.setInterval(() => {
    const levels = Array.from({ length: 12 }, (_, idx) => {
      const wave = Math.sin(Date.now() / 140 + idx * 0.65);
      return Math.max(0.18, Math.min(1, 0.48 + wave * 0.34 + Math.random() * 0.18));
    });
    callbacks.onLevel(levels);
  }, 110);

  const phraseTimer = window.setInterval(() => {
    step = (step + 1) % MOCK_LIVE_STREAM.length;
    callbacks.onTranscript(MOCK_LIVE_STREAM[step]);
  }, 3200);

  return () => {
    window.clearInterval(levelTimer);
    window.clearInterval(phraseTimer);
    callbacks.onLevel(Array(12).fill(0.15));
  };
}

export async function sendTranscriptToDesktop(entry: MobileTranscript): Promise<boolean> {
  const history = getMobileHistory();
  const deduped = [entry, ...history.filter((item) => item.unicode !== entry.unicode)].slice(
    0,
    20,
  );
  saveMobileHistory(deduped);
  return true;
}

export function getSyncMode(): SyncMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.syncMode);
    return raw === 'karthika' ? 'karthika' : 'unicode';
  } catch {
    return 'unicode';
  }
}

export function setSyncMode(mode: SyncMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.syncMode, mode);
  } catch {
    // Ignore storage errors
  }
}

export function getAutoSend(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.autoSend);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setAutoSend(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.autoSend, String(enabled));
  } catch {
    // Ignore storage errors
  }
}

export function getMobileHistory(): MobileTranscript[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return INITIAL_MOBILE_HISTORY;
    const parsed = JSON.parse(raw) as MobileTranscript[];
    return Array.isArray(parsed) ? parsed : INITIAL_MOBILE_HISTORY;
  } catch {
    return INITIAL_MOBILE_HISTORY;
  }
}

export function saveMobileHistory(items: MobileTranscript[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function deleteMobileHistoryItem(id: string): MobileTranscript[] {
  const next = getMobileHistory().filter((item) => item.id !== id);
  saveMobileHistory(next);
  return next;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Ignore clipboard API failure
  }
  return false;
}
