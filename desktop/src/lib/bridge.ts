// [lib] Desktop IPC, clipboard, pairing PIN, and local storage abstraction

import { INITIAL_HISTORY, type TranscriptEntry } from './mockData';

const STORAGE_KEYS = {
  history: 'pattersync.history',
  apiKey: 'pattersync.apiKey',
  legacyMode: 'pattersync.legacyCopyMode',
  autoCopy: 'pattersync.autoCopy',
  pairingSession: 'pattersync_session',
} as const;

const DEFAULT_API_KEY = 'ps-stt-key-982348293482';
const MAX_HISTORY_ITEMS = 50;
const DEFAULT_WEB_APP_URL = 'http://localhost:5175';

interface ElectronBridge {
  isElectron?: boolean;
  minimize?: () => void;
  maximize?: () => void;
  close?: () => void;
  copyText?: (text: string) => Promise<boolean> | void;
  openExternal?: (url: string) => Promise<boolean | void>;
  onAuthCallback?: (callback: (callbackUrl: string) => void) => () => void;
  consumePendingAuthCallback?: () => Promise<string | null>;
  saveRefreshToken?: (token: string) => Promise<void>;
  getRefreshToken?: () => Promise<string | null>;
  clearRefreshToken?: () => Promise<void>;
}

declare global {
  interface Window {
    electronAPI?: ElectronBridge;
  }
}

let browserRefreshTokenFallback: string | null = null;

export function isElectronRuntime(): boolean {
  return Boolean(window.electronAPI?.isElectron);
}

export async function openExternalUrl(url: string): Promise<boolean> {
  if (window.electronAPI?.openExternal) {
    try {
      const opened = await window.electronAPI.openExternal(url);
      if (opened !== false) return true;
    } catch {
      // Fallback to window.open when IPC handler is unavailable
    }
  }

  return window.open(url, '_blank', 'noopener,noreferrer') !== null;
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

export async function openBrowserLogin(): Promise<BrowserLoginLaunchResult> {
  const webBase = (import.meta.env.VITE_WEB_APP_URL ?? DEFAULT_WEB_APP_URL).replace(/\/+$/, '');
  const { state, codeVerifier, codeChallenge } = await createPkcePair();
  const params = new URLSearchParams({
    source: 'desktop',
    state,
    challenge: codeChallenge,
  });
  const loginUrl = `${webBase}/login?${params.toString()}`;
  await openExternalUrl(loginUrl);
  return { loginUrl, state, codeVerifier };
}

export function subscribeAuthCallback(callback: (callbackUrl: string) => void): () => void {
  if (!window.electronAPI?.onAuthCallback) {
    return () => {};
  }

  const unsubscribe = window.electronAPI.onAuthCallback(callback);
  void window.electronAPI.consumePendingAuthCallback?.().then((pendingUrl) => {
    if (pendingUrl) callback(pendingUrl);
  });

  return unsubscribe;
}

export async function saveRefreshToken(token: string): Promise<void> {
  const normalized = token.trim();
  if (!normalized) return;

  if (window.electronAPI?.saveRefreshToken) {
    await window.electronAPI.saveRefreshToken(normalized);
    return;
  }

  browserRefreshTokenFallback = normalized;
}

export async function getRefreshToken(): Promise<string | null> {
  if (window.electronAPI?.getRefreshToken) {
    try {
      return await window.electronAPI.getRefreshToken();
    } catch {
      return null;
    }
  }

  return browserRefreshTokenFallback;
}

export async function clearRefreshToken(): Promise<void> {
  browserRefreshTokenFallback = null;

  if (window.electronAPI?.clearRefreshToken) {
    try {
      await window.electronAPI.clearRefreshToken();
    } catch {
      // Ignore cleanup errors when removing missing or locked session files
    }
  }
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
    // Ignore storage quota or restricted context errors
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  if (window.electronAPI?.copyText) {
    await window.electronAPI.copyText(text);
    return true;
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for non-secure contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function windowMinimize(): void {
  if (window.electronAPI?.minimize) {
    window.electronAPI.minimize();
    return;
  }
  window.dispatchEvent(new CustomEvent('pattersync:window-minimize'));
}

export function windowMaximize(): void {
  if (window.electronAPI?.maximize) {
    window.electronAPI.maximize();
    return;
  }
  window.dispatchEvent(new CustomEvent('pattersync:window-maximize'));
}

export function windowClose(): void {
  if (window.electronAPI?.close) {
    window.electronAPI.close();
    return;
  }
  window.dispatchEvent(new CustomEvent('pattersync:window-close'));
}

export function getHistory(): TranscriptEntry[] {
  const raw = readStorage(STORAGE_KEYS.history);
  if (!raw) return INITIAL_HISTORY;
  try {
    const parsed = JSON.parse(raw) as TranscriptEntry[];
    return Array.isArray(parsed) ? parsed : INITIAL_HISTORY;
  } catch {
    return INITIAL_HISTORY;
  }
}

export function saveHistory(entries: TranscriptEntry[]): void {
  writeStorage(STORAGE_KEYS.history, JSON.stringify(entries));
}

export function appendHistoryItem(entry: TranscriptEntry): TranscriptEntry[] {
  const current = getHistory();
  const next = [entry, ...current.filter((item) => item.unicode !== entry.unicode)].slice(
    0,
    MAX_HISTORY_ITEMS,
  );
  saveHistory(next);
  return next;
}

export function deleteHistoryItem(id: string): TranscriptEntry[] {
  const next = getHistory().filter((item) => item.id !== id);
  saveHistory(next);
  return next;
}

export function clearHistoryItems(): TranscriptEntry[] {
  saveHistory([]);
  return [];
}

export function getApiKey(): string {
  return readStorage(STORAGE_KEYS.apiKey) ?? DEFAULT_API_KEY;
}

export function saveApiKey(key: string): void {
  writeStorage(STORAGE_KEYS.apiKey, key);
}

export function getLegacyCopyMode(): boolean {
  const raw = readStorage(STORAGE_KEYS.legacyMode);
  return raw === null ? true : raw === 'true';
}

export function setLegacyCopyMode(enabled: boolean): void {
  writeStorage(STORAGE_KEYS.legacyMode, String(enabled));
}

export function getAutoCopy(): boolean {
  const raw = readStorage(STORAGE_KEYS.autoCopy);
  return raw === null ? true : raw === 'true';
}

export function setAutoCopy(enabled: boolean): void {
  writeStorage(STORAGE_KEYS.autoCopy, String(enabled));
}

export function getSavedSessionId(): string | null {
  const raw = readStorage(STORAGE_KEYS.pairingSession);
  if (!raw) return null;
  const normalized = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{6}$/.test(normalized) ? normalized : null;
}

export function saveSessionId(sessionId: string): void {
  const normalized = sessionId.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(normalized)) return;
  writeStorage(STORAGE_KEYS.pairingSession, normalized);
}

export function clearSavedSessionId(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.pairingSession);
  } catch {
    writeStorage(STORAGE_KEYS.pairingSession, '');
  }
}

export const bridge = {
  isElectronRuntime,
  copyToClipboard,
  windowMinimize,
  windowMaximize,
  windowClose,
  openExternalUrl,
  openBrowserLogin,
  subscribeAuthCallback,
  saveRefreshToken,
  getRefreshToken,
  clearRefreshToken,
};
