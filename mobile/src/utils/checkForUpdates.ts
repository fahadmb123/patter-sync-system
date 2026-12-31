import { App } from '@capacitor/app';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

const GITHUB_LATEST_RELEASE_URL =
  'https://api.github.com/repos/fahadmb123/patter-sync-system/releases/latest';
const REQUEST_TIMEOUT_MS = 8000;

export interface InstalledAppVersion {
  version: string;
  build: string;
}

export interface AvailableAppUpdate {
  hasUpdate: true;
  latestVersion: string;
  apkUrl: string;
  releaseNotes: string;
}

export interface NoAppUpdate {
  hasUpdate: false;
}

export type AppUpdateResult = AvailableAppUpdate | NoAppUpdate;

export interface ApkDownloadProgress {
  percent: number;
  bytesDownloaded: number;
  totalBytes: number;
}

export interface ApkInstallResult {
  installed: boolean;
  permissionRequired: boolean;
}

interface AppUpdaterPlugin {
  downloadAndInstall(options: { url: string }): Promise<ApkInstallResult>;
  installDownloadedApk(): Promise<ApkInstallResult>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (progress: ApkDownloadProgress) => void,
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'installStarted',
    listenerFunc: () => void,
  ): Promise<PluginListenerHandle>;
}

const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

interface ParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease: string | null;
}

interface GitHubReleaseAsset {
  name?: unknown;
  browser_download_url?: unknown;
}

interface GitHubLatestReleasePayload {
  tag_name?: unknown;
  body?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  assets?: unknown;
}

function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '');
}

function parseSemver(raw: string): ParsedSemver | null {
  const normalized = normalizeVersion(raw).split('+')[0]?.trim();
  if (!normalized) return null;

  const hyphenIndex = normalized.indexOf('-');
  const corePart = hyphenIndex >= 0 ? normalized.slice(0, hyphenIndex) : normalized;
  const prerelease = hyphenIndex >= 0 ? normalized.slice(hyphenIndex + 1).trim() || null : null;

  const segments = corePart.split('.');
  if (segments.length === 0 || segments.length > 3) return null;

  const nums = [0, 0, 0];
  for (let i = 0; i < segments.length; i += 1) {
    if (!/^\d+$/.test(segments[i])) return null;
    nums[i] = Number.parseInt(segments[i], 10);
  }

  return {
    major: nums[0],
    minor: nums[1],
    patch: nums[2],
    prerelease,
  };
}

function comparePrerelease(a: string, b: string): number {
  const partsA = a.split('.');
  const partsB = b.split('.');
  const len = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < len; i += 1) {
    const segA = partsA[i];
    const segB = partsB[i];
    if (segA === undefined) return -1;
    if (segB === undefined) return 1;

    const numA = /^\d+$/.test(segA) ? Number.parseInt(segA, 10) : null;
    const numB = /^\d+$/.test(segB) ? Number.parseInt(segB, 10) : null;

    if (numA !== null && numB !== null) {
      if (numA !== numB) return numA - numB;
      continue;
    }
    if (numA !== null && numB === null) return -1;
    if (numA === null && numB !== null) return 1;
    if (segA !== segB) return segA.localeCompare(segB);
  }

  return 0;
}

export function isRemoteVersionNewer(remoteRaw: string, localRaw: string): boolean {
  const remote = parseSemver(remoteRaw);
  const local = parseSemver(localRaw);
  if (!remote || !local) return false;

  if (remote.major !== local.major) return remote.major > local.major;
  if (remote.minor !== local.minor) return remote.minor > local.minor;
  if (remote.patch !== local.patch) return remote.patch > local.patch;

  if (remote.prerelease === local.prerelease) return false;
  if (remote.prerelease === null && local.prerelease !== null) return true;
  if (remote.prerelease !== null && local.prerelease === null) return false;

  return comparePrerelease(remote.prerelease!, local.prerelease!) > 0;
}

function selectApkDownloadUrl(assets: unknown): string | null {
  if (!Array.isArray(assets)) return null;

  for (const item of assets) {
    if (!item || typeof item !== 'object') continue;
    const asset = item as GitHubReleaseAsset;
    const name = typeof asset.name === 'string' ? asset.name.trim() : '';
    const url =
      typeof asset.browser_download_url === 'string'
        ? asset.browser_download_url.trim()
        : '';
    if (!url.startsWith('https://')) continue;
    if (name.toLowerCase().endsWith('.apk') || url.toLowerCase().endsWith('.apk')) {
      return url;
    }
  }

  return null;
}

export async function getInstalledAppVersion(): Promise<InstalledAppVersion | null> {
  if (!Capacitor.isNativePlatform()) return null;

  try {
    const info = await App.getInfo();
    const version = normalizeVersion(info.version || '');
    if (!version) return null;
    return {
      version,
      build: info.build || '',
    };
  } catch {
    return null;
  }
}

export function subscribeApkInstallStarted(onInstallStarted: () => void): () => void {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    return () => {};
  }

  let disposed = false;
  let handle: PluginListenerHandle | null = null;

  void AppUpdater.addListener('installStarted', () => {
    if (!disposed) {
      onInstallStarted();
    }
  }).then((listener) => {
    if (disposed) {
      void listener.remove();
      return;
    }
    handle = listener;
  });

  return () => {
    disposed = true;
    if (handle) {
      void handle.remove();
      handle = null;
    }
  };
}

export async function downloadAndInstallApkUpdate(
  apkUrl: string,
  onProgress: (progress: ApkDownloadProgress) => void,
): Promise<ApkInstallResult> {
  if (!apkUrl || !apkUrl.startsWith('https://')) {
    throw new Error('Invalid APK download URL.');
  }

  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('In-app APK installation requires Android.');
  }

  const listener = await AppUpdater.addListener('downloadProgress', (progress) => {
    onProgress({
      percent: Math.max(0, Math.min(100, Math.round(progress.percent ?? 0))),
      bytesDownloaded: Math.max(0, Number(progress.bytesDownloaded ?? 0)),
      totalBytes: Math.max(0, Number(progress.totalBytes ?? 0)),
    });
  });

  try {
    return await AppUpdater.downloadAndInstall({ url: apkUrl });
  } finally {
    await listener.remove().catch(() => {});
  }
}

export async function installPendingApkUpdate(): Promise<ApkInstallResult> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('In-app APK installation requires Android.');
  }
  return AppUpdater.installDownloadedApk();
}

export async function checkForUpdates(): Promise<AppUpdateResult> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    return { hasUpdate: false };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const installed = await getInstalledAppVersion();
    if (!installed) {
      return { hasUpdate: false };
    }

    const response = await fetch(GITHUB_LATEST_RELEASE_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      return { hasUpdate: false };
    }

    const payload = (await response.json()) as GitHubLatestReleasePayload;
    if (payload.draft === true || payload.prerelease === true) {
      return { hasUpdate: false };
    }

    const tagName = typeof payload.tag_name === 'string' ? payload.tag_name : '';
    const latestVersion = normalizeVersion(tagName);
    const apkUrl = selectApkDownloadUrl(payload.assets);
    if (!latestVersion || !apkUrl) {
      return { hasUpdate: false };
    }

    if (!isRemoteVersionNewer(latestVersion, installed.version)) {
      return { hasUpdate: false };
    }

    const releaseNotes = typeof payload.body === 'string' ? payload.body.trim() : '';

    return {
      hasUpdate: true,
      latestVersion,
      apkUrl,
      releaseNotes,
    };
  } catch {
    return { hasUpdate: false };
  } finally {
    window.clearTimeout(timer);
  }
}
