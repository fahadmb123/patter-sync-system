// [lib] Relay, pairing, Capacitor auth bridge, and local storage helpers

import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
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
  refreshToken: 'pattersync.mobile.refreshToken',
} as const;

const DEFAULT_DESKTOP_NAME = 'Windows Desktop';
const DEFAULT_PAIRING_CODE = '482915';
const MAX_HISTORY_ITEMS = 20;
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
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function getTranscriptText(entry: MobileTranscript, syncMode: SyncMode): string {
  return syncMode === 'karthika' ? entry.karthika : entry.unicode;
}

export function getPairingState(): PairingState {
  return {
    connected: readStorage(STORAGE_KEYS.paired) !== 'false',
    desktopName: DEFAULT_DESKTOP_NAME,
    pairingCode: readStorage(STORAGE_KEYS.pairingCode) ?? DEFAULT_PAIRING_CODE,
  };
}

export async function connectRelay(code: string): Promise<PairingState> {
  const cleanCode = normalizePairingCode(code) || DEFAULT_PAIRING_CODE;
  writeStorage(STORAGE_KEYS.paired, 'true');
  writeStorage(STORAGE_KEYS.pairingCode, cleanCode);

  return {
    connected: true,
    desktopName: DEFAULT_DESKTOP_NAME,
    pairingCode: cleanCode,
  };
}

export async function disconnectRelay(): Promise<PairingState> {
  const current = getPairingState();
  writeStorage(STORAGE_KEYS.paired, 'false');

  return {
    ...current,
    connected: false,
  };
}

/**
 * Starts mock mic capture and live Malayalam transcript simulation.
 * Replace internals with WebRTC/WebSocket PCM audio streaming later.
 */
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
  const history = getMobileHistory();
  const deduped = [entry, ...history.filter((item) => item.unicode !== entry.unicode)].slice(
    0,
    MAX_HISTORY_ITEMS,
  );
  saveMobileHistory(deduped);
  return true;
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

export function getMobileHistory(): MobileTranscript[] {
  const raw = readStorage(STORAGE_KEYS.history);
  if (!raw) return INITIAL_MOBILE_HISTORY;

  try {
    const parsed = JSON.parse(raw) as MobileTranscript[];
    return Array.isArray(parsed) ? parsed : INITIAL_MOBILE_HISTORY;
  } catch {
    return INITIAL_MOBILE_HISTORY;
  }
}

export function saveMobileHistory(items: MobileTranscript[]): void {
  writeStorage(STORAGE_KEYS.history, JSON.stringify(items));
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

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function createPkcePair(): Promise<{
  state: string;
  codeVerifier: string;
  codeChallenge: string;
}> {
  const stateBytes = new Uint8Array(24);
  const verifierBytes = new Uint8Array(32);
  crypto.getRandomValues(stateBytes);
  crypto.getRandomValues(verifierBytes);

  const state = toBase64Url(stateBytes);
  const codeVerifier = toBase64Url(verifierBytes);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  const codeChallenge = toBase64Url(new Uint8Array(digest));

  return { state, codeVerifier, codeChallenge };
}

export interface BrowserLoginLaunchResult {
  loginUrl: string;
  state: string;
  codeVerifier: string;
}

export async function openExternalUrl(url: string): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Browser.open({ url });
      return true;
    } catch {
      // Fallback to window.open when custom tab cannot open
    }
  }

  return window.open(url, '_blank', 'noopener,noreferrer') !== null;
}

export async function openBrowserLogin(): Promise<BrowserLoginLaunchResult> {
  const webBase = (import.meta.env.VITE_WEB_APP_URL ?? DEFAULT_WEB_APP_URL).replace(/\/+$/, '');
  const { state, codeVerifier, codeChallenge } = await createPkcePair();
  const params = new URLSearchParams({
    source: 'mobile',
    state,
    challenge: codeChallenge,
  });
  const loginUrl = `${webBase}/login?${params.toString()}`;
  await openExternalUrl(loginUrl);
  return { loginUrl, state, codeVerifier };
}

export function subscribeAuthCallback(callback: (callbackUrl: string) => void): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let active = true;
  let removeHandle: { remove: () => Promise<void> } | null = null;

  const forwardUrl = (url: string | undefined) => {
    if (!active || !url) return;
    if (url.startsWith('pattersync://')) {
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

export const authBridge = {
  openExternalUrl,
  openBrowserLogin,
  subscribeAuthCallback,
  saveRefreshToken,
  getRefreshToken,
  clearRefreshToken,
};
