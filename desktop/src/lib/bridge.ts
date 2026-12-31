// [lib] Desktop IPC, clipboard, pairing PIN, and local storage abstraction

const STORAGE_KEYS = {
  liveDraft: 'pattersync.desktop.liveDraft',
  legacyMode: 'pattersync.legacyCopyMode',
  autoCopy: 'pattersync.autoCopy',
  pairingSession: 'pattersync_session',
} as const;

const DEFAULT_WEB_APP_URL = 'http://localhost:5175';

export interface TranscriptBackupPayload {
  id: string;
  title: string;
  text: string;
  createdAt: number;
  karthika?: string;
  overwrite?: boolean;
}

export interface StorageEstimateInfo {
  usageBytes: number;
  quotaBytes: number;
  persisted: boolean;
  supported: boolean;
}

export interface DocumentExportResult {
  ok: boolean;
  filePath?: string;
  canceled?: boolean;
}

export interface ExportDocxPayload {
  base64: string;
  suggestedName: string;
}

export interface ExportPdfSegmentPayload {
  kind: 'karthika' | 'latin';
  text: string;
}

export interface RichClipboardOptions {
  html?: string;
  rtf?: string;
}

export interface ExportPdfPayload {
  title: string;
  text: string;
  createdAt: number;
  suggestedName: string;
  encoding?: 'unicode' | 'karthika';
  titleSegments?: ExportPdfSegmentPayload[];
  paragraphSegments?: ExportPdfSegmentPayload[][];
}

export interface DesktopUpdateStatus {
  status: 'up-to-date' | 'update-available' | 'downloading' | 'downloaded' | 'error';
  currentVersion: string;
  latestVersion?: string;
  releaseNotes?: string;
  percent?: number;
  bytesTransferred?: number;
  totalBytes?: number;
  bytesPerSecond?: number;
  message?: string;
}

interface ElectronBridge {
  isElectron?: boolean;
  minimize?: () => void;
  maximize?: () => void;
  close?: () => void;
  copyText?: (text: string) => Promise<boolean> | void;
  copyRich?: (payload: { text: string; html?: string; rtf?: string }) => Promise<boolean> | void;
  openExternal?: (url: string) => Promise<boolean | void>;
  onAuthCallback?: (callback: (callbackUrl: string) => void) => () => void;
  consumePendingAuthCallback?: () => Promise<string | null>;
  saveRefreshToken?: (token: string) => Promise<void>;
  getRefreshToken?: () => Promise<string | null>;
  clearRefreshToken?: () => Promise<void>;
  getStorageLocation?: () => Promise<string>;
  chooseStorageFolder?: () => Promise<string | null>;
  openStorageFolder?: () => Promise<boolean>;
  writeTranscriptBackup?: (payload: TranscriptBackupPayload) => Promise<boolean>;
  exportDocxFile?: (payload: ExportDocxPayload) => Promise<DocumentExportResult>;
  exportPdfFile?: (payload: ExportPdfPayload) => Promise<DocumentExportResult>;
  getAppVersion?: () => Promise<string>;
  checkForUpdates?: () => Promise<DesktopUpdateStatus>;
  downloadUpdate?: () => Promise<boolean>;
  installUpdate?: () => Promise<boolean>;
  onUpdateAvailable?: (callback: (status: DesktopUpdateStatus) => void) => () => void;
  onUpdateNotAvailable?: (callback: (status: DesktopUpdateStatus) => void) => () => void;
  onDownloadProgress?: (callback: (status: DesktopUpdateStatus) => void) => () => void;
  onUpdateDownloaded?: (callback: (status: DesktopUpdateStatus) => void) => () => void;
  onUpdateError?: (callback: (status: DesktopUpdateStatus) => void) => () => void;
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

export function hasStorageFolderBridge(): boolean {
  return Boolean(
    window.electronAPI?.getStorageLocation &&
      window.electronAPI?.chooseStorageFolder &&
      window.electronAPI?.openStorageFolder,
  );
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
  const webBase = (
    import.meta.env.VITE_WEB_APP_URL?.trim() ||
    DEFAULT_WEB_APP_URL
  ).replace(/\/+$/, '');
  const { state, codeVerifier, codeChallenge } = await createPkcePair();
  const params = new URLSearchParams({
    source: 'desktop',
    state,
    challenge: codeChallenge,
    redirect_uri: 'pattersync://auth/callback',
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

export async function copyToClipboard(
  text: string,
  options?: RichClipboardOptions,
): Promise<boolean> {
  if (!text) return false;

  const hasRich = Boolean(options?.html || options?.rtf);
  if (hasRich && window.electronAPI?.copyRich) {
    try {
      const ok = await window.electronAPI.copyRich({
        text,
        ...(options?.html ? { html: options.html } : {}),
        ...(options?.rtf ? { rtf: options.rtf } : {}),
      });
      if (ok !== false) return true;
    } catch {
      // Fallback to plain text copy if IPC fails
    }
  }

  if (window.electronAPI?.copyText) {
    await window.electronAPI.copyText(text);
    return true;
  }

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

export interface DesktopLiveDraft {
  id?: string;
  createdAt?: number;
  title?: string;
  committedText: string;
  interimText: string;
}

export function getLiveDraft(): DesktopLiveDraft {
  const raw = readStorage(STORAGE_KEYS.liveDraft);
  if (!raw) return { committedText: '', interimText: '' };

  try {
    const parsed = JSON.parse(raw) as Partial<DesktopLiveDraft>;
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

export function saveLiveDraft(
  committedText: string,
  interimText: string,
  meta?: { id?: string; createdAt?: number; title?: string },
): void {
  const trimmedTitle = meta?.title?.trim() ?? '';
  if (!committedText.trim() && !interimText.trim() && !trimmedTitle) {
    clearLiveDraft();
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

export function clearLiveDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.liveDraft);
  } catch {
    writeStorage(STORAGE_KEYS.liveDraft, '');
  }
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

export async function getStorageLocation(): Promise<string> {
  if (window.electronAPI?.getStorageLocation) {
    try {
      return await window.electronAPI.getStorageLocation();
    } catch {
      return '';
    }
  }
  if (isElectronRuntime()) {
    return 'Restart Electron app to activate folder storage controls';
  }
  return 'Browser IndexedDB (Desktop folder export requires Electron)';
}

export async function chooseStorageFolder(): Promise<string | null> {
  if (window.electronAPI?.chooseStorageFolder) {
    try {
      return await window.electronAPI.chooseStorageFolder();
    } catch {
      return null;
    }
  }
  return null;
}

export async function openStorageFolder(): Promise<boolean> {
  if (window.electronAPI?.openStorageFolder) {
    try {
      return await window.electronAPI.openStorageFolder();
    } catch {
      return false;
    }
  }
  return false;
}

export async function writeTranscriptBackupFile(
  entry: TranscriptBackupPayload,
): Promise<boolean> {
  if (window.electronAPI?.writeTranscriptBackup) {
    try {
      return await window.electronAPI.writeTranscriptBackup(entry);
    } catch {
      return false;
    }
  }
  return false;
}

export async function exportDocxDocument(
  payload: ExportDocxPayload,
): Promise<DocumentExportResult | null> {
  if (window.electronAPI?.exportDocxFile) {
    try {
      return await window.electronAPI.exportDocxFile(payload);
    } catch {
      return { ok: false };
    }
  }
  return null;
}

export async function exportPdfDocument(
  payload: ExportPdfPayload,
): Promise<DocumentExportResult | null> {
  if (window.electronAPI?.exportPdfFile) {
    try {
      return await window.electronAPI.exportPdfFile(payload);
    } catch {
      return { ok: false };
    }
  }
  return null;
}

export async function getDesktopVersion(): Promise<string> {
  if (window.electronAPI?.getAppVersion) {
    try {
      const version = await window.electronAPI.getAppVersion();
      if (version?.trim()) return version.trim();
    } catch {
      return '1.1.0';
    }
  }
  return '1.1.0';
}

export async function checkDesktopUpdates(): Promise<DesktopUpdateStatus> {
  if (window.electronAPI?.checkForUpdates) {
    try {
      return await window.electronAPI.checkForUpdates();
    } catch {
      return {
        status: 'error',
        currentVersion: await getDesktopVersion(),
        message: 'Unable to check for updates right now.',
      };
    }
  }
  return {
    status: 'up-to-date',
    currentVersion: '1.1.0',
  };
}

export async function downloadDesktopUpdate(): Promise<boolean> {
  if (window.electronAPI?.downloadUpdate) {
    try {
      return await window.electronAPI.downloadUpdate();
    } catch {
      return false;
    }
  }
  return false;
}

export async function installDesktopUpdate(): Promise<boolean> {
  if (window.electronAPI?.installUpdate) {
    try {
      return await window.electronAPI.installUpdate();
    } catch {
      return false;
    }
  }
  return false;
}

export function subscribeDesktopUpdateStatus(
  callback: (status: DesktopUpdateStatus) => void,
): () => void {
  const api = window.electronAPI;
  if (!api) return () => {};

  const unsubscribers = [
    api.onUpdateAvailable?.(callback),
    api.onUpdateNotAvailable?.(callback),
    api.onDownloadProgress?.(callback),
    api.onUpdateDownloaded?.(callback),
    api.onUpdateError?.(callback),
  ].filter((fn): fn is () => void => typeof fn === 'function');

  return () => {
    for (const unsubscribe of unsubscribers) {
      unsubscribe();
    }
  };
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
  getStorageLocation,
  chooseStorageFolder,
  openStorageFolder,
  writeTranscriptBackupFile,
  exportDocxDocument,
  exportPdfDocument,
  getDesktopVersion,
  checkDesktopUpdates,
  downloadDesktopUpdate,
  installDesktopUpdate,
  subscribeDesktopUpdateStatus,
};
