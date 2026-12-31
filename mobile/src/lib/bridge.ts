import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { BarcodeFormat, BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';

interface ExternalBrowserPlugin {
  open(options: { url: string }): Promise<void>;
}

const ExternalBrowser = registerPlugin<ExternalBrowserPlugin>('ExternalBrowser');
import { createSavedTranscript, saveTranscriptRecord } from '../storage/transcriptDb';
import { formatTranscriptOutput } from '../utils/mlttKarthikaConverter';
import {
  MOCK_LIVE_STREAM,
  type MobileTranscript,
  type SyncMode,
} from './mockData';

const STORAGE_KEYS = {
  pairingSession: 'pattersync_session',
  syncMode: 'pattersync.mobile.syncMode',
  autoSend: 'pattersync.mobile.autoSend',
  liveDraft: 'pattersync.mobile.liveDraft',
  refreshToken: 'pattersync.mobile.refreshToken',
} as const;

const DEFAULT_DESKTOP_NAME = 'Windows Desktop';
const DEFAULT_WEB_APP_URL = Capacitor.isNativePlatform()
  ? 'http://10.0.2.2:5175'
  : 'http://localhost:5175';

export const LEVEL_BAR_COUNT = 14;
export const IDLE_AUDIO_LEVELS: readonly number[] = Array(LEVEL_BAR_COUNT).fill(0.22);

export interface PairingState {
  connected: boolean;
  desktopName: string;
  pairingCode: string;
}

export interface StorageEstimateInfo {
  usageBytes: number;
  quotaBytes: number;
  persisted: boolean;
  supported: boolean;
}

export interface StreamCallbacks {
  onLevel: (levels: number[]) => void;
  onTranscript: (entry: MobileTranscript) => void;
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

export function normalizePairingCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function extractPairingCode(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const pairPathMatch = /^pattersync:\/\/pair\/([A-Za-z0-9]{6})(?:[/?#].*)?$/i.exec(trimmed);
  if (pairPathMatch?.[1]) {
    return pairPathMatch[1].toUpperCase();
  }

  const normalized = normalizePairingCode(trimmed);
  return /^[A-Z0-9]{6}$/.test(normalized) ? normalized : null;
}

export function getSavedMobileSessionId(): string | null {
  const raw = readStorage(STORAGE_KEYS.pairingSession);
  if (!raw) return null;
  const code = extractPairingCode(raw);
  return code;
}

export function saveMobileSessionId(sessionId: string): void {
  const code = extractPairingCode(sessionId);
  if (!code) return;
  writeStorage(STORAGE_KEYS.pairingSession, code);
}

export function clearMobileSessionId(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.pairingSession);
  } catch {
    writeStorage(STORAGE_KEYS.pairingSession, '');
  }
}

export function getTranscriptText(entry: MobileTranscript, syncMode: SyncMode): string {
  if (syncMode === 'karthika') {
    return formatTranscriptOutput(entry.unicode, 'karthika') || entry.karthika;
  }
  return entry.unicode;
}

export function getPairingState(): PairingState {
  const saved = getSavedMobileSessionId();
  return {
    connected: Boolean(saved),
    desktopName: DEFAULT_DESKTOP_NAME,
    pairingCode: saved ?? '',
  };
}

export async function connectRelay(code: string): Promise<PairingState> {
  const cleanCode = extractPairingCode(code);
  if (cleanCode) {
    saveMobileSessionId(cleanCode);
  }

  return {
    connected: Boolean(cleanCode),
    desktopName: DEFAULT_DESKTOP_NAME,
    pairingCode: cleanCode ?? '',
  };
}

export async function disconnectRelay(): Promise<PairingState> {
  clearMobileSessionId();

  return {
    connected: false,
    desktopName: DEFAULT_DESKTOP_NAME,
    pairingCode: '',
  };
}

export async function scanPairingQrCode(): Promise<string> {
  if (!Capacitor.isNativePlatform()) {
    throw new Error(
      'Camera QR scanning is available in the Android app. Enter or paste the 6-character code below.',
    );
  }

  const availability = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable().catch(
    () => ({ available: false }),
  );
  if (!availability.available) {
    await BarcodeScanner.installGoogleBarcodeScannerModule();
    throw new Error(
      'Installing Google QR scanner module. Tap Scan QR Code again in a few seconds or enter the code manually.',
    );
  }

  const result = await BarcodeScanner.scan({
    formats: [BarcodeFormat.QrCode],
  });
  const rawValue = result.barcodes?.[0]?.rawValue?.trim() ?? '';
  if (!rawValue) {
    throw new Error('Scan cancelled or no QR code detected.');
  }

  const code = extractPairingCode(rawValue);
  if (!code) {
    throw new Error('Unrecognized QR code. Scan the QR displayed on PatterSync Desktop.');
  }

  return code;
}

export function startMicCapture(callbacks: StreamCallbacks): () => void {
  let step = 0;

  const levelTimer = window.setInterval(() => {
    const now = Date.now();
    const levels = Array.from({ length: LEVEL_BAR_COUNT }, (_, idx) => {
      const wave = Math.sin(now / 140 + idx * 0.65);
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
    callbacks.onLevel([...IDLE_AUDIO_LEVELS]);
  };
}

export async function sendTranscriptToDesktop(entry: MobileTranscript): Promise<boolean> {
  if (!entry.unicode.trim()) return false;
  await saveTranscriptRecord(createSavedTranscript(entry.unicode));
  return true;
}

export interface MobileLiveDraft {
  id?: string;
  createdAt?: number;
  title?: string;
  committedText: string;
  interimText: string;
}

export function getMobileLiveDraft(): MobileLiveDraft {
  const raw = readStorage(STORAGE_KEYS.liveDraft);
  if (!raw) return { committedText: '', interimText: '' };

  try {
    const parsed = JSON.parse(raw) as Partial<MobileLiveDraft>;
    const id = typeof parsed.id === 'string' && parsed.id.trim() ? parsed.id.trim() : undefined;
    const createdAt =
      typeof parsed.createdAt === 'number' && Number.isFinite(parsed.createdAt)
        ? parsed.createdAt
        : undefined;
    const title = typeof parsed.title === 'string' ? parsed.title : undefined;
    return {
      ...(id ? { id } : {}),
      ...(createdAt ? { createdAt } : {}),
      ...(title ? { title } : {}),
      committedText: typeof parsed.committedText === 'string' ? parsed.committedText : '',
      interimText: typeof parsed.interimText === 'string' ? parsed.interimText : '',
    };
  } catch {
    return { committedText: '', interimText: '' };
  }
}

export function saveMobileLiveDraft(
  committedText: string,
  interimText: string,
  meta?: { id?: string; createdAt?: number; title?: string },
): void {
  const trimmedTitle = meta?.title?.trim() ?? '';
  if (!committedText.trim() && !interimText.trim() && !trimmedTitle) {
    clearMobileLiveDraft();
    return;
  }
  writeStorage(
    STORAGE_KEYS.liveDraft,
    JSON.stringify({
      ...(meta?.id ? { id: meta.id } : {}),
      ...(meta?.createdAt ? { createdAt: meta.createdAt } : {}),
      ...(trimmedTitle ? { title: meta?.title } : {}),
      committedText,
      interimText,
    }),
  );
}

export function clearMobileLiveDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.liveDraft);
  } catch {
    writeStorage(STORAGE_KEYS.liveDraft, '');
  }
}

export function getSyncMode(): SyncMode {
  return readStorage(STORAGE_KEYS.syncMode) === 'karthika' ? 'karthika' : 'unicode';
}

export function setSyncMode(mode: SyncMode): void {
  writeStorage(STORAGE_KEYS.syncMode, mode);
}

export function getAutoSend(): boolean {
  const raw = readStorage(STORAGE_KEYS.autoSend);
  return raw === null ? true : raw === 'true';
}

export function setAutoSend(enabled: boolean): void {
  writeStorage(STORAGE_KEYS.autoSend, String(enabled));
}



export interface RichClipboardOptions {
  html?: string;
}

export async function copyToClipboard(
  text: string,
  options?: RichClipboardOptions,
): Promise<boolean> {
  if (!text) return false;
  try {
    if (options?.html && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([options.html], { type: 'text/html' }),
        }),
      ]);
      return true;
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Ignore clipboard API failure
  }
  return false;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

function sha256Bytes(input: Uint8Array): Uint8Array {
  const paddedLength = Math.ceil((input.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(input);
  padded[input.length] = 0x80;

  const view = new DataView(padded.buffer);
  const bitLen = input.length * 8;
  view.setUint32(paddedLength - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLength - 4, bitLen >>> 0, false);

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + s1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) {
    outView.setUint32(i * 4, hash[i], false);
  }
  return out;
}

function createPkcePair(): {
  state: string;
  codeVerifier: string;
  codeChallenge: string;
} {
  const stateBytes = new Uint8Array(24);
  const verifierBytes = new Uint8Array(32);
  crypto.getRandomValues(stateBytes);
  crypto.getRandomValues(verifierBytes);

  const state = toBase64Url(stateBytes);
  const codeVerifier = toBase64Url(verifierBytes);
  const digest = sha256Bytes(new TextEncoder().encode(codeVerifier));
  const codeChallenge = toBase64Url(digest);

  return { state, codeVerifier, codeChallenge };
}

export interface BrowserLoginLaunchResult {
  loginUrl: string;
  state: string;
  codeVerifier: string;
  opened: boolean;
}

export async function openExternalUrl(url: string): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    if (Capacitor.getPlatform() === 'android') {
      if (!Capacitor.isPluginAvailable('ExternalBrowser')) {
        throw new Error(
          "Can't open your browser right now. Please update or reinstall PatterSync and try again.",
        );
      }
      await ExternalBrowser.open({ url });
      return true;
    }

    await Browser.open({ url });
    return true;
  }

  return window.open(url, '_blank', 'noopener,noreferrer') !== null;
}

export async function openBrowserLogin(): Promise<BrowserLoginLaunchResult> {
  const webBase = (
    import.meta.env.VITE_WEB_APP_URL?.trim() ||
    DEFAULT_WEB_APP_URL
  ).replace(/\/+$/, '');
  const { state, codeVerifier, codeChallenge } = createPkcePair();
  const params = new URLSearchParams({
    source: 'mobile',
    state,
    challenge: codeChallenge,
    redirect_uri: 'pattersync://auth/callback',
  });
  const loginUrl = `${webBase}/login?${params.toString()}`;
  const opened = await openExternalUrl(loginUrl);
  return { loginUrl, state, codeVerifier, opened };
}

export function subscribeAuthCallback(callback: (callbackUrl: string) => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let active = true;
  let removeHandle: { remove: () => Promise<void> } | null = null;

  const forwardUrl = (url: string | undefined) => {
    if (!active || !url) return;
    if (url.toLowerCase().startsWith('pattersync://')) {
      void Browser.close().catch(() => {});
    }
    callback(url);
  };

  void CapApp.addListener('appUrlOpen', ({ url }) => {
    forwardUrl(url);
  }).then((handle) => {
    if (!active) {
      void handle.remove();
      return;
    }
    removeHandle = handle;
  });

  void CapApp.getLaunchUrl().then((result) => {
    forwardUrl(result?.url);
  });

  return () => {
    active = false;
    void removeHandle?.remove();
  };
}

export function subscribeAuthResume(onResume: () => void): () => void {
  let active = true;
  const handles: Array<{ remove: () => Promise<void> }> = [];

  const triggerResume = () => {
    if (active) {
      onResume();
    }
  };

  const registerHandle = (promise: Promise<{ remove: () => Promise<void> }>) => {
    void promise
      .then((handle) => {
        if (!active) {
          void handle.remove();
          return;
        }
        handles.push(handle);
      })
      .catch(() => {});
  };

  registerHandle(
    CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        triggerResume();
      }
    }),
  );

  registerHandle(
    Browser.addListener('browserFinished', () => {
      triggerResume();
    }),
  );

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      triggerResume();
    }
  };

  window.addEventListener('focus', triggerResume);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    active = false;
    window.removeEventListener('focus', triggerResume);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    for (const handle of handles) {
      void handle.remove().catch(() => {});
    }
  };
}

export async function closeAuthBrowser(): Promise<void> {
  await Browser.close().catch(() => {});
}

export async function saveRefreshToken(token: string): Promise<void> {
  const normalized = token.trim();
  if (!normalized) return;

  await Preferences.set({
    key: STORAGE_KEYS.refreshToken,
    value: normalized,
  });
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    const { value } = await Preferences.get({ key: STORAGE_KEYS.refreshToken });
    return value && value.trim().length > 0 ? value.trim() : null;
  } catch {
    return null;
  }
}

export async function clearRefreshToken(): Promise<void> {
  try {
    await Preferences.remove({ key: STORAGE_KEYS.refreshToken });
  } catch {
    // Ignore storage removal errors
  }
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  const decimals = idx === 0 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(decimals)} ${units[idx]}`;
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    return false;
  }
  return false;
}

export async function getStorageEstimate(): Promise<StorageEstimateInfo> {
  const supported = Boolean(typeof navigator !== 'undefined' && navigator.storage?.estimate);
  if (!supported) {
    return { usageBytes: 0, quotaBytes: 0, persisted: false, supported: false };
  }

  try {
    const [estimate, persisted] = await Promise.all([
      navigator.storage.estimate(),
      navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false),
    ]);
    return {
      usageBytes: estimate.usage ?? 0,
      quotaBytes: estimate.quota ?? 0,
      persisted,
      supported: true,
    };
  } catch {
    return { usageBytes: 0, quotaBytes: 0, persisted: false, supported: false };
  }
}

export const authBridge = {
  openExternalUrl,
  openBrowserLogin,
  subscribeAuthCallback,
  subscribeAuthResume,
  closeAuthBrowser,
  saveRefreshToken,
  getRefreshToken,
  clearRefreshToken,
};
