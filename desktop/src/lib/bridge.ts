import { INITIAL_HISTORY, type TranscriptEntry } from './mockData';

const STORAGE_KEYS = {
  history: 'pattersync.history',
  apiKey: 'pattersync.apiKey',
  legacyMode: 'pattersync.legacyCopyMode',
} as const;

interface ElectronBridge {
  minimize?: () => void;
  close?: () => void;
  copyText?: (text: string) => Promise<boolean> | void;
}

declare global {
  interface Window {
    electronAPI?: ElectronBridge;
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

export function windowClose(): void {
  if (window.electronAPI?.close) {
    window.electronAPI.close();
    return;
  }
  window.dispatchEvent(new CustomEvent('pattersync:window-close'));
}

export function getHistory(): TranscriptEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return INITIAL_HISTORY;
    const parsed = JSON.parse(raw) as TranscriptEntry[];
    return Array.isArray(parsed) ? parsed : INITIAL_HISTORY;
  } catch {
    return INITIAL_HISTORY;
  }
}

export function saveHistory(entries: TranscriptEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors in browser preview
  }
}

export function deleteHistoryItem(id: string): TranscriptEntry[] {
  const next = getHistory().filter((item) => item.id !== id);
  saveHistory(next);
  return next;
}

export function getApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.apiKey) ?? 'ps-stt-key-982348293482';
  } catch {
    return 'ps-stt-key-982348293482';
  }
}

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.apiKey, key);
  } catch {
    // Ignore storage errors
  }
}

export function getLegacyCopyMode(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.legacyMode);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setLegacyCopyMode(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.legacyMode, String(enabled));
  } catch {
    // Ignore storage errors
  }
}
