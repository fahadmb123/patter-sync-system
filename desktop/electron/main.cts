// [electron] Main process entry managing frameless window lifecycle, deep links, and safeStorage IPC

import {
  app,
  BrowserWindow,
  clipboard,
  ClipboardItem,
  dialog,
  ipcMain,
  safeStorage,
  shell,
} from 'electron';
import { autoUpdater } from 'electron-updater';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

const CUSTOM_PROTOCOL = 'pattersync';
const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);
const SESSION_FILENAME = 'session.enc';
const STORAGE_CONFIG_FILENAME = 'storage-config.json';
const DEFAULT_TRANSCRIPTS_DIRNAME = 'PatterSync Transcripts';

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

const IPC_CHANNELS = {
  windowMinimize: 'window:minimize',
  windowMaximize: 'window:maximize',
  windowClose: 'window:close',
  clipboardWriteText: 'clipboard:write-text',
  clipboardWriteRich: 'clipboard:write-rich',
  shellOpenExternal: 'shell:open-external',
  authDeepLink: 'auth:deep-link',
  authConsumePendingDeepLink: 'auth:consume-pending-deep-link',
  authSaveRefreshToken: 'auth:save-refresh-token',
  authGetRefreshToken: 'auth:get-refresh-token',
  authClearRefreshToken: 'auth:clear-refresh-token',
  storageGetLocation: 'storage:get-location',
  storageChooseFolder: 'storage:choose-folder',
  storageOpenFolder: 'storage:open-folder',
  storageWriteTranscript: 'storage:write-transcript',
  documentExportDocx: 'document:export-docx',
  documentExportPdf: 'document:export-pdf',
  appGetVersion: 'app:get-version',
  updaterCheck: 'updater:check',
  updaterDownload: 'updater:download',
  updaterInstall: 'updater:install',
  updaterUpdateAvailable: 'updater:update-available',
  updaterUpdateNotAvailable: 'updater:update-not-available',
  updaterDownloadProgress: 'updater:download-progress',
  updaterUpdateDownloaded: 'updater:update-downloaded',
  updaterError: 'updater:error',
} as const;

let mainWindow: BrowserWindow | null = null;
let pendingDeepLink: string | null = null;
let rendererAuthListenerReady = false;
let currentUpdateStatus: DesktopUpdateStatus | null = null;
let currentUpdateChannel: string | null = null;
let latestAvailableVersion: string | undefined;
let latestReleaseNotes: string | undefined;
let activeUpdateCheckPromise: Promise<DesktopUpdateStatus> | null = null;
let activeDownloadPromise: Promise<boolean> | null = null;
let installingUpdate = false;

function extractReleaseNotesText(rawNotes: unknown): string | undefined {
  if (typeof rawNotes === 'string') {
    const cleaned = rawNotes.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return cleaned || undefined;
  }
  if (Array.isArray(rawNotes)) {
    const joined = rawNotes
      .map((item) =>
        item && typeof item === 'object' && typeof (item as { note?: unknown }).note === 'string'
          ? (item as { note: string }).note
          : '',
      )
      .filter(Boolean)
      .join(' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return joined || undefined;
  }
  return undefined;
}

function sendUpdaterEvent(channel: string, payload: DesktopUpdateStatus): void {
  currentUpdateChannel = channel;
  currentUpdateStatus = payload;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

async function runAutoUpdateCheck(): Promise<DesktopUpdateStatus> {
  const currentVersion = app.getVersion();

  if (
    currentUpdateStatus?.status === 'downloading' ||
    currentUpdateStatus?.status === 'downloaded'
  ) {
    return currentUpdateStatus;
  }

  if (!app.isPackaged) {
    return { status: 'up-to-date', currentVersion };
  }

  if (activeUpdateCheckPromise) {
    return activeUpdateCheckPromise;
  }

  activeUpdateCheckPromise = (async (): Promise<DesktopUpdateStatus> => {
    try {
      const result = await autoUpdater.checkForUpdates();
      if (currentUpdateStatus && currentUpdateChannel) {
        return currentUpdateStatus;
      }

      const remoteVersion = result?.updateInfo?.version?.replace(/^v/i, '').trim();
      if (result?.isUpdateAvailable && remoteVersion) {
        latestAvailableVersion = remoteVersion;
        latestReleaseNotes = extractReleaseNotesText(result.updateInfo?.releaseNotes);
        const availablePayload: DesktopUpdateStatus = {
          status: 'update-available',
          currentVersion,
          latestVersion: remoteVersion,
          releaseNotes: latestReleaseNotes,
        };
        sendUpdaterEvent(IPC_CHANNELS.updaterUpdateAvailable, availablePayload);
        return availablePayload;
      }

      const upToDatePayload: DesktopUpdateStatus = { status: 'up-to-date', currentVersion };
      sendUpdaterEvent(IPC_CHANNELS.updaterUpdateNotAvailable, upToDatePayload);
      return upToDatePayload;
    } catch {
      const errorPayload: DesktopUpdateStatus = {
        status: 'error',
        currentVersion,
        latestVersion: latestAvailableVersion,
        message: 'Unable to check for updates right now. Check your internet connection.',
      };
      sendUpdaterEvent(IPC_CHANNELS.updaterError, errorPayload);
      return errorPayload;
    } finally {
      activeUpdateCheckPromise = null;
    }
  })();

  return activeUpdateCheckPromise;
}

function configureAutoUpdater(): void {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    latestAvailableVersion = info.version?.replace(/^v/i, '').trim() || latestAvailableVersion;
    latestReleaseNotes = extractReleaseNotesText(info.releaseNotes);
    sendUpdaterEvent(IPC_CHANNELS.updaterUpdateAvailable, {
      status: 'update-available',
      currentVersion: app.getVersion(),
      latestVersion: latestAvailableVersion,
      releaseNotes: latestReleaseNotes,
    });
  });

  autoUpdater.on('update-not-available', () => {
    if (
      currentUpdateStatus?.status === 'downloading' ||
      currentUpdateStatus?.status === 'downloaded'
    ) {
      return;
    }
    sendUpdaterEvent(IPC_CHANNELS.updaterUpdateNotAvailable, {
      status: 'up-to-date',
      currentVersion: app.getVersion(),
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    sendUpdaterEvent(IPC_CHANNELS.updaterDownloadProgress, {
      status: 'downloading',
      currentVersion: app.getVersion(),
      latestVersion: latestAvailableVersion,
      releaseNotes: latestReleaseNotes,
      percent: Math.max(0, Math.min(100, Number(progress.percent ?? 0))),
      bytesTransferred: progress.transferred ?? 0,
      totalBytes: progress.total ?? 0,
      bytesPerSecond: progress.bytesPerSecond ?? 0,
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    const version = info.version?.replace(/^v/i, '').trim() || latestAvailableVersion;
    latestAvailableVersion = version;
    sendUpdaterEvent(IPC_CHANNELS.updaterUpdateDownloaded, {
      status: 'downloaded',
      currentVersion: app.getVersion(),
      latestVersion: version,
      releaseNotes: latestReleaseNotes,
      percent: 100,
    });
  });

  autoUpdater.on('error', () => {
    sendUpdaterEvent(IPC_CHANNELS.updaterError, {
      status: 'error',
      currentVersion: app.getVersion(),
      latestVersion: latestAvailableVersion,
      message: 'Unable to update right now. Check your internet connection and try again.',
    });
  });
}

function getSessionFilePath(): string {
  return path.join(app.getPath('userData'), SESSION_FILENAME);
}

function getStorageConfigPath(): string {
  return path.join(app.getPath('userData'), STORAGE_CONFIG_FILENAME);
}

function getDefaultTranscriptsDir(): string {
  return path.join(app.getPath('documents'), DEFAULT_TRANSCRIPTS_DIRNAME);
}

async function readTranscriptsDir(): Promise<string> {
  try {
    const raw = await fs.readFile(getStorageConfigPath(), 'utf8');
    const parsed = JSON.parse(raw) as { transcriptsDir?: unknown };
    if (typeof parsed.transcriptsDir === 'string' && parsed.transcriptsDir.trim().length > 0) {
      return parsed.transcriptsDir.trim();
    }
  } catch {
    return getDefaultTranscriptsDir();
  }
  return getDefaultTranscriptsDir();
}

async function writeTranscriptsDir(dirPath: string): Promise<void> {
  const normalized = path.resolve(dirPath.trim());
  const configPath = getStorageConfigPath();
  await fs.mkdir(path.dirname(configPath), { recursive: true });
  await fs.writeFile(configPath, JSON.stringify({ transcriptsDir: normalized }, null, 2), 'utf8');
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

function buildBackupIdSuffix(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'entry';
}

function sanitizeBackupTitlePrefix(rawTitle: string): string {
  const cleaned = rawTitle
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[. ]+$/g, '')
    .trim()
    .slice(0, 44)
    .replace(/[. ]+$/g, '');
  return cleaned || 'PatterSync';
}

function buildBackupFileBaseName(id: string, createdAt: number, title?: string): string {
  const date = new Date(createdAt);
  const stamp = Number.isNaN(date.getTime())
    ? String(Date.now())
    : `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}_${padTwo(date.getHours())}-${padTwo(date.getMinutes())}-${padTwo(date.getSeconds())}`;
  const safeId = buildBackupIdSuffix(id);
  const safeTitle = title ? sanitizeBackupTitlePrefix(title) : 'pattersync';
  return `${safeTitle}_${stamp}_${safeId}`;
}

interface TranscriptBackupPayload {
  id: string;
  title: string;
  text: string;
  createdAt: number;
  karthika?: string;
  overwrite?: boolean;
}

function formatBackupTextContent(payload: TranscriptBackupPayload): string {
  const timestamp = new Date(payload.createdAt).toLocaleString();
  const lines = [
    payload.title,
    `Saved: ${timestamp}`,
    '',
    'Malayalam Unicode:',
    payload.text,
  ];
  const karthika = payload.karthika?.trim() ?? '';
  if (karthika && karthika !== payload.text.trim()) {
    lines.push('', 'ML-TT Karthika:', karthika);
  }
  return `${lines.join('\n')}\n`;
}

function sanitizeExportBaseName(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/\.(docx|pdf)$/i, '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64);
  return cleaned || 'PatterSync-Transcript';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function readBrandIconDataUrl(): Promise<string | null> {
  const candidates = [
    path.resolve(__dirname, '../assets/icon.png'),
    path.resolve(process.resourcesPath ?? '', 'assets/icon.png'),
  ];
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    try {
      const buffer = await fs.readFile(candidate);
      return `data:image/png;base64,${buffer.toString('base64')}`;
    } catch {
      continue;
    }
  }
  return null;
}

const MLTT_AD_SVG_HTML =
  '<svg viewBox="0 -652 1160 1000" aria-hidden="true" style="display:inline-block;width:1.16em;height:1em;vertical-align:baseline;margin-bottom:-0.348em;fill:currentColor"><path d="M1156 -81 Q1156 -37 1122 -11 Q1088 15 1020 15 Q981 15 945 11 Q909 7 864 -6 L852 -63 Q909 -47 923 -44 Q962 -35 994 -35 Q1047 -35 1066 -42 Q1093 -52 1093 -82 Q1093 -108 1064 -111 Q1035 -114 995 -114 Q928 -114 897 -134.5 Q866 -155 866 -203 Q866 -237 890 -260 Q914 -283 955 -283 L1031 -284 Q1054 -284 1068 -291 Q1090 -302 1090 -326 Q1090 -354 1061 -370 Q1032 -386 950 -386 Q868 -386 821.5 -348.5 Q775 -311 775 -250 L775 0 L712 0 L712 -279 Q712 -325 681.5 -356.5 Q651 -388 609 -388 Q552 -388 521 -358 Q490 -328 490 -279 L490 0 L427 0 L427 -279 Q427 -327 390.5 -358.5 Q354 -390 292 -390 Q230 -390 187 -349 Q154 -318 141 -276 Q135 -257 130 -229 Q129 -220 126 -205 Q133 -229 160.5 -244.5 Q188 -260 226 -260 Q280 -260 313 -217 Q343 -178 343 -124 Q343 -66 305.5 -29.5 Q268 7 213 7 Q148 7 109.5 -41.5 Q71 -90 71 -175 Q71 -293 134 -368 Q197 -443 295 -443 Q353 -443 397.5 -423 Q442 -403 463 -369 Q482 -401 506 -416 Q544 -441 606 -441 Q664 -441 703 -414 Q729 -396 752 -359 Q787 -402 836 -421.5 Q885 -441 959 -441 Q1044 -441 1095 -413 Q1153 -381 1153 -319 Q1153 -286 1132 -263 Q1111 -240 1075 -240 L1001 -239 Q966 -239 953 -235 Q928 -227 928 -201 Q928 -174 954 -167 Q968 -163 1008 -163 Q1020 -163 1048 -161 Q1076 -159 1079 -159 Q1110 -159 1133 -139.5 Q1156 -120 1156 -81 Z M282 -124 Q282 -159 263 -184 Q244 -209 213 -209 Q181 -209 159.5 -186.5 Q138 -164 138 -129 Q138 -97 156 -71.5 Q174 -46 207 -46 Q244 -46 265 -73 Q282 -95 282 -124 Z"/></svg>';

interface PdfSegmentInput {
  kind: 'karthika' | 'latin';
  text: string;
}

function renderPdfKarthikaSegment(segment: PdfSegmentInput): string {
  if (segment.kind === 'latin') {
    return `<span style="font-family:system-ui,-apple-system,sans-serif;font-size:12pt;">${escapeHtml(segment.text).replace(/\n/g, '<br />')}</span>`;
  }
  const parts = segment.text.split('\u00AD');
  const html = parts
    .map((part) => escapeHtml(part).replace(/\n/g, '<br />'))
    .join(MLTT_AD_SVG_HTML);
  return `<span style="font-family:'ML-TTKarthika','JetBrains Mono',monospace;font-size:16pt;line-height:1.7;">${html}</span>`;
}

function buildPrintablePdfHtml(
  title: string,
  text: string,
  createdAt: number,
  brandIconDataUrl?: string | null,
  encoding: 'unicode' | 'karthika' = 'unicode',
  titleSegments?: PdfSegmentInput[],
  paragraphSegments?: PdfSegmentInput[][],
): string {
  const safeTitle =
    encoding === 'karthika' && titleSegments && titleSegments.length > 0
      ? titleSegments.map(renderPdfKarthikaSegment).join('')
      : escapeHtml(title.trim() || 'PatterSync Transcript');
  const safeDate = escapeHtml(new Date(createdAt).toLocaleString());
  const logoHtml = brandIconDataUrl
    ? `<img src="${brandIconDataUrl}" alt="PatterSync" style="width:26px;height:26px;object-fit:contain;flex-shrink:0;" />`
    : '';
  const paragraphs =
    encoding === 'karthika' && paragraphSegments && paragraphSegments.length > 0
      ? paragraphSegments
        .map((lineSegs) => `<p>${lineSegs.map(renderPdfKarthikaSegment).join('')}</p>`)
        .join('')
      : text
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br />')}</p>`)
        .join('');

  return `<!doctype html>
<html lang="ml">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title.trim() || 'PatterSync Transcript')}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@400;500;600&family=Manjari:wght@400;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 20mm; }
  body {
    margin: 0;
    color: #0b1220;
    font-family: ${encoding === 'karthika' ? "'ML-TTKarthika', 'JetBrains Mono', monospace" : "'Noto Sans Malayalam', 'Manjari', 'Nirmala UI', sans-serif"};
    font-weight: 400;
    font-size: ${encoding === 'karthika' ? '16pt' : '13pt'};
    line-height: 1.7;
    letter-spacing: 0.01em;
  }
  header {
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 10px;
    margin-bottom: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  h1 {
    margin: 0 0 4px 0;
    font-size: ${encoding === 'karthika' ? '18pt' : '16pt'};
    font-weight: ${encoding === 'karthika' ? '400' : '600'};
  }
  time {
    font-size: 9.5pt;
    color: #475569;
    font-family: system-ui, sans-serif;
  }
  p {
    margin: 0 0 12px 0;
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
</head>
<body>
  <header>
    <div>
      <h1>${safeTitle}</h1>
      <time>${safeDate} · PatterSync</time>
    </div>
    ${logoHtml}
  </header>
  <main lang="ml">${paragraphs}</main>
</body>
</html>`;
}

function extractDeepLink(argv: string[]): string | null {
  for (const rawArg of argv) {
    const trimmed = rawArg.trim().replace(/^["']+|["']+$/g, '');
    if (trimmed.toLowerCase().startsWith(`${CUSTOM_PROTOCOL}://`)) {
      return trimmed;
    }
  }
  return null;
}

function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

function focusMainWindow(): void {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (!mainWindow.isVisible()) mainWindow.show();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
}

function dispatchDeepLink(url: string): void {
  if (
    rendererAuthListenerReady &&
    mainWindow &&
    !mainWindow.isDestroyed() &&
    !mainWindow.webContents.isLoading()
  ) {
    focusMainWindow();
    mainWindow.webContents.send(IPC_CHANNELS.authDeepLink, url);
    pendingDeepLink = null;
    return;
  }
  pendingDeepLink = url;
  if (mainWindow && !mainWindow.isDestroyed()) {
    focusMainWindow();
  }
}

function registerProtocolClient(): void {
  if (process.defaultApp && process.argv.length >= 2) {
    app.setAsDefaultProtocolClient(CUSTOM_PROTOCOL, process.execPath, [
      path.resolve(process.argv[1]),
    ]);
    return;
  }
  app.setAsDefaultProtocolClient(CUSTOM_PROTOCOL);
}

function registerIpcHandlers(): void {
  ipcMain.on(IPC_CHANNELS.windowMinimize, (event) => {
    const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
    if (target && !target.isDestroyed()) {
      target.minimize();
    }
  });

  ipcMain.on(IPC_CHANNELS.windowMaximize, (event) => {
    const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
    if (!target || target.isDestroyed()) return;
    if (target.isFullScreen()) {
      target.setFullScreen(false);
    } else if (target.isMaximized()) {
      target.unmaximize();
    } else {
      target.maximize();
    }
  });

  ipcMain.on(IPC_CHANNELS.windowClose, (event) => {
    const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
    if (target && !target.isDestroyed()) {
      target.close();
    }
  });

  ipcMain.handle(IPC_CHANNELS.clipboardWriteText, async (_event, text: unknown): Promise<boolean> => {
    if (typeof text !== 'string' || text.length === 0) return false;
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle(IPC_CHANNELS.clipboardWriteRich, async (_event, rawPayload: unknown): Promise<boolean> => {
    if (!rawPayload || typeof rawPayload !== 'object') return false;
    const candidate = rawPayload as { text?: unknown; html?: unknown; rtf?: unknown };
    const text = typeof candidate.text === 'string' ? candidate.text : '';
    const html = typeof candidate.html === 'string' ? candidate.html : '';
    const rtf = typeof candidate.rtf === 'string' ? candidate.rtf : '';
    if (!text && !html && !rtf) return false;

    const baseItems: Record<string, string> = {};
    if (text) baseItems['text/plain'] = text;
    if (html) baseItems['text/html'] = html;

    if (rtf) {
      try {
        await clipboard.write([
          new ClipboardItem({ ...baseItems, 'text/rtf': rtf }),
        ]);
        return true;
      } catch {
        // Fallback when platform clipboard rejects text/rtf in ClipboardItem
      }
    }

    try {
      if (Object.keys(baseItems).length > 0) {
        await clipboard.write([new ClipboardItem(baseItems)]);
        return true;
      }
    } catch {
      // Fallback to plain text clipboard write
    }

    if (text) {
      try {
        await clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  });

  ipcMain.handle(IPC_CHANNELS.shellOpenExternal, async (_event, url: unknown): Promise<boolean> => {
    if (typeof url !== 'string' || !isSafeExternalUrl(url)) return false;
    await shell.openExternal(url);
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.authSaveRefreshToken, async (_event, token: unknown): Promise<void> => {
    if (typeof token !== 'string' || token.trim().length === 0) {
      throw new Error('Refresh token must be a non-empty string.');
    }

    const available = await safeStorage.isAsyncEncryptionAvailable();
    if (!available) {
      throw new Error('Async OS credential encryption is unavailable.');
    }

    const encrypted = await safeStorage.encryptStringAsync(token.trim());
    const sessionPath = getSessionFilePath();
    const tempPath = `${sessionPath}.tmp`;
    await fs.mkdir(path.dirname(sessionPath), { recursive: true });
    await fs.writeFile(tempPath, encrypted);
    await fs.rename(tempPath, sessionPath);
  });

  ipcMain.handle(IPC_CHANNELS.authGetRefreshToken, async (): Promise<string | null> => {
    try {
      const sessionPath = getSessionFilePath();
      const encrypted = await fs.readFile(sessionPath);
      if (!encrypted || encrypted.length === 0) return null;

      const available = await safeStorage.isAsyncEncryptionAvailable();
      if (!available) return null;

      const { result, shouldReEncrypt } = await safeStorage.decryptStringAsync(encrypted);
      if (!result) return null;

      if (shouldReEncrypt) {
        const reEncrypted = await safeStorage.encryptStringAsync(result);
        const tempPath = `${sessionPath}.tmp`;
        await fs.writeFile(tempPath, reEncrypted);
        await fs.rename(tempPath, sessionPath);
      }

      return result;
    } catch {
      return null;
    }
  });

  ipcMain.handle(IPC_CHANNELS.authClearRefreshToken, async (): Promise<void> => {
    await fs.rm(getSessionFilePath(), { force: true });
  });

  ipcMain.handle(IPC_CHANNELS.authConsumePendingDeepLink, (): string | null => {
    rendererAuthListenerReady = true;
    const nextUrl = pendingDeepLink;
    pendingDeepLink = null;
    return nextUrl;
  });

  ipcMain.handle(IPC_CHANNELS.storageGetLocation, async (): Promise<string> => {
    const dir = await readTranscriptsDir();
    await fs.mkdir(dir, { recursive: true }).catch(() => { });
    return dir;
  });

  ipcMain.handle(IPC_CHANNELS.storageChooseFolder, async (event): Promise<string | null> => {
    try {
      const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
      const currentDir = await readTranscriptsDir();
      let defaultPath = currentDir;
      try {
        await fs.mkdir(currentDir, { recursive: true });
      } catch {
        defaultPath = app.getPath('documents');
      }

      const dialogOptions = {
        title: 'Select Transcript Storage Folder',
        defaultPath,
        properties: ['openDirectory', 'createDirectory'] as ('openDirectory' | 'createDirectory')[],
      };

      const result =
        target && !target.isDestroyed()
          ? await dialog.showOpenDialog(target, dialogOptions)
          : await dialog.showOpenDialog(dialogOptions);

      if (result.canceled || result.filePaths.length === 0) return null;

      const selectedDir = path.resolve(result.filePaths[0]);
      await fs.mkdir(selectedDir, { recursive: true });
      await writeTranscriptsDir(selectedDir);
      return selectedDir;
    } catch {
      return null;
    }
  });

  ipcMain.handle(IPC_CHANNELS.storageOpenFolder, async (): Promise<boolean> => {
    try {
      const targetDir = await readTranscriptsDir();
      await fs.mkdir(targetDir, { recursive: true });
      const errorMessage = await shell.openPath(targetDir);
      return errorMessage === '';
    } catch {
      return false;
    }
  });

  ipcMain.handle(
    IPC_CHANNELS.storageWriteTranscript,
    async (_event, rawPayload: unknown): Promise<boolean> => {
      if (!rawPayload || typeof rawPayload !== 'object') return false;
      const candidate = rawPayload as Record<string, unknown>;
      const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
      const title = typeof candidate.title === 'string' ? candidate.title.trim() : '';
      const text = typeof candidate.text === 'string' ? candidate.text.trim() : '';
      const createdAt =
        typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
          ? candidate.createdAt
          : 0;
      const karthika =
        typeof candidate.karthika === 'string' ? candidate.karthika.trim() : undefined;
      const overwrite = candidate.overwrite === true;

      if (!id || !text || createdAt <= 0) return false;

      const payload: TranscriptBackupPayload = {
        id,
        title: title || 'Saved Transcript',
        text,
        createdAt,
        ...(karthika ? { karthika } : {}),
        overwrite,
      };

      try {
        const targetDir = await readTranscriptsDir();
        await fs.mkdir(targetDir, { recursive: true });
        const safeId = buildBackupIdSuffix(payload.id);
        const baseName = buildBackupFileBaseName(payload.id, payload.createdAt, payload.title);
        const txtName = `${baseName}.txt`;
        const jsonName = `${baseName}.json`;
        const txtPath = path.join(targetDir, txtName);
        const jsonPath = path.join(targetDir, jsonName);
        const existingFiles = await fs.readdir(targetDir).catch(() => [] as string[]);

        if (!payload.overwrite) {
          const hasTxt = existingFiles.some((file) => file.endsWith(`_${safeId}.txt`));
          const hasJson = existingFiles.some((file) => file.endsWith(`_${safeId}.json`));
          if (hasTxt && hasJson) return true;
        } else {
          for (const existingFile of existingFiles) {
            if (
              (existingFile.endsWith(`_${safeId}.txt`) && existingFile !== txtName) ||
              (existingFile.endsWith(`_${safeId}.json`) && existingFile !== jsonName)
            ) {
              await fs.unlink(path.join(targetDir, existingFile)).catch(() => { });
            }
          }
        }

        await fs.writeFile(txtPath, formatBackupTextContent(payload), 'utf8');
        await fs.writeFile(jsonPath, JSON.stringify(payload, null, 2), 'utf8');
        return true;
      } catch {
        return false;
      }
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.documentExportDocx,
    async (event, rawPayload: unknown): Promise<{ ok: boolean; filePath?: string; canceled?: boolean }> => {
      if (!rawPayload || typeof rawPayload !== 'object') return { ok: false };
      const payload = rawPayload as { base64?: unknown; suggestedName?: unknown };
      const base64 = typeof payload.base64 === 'string' ? payload.base64 : '';
      const suggestedName =
        typeof payload.suggestedName === 'string'
          ? sanitizeExportBaseName(payload.suggestedName)
          : 'PatterSync-Transcript';
      if (!base64) return { ok: false };

      try {
        const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
        const defaultDir = await readTranscriptsDir();
        await fs.mkdir(defaultDir, { recursive: true }).catch(() => { });
        const saveOptions = {
          title: 'Save Word Document',
          defaultPath: path.join(defaultDir, `${suggestedName}.docx`),
          filters: [{ name: 'Word Document', extensions: ['docx'] }],
        };
        const result =
          target && !target.isDestroyed()
            ? await dialog.showSaveDialog(target, saveOptions)
            : await dialog.showSaveDialog(saveOptions);

        if (result.canceled || !result.filePath) return { ok: false, canceled: true };
        await fs.writeFile(result.filePath, Buffer.from(base64, 'base64'));
        return { ok: true, filePath: result.filePath };
      } catch {
        return { ok: false };
      }
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.documentExportPdf,
    async (event, rawPayload: unknown): Promise<{ ok: boolean; filePath?: string; canceled?: boolean }> => {
      if (!rawPayload || typeof rawPayload !== 'object') return { ok: false };
      const payload = rawPayload as {
        title?: unknown;
        text?: unknown;
        createdAt?: unknown;
        suggestedName?: unknown;
        encoding?: unknown;
        titleSegments?: unknown;
        paragraphSegments?: unknown;
      };
      const title = typeof payload.title === 'string' ? payload.title.trim() : 'PatterSync Transcript';
      const text = typeof payload.text === 'string' ? payload.text.trim() : '';
      const createdAt =
        typeof payload.createdAt === 'number' && Number.isFinite(payload.createdAt)
          ? payload.createdAt
          : Date.now();
      const suggestedName =
        typeof payload.suggestedName === 'string'
          ? sanitizeExportBaseName(payload.suggestedName)
          : sanitizeExportBaseName(title);
      const encoding = payload.encoding === 'karthika' ? 'karthika' : 'unicode';
      const sanitizeSegList = (rawList: unknown): PdfSegmentInput[] => {
        if (!Array.isArray(rawList)) return [];
        return rawList
          .filter(
            (item): item is PdfSegmentInput =>
              Boolean(item && typeof item === 'object') &&
              ((item as PdfSegmentInput).kind === 'karthika' ||
                (item as PdfSegmentInput).kind === 'latin') &&
              typeof (item as PdfSegmentInput).text === 'string',
          )
          .map((item) => ({ kind: item.kind, text: item.text }));
      };
      const titleSegments = sanitizeSegList(payload.titleSegments);
      const paragraphSegments = Array.isArray(payload.paragraphSegments)
        ? payload.paragraphSegments.map((item) => sanitizeSegList(item))
        : undefined;
      if (!text) return { ok: false };

      let pdfWindow: BrowserWindow | null = null;
      try {
        const target = BrowserWindow.fromWebContents(event.sender) ?? mainWindow;
        const defaultDir = await readTranscriptsDir();
        await fs.mkdir(defaultDir, { recursive: true }).catch(() => { });
        const saveOptions = {
          title: 'Save PDF Document',
          defaultPath: path.join(defaultDir, `${suggestedName}.pdf`),
          filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
        };
        const saveResult =
          target && !target.isDestroyed()
            ? await dialog.showSaveDialog(target, saveOptions)
            : await dialog.showSaveDialog(saveOptions);

        if (saveResult.canceled || !saveResult.filePath) return { ok: false, canceled: true };

        pdfWindow = new BrowserWindow({
          show: false,
          webPreferences: { sandbox: true },
        });
        const brandIconDataUrl = await readBrandIconDataUrl();
        const html = buildPrintablePdfHtml(
          title,
          text,
          createdAt,
          brandIconDataUrl,
          encoding,
          titleSegments,
          paragraphSegments,
        );
        await pdfWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
        await Promise.race([
          pdfWindow.webContents.executeJavaScript('document.fonts.ready.then(() => true)'),
          new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 2000)),
        ]).catch(() => true);

        const pdfBuffer = await pdfWindow.webContents.printToPDF({
          pageSize: 'A4',
          printBackground: true,
        });
        await fs.writeFile(saveResult.filePath, pdfBuffer);
        return { ok: true, filePath: saveResult.filePath };
      } catch {
        return { ok: false };
      } finally {
        if (pdfWindow && !pdfWindow.isDestroyed()) {
          pdfWindow.destroy();
        }
      }
    },
  );

  ipcMain.handle(IPC_CHANNELS.appGetVersion, (): string => app.getVersion());

  ipcMain.handle(
    IPC_CHANNELS.updaterCheck,
    async (): Promise<DesktopUpdateStatus> => runAutoUpdateCheck(),
  );

  ipcMain.handle(IPC_CHANNELS.updaterDownload, async (): Promise<boolean> => {
    if (!app.isPackaged) return false;
    if (currentUpdateStatus?.status === 'downloaded') {
      sendUpdaterEvent(IPC_CHANNELS.updaterUpdateDownloaded, currentUpdateStatus);
      return true;
    }
    if (activeDownloadPromise) {
      return activeDownloadPromise;
    }

    sendUpdaterEvent(IPC_CHANNELS.updaterDownloadProgress, {
      status: 'downloading',
      currentVersion: app.getVersion(),
      latestVersion: latestAvailableVersion,
      releaseNotes: latestReleaseNotes,
      percent: 0,
      bytesTransferred: 0,
      totalBytes: 0,
      bytesPerSecond: 0,
    });

    activeDownloadPromise = (async (): Promise<boolean> => {
      try {
        await autoUpdater.downloadUpdate();
        return true;
      } catch {
        sendUpdaterEvent(IPC_CHANNELS.updaterError, {
          status: 'error',
          currentVersion: app.getVersion(),
          latestVersion: latestAvailableVersion,
          message: 'Unable to download the update. Check your internet connection and try again.',
        });
        return false;
      } finally {
        activeDownloadPromise = null;
      }
    })();

    return activeDownloadPromise;
  });

  ipcMain.handle(IPC_CHANNELS.updaterInstall, (): boolean => {
    if (!app.isPackaged) return false;
    if (installingUpdate) return true;
    installingUpdate = true;
    setImmediate(() => {
      autoUpdater.quitAndInstall(false, true);
    });
    return true;
  });
}

function resolveWindowIconPath(): string | undefined {
  const candidates =
    process.platform === 'win32'
      ? [
        path.join(__dirname, '../assets/icon.ico'),
        path.join(__dirname, '../assets/icon.png'),
        path.join(__dirname, '../dist/favicon.png'),
      ]
      : [
        path.join(__dirname, '../assets/icon.png'),
        path.join(__dirname, '../dist/favicon.png'),
      ];

  return candidates.find((candidate) => existsSync(candidate));
}

function createMainWindow(): void {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  const windowIconPath = resolveWindowIconPath();

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 520,
    minHeight: 520,
    frame: false,
    resizable: true,
    minimizable: true,
    maximizable: true,
    closable: true,
    ...(windowIconPath ? { icon: windowIconPath } : {}),
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hiddenInset' as const } : {}),
    backgroundColor: '#f8fafc',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowedPrefix = devServerUrl ? new URL(devServerUrl).origin : 'file://';
    if (!url.startsWith(allowedPrefix)) {
      event.preventDefault();
      if (isSafeExternalUrl(url)) void shell.openExternal(url);
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    if (pendingDeepLink) {
      dispatchDeepLink(pendingDeepLink);
    }
    if (currentUpdateChannel && currentUpdateStatus && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(currentUpdateChannel, currentUpdateStatus);
    }
  });

  mainWindow.on('closed', () => {
    rendererAuthListenerReady = false;
    mainWindow = null;
  });

  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

const initialDeepLink = extractDeepLink(process.argv);
if (initialDeepLink) pendingDeepLink = initialDeepLink;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    focusMainWindow();
    const deepLink = extractDeepLink(commandLine);
    if (deepLink) dispatchDeepLink(deepLink);
  });

  app.on('open-url', (event, url) => {
    event.preventDefault();
    if (url.toLowerCase().startsWith(`${CUSTOM_PROTOCOL}://`)) dispatchDeepLink(url);
  });

  void app.whenReady().then(() => {
    app.setAppUserModelId('com.pattersync.app');
    registerProtocolClient();
    registerIpcHandlers();
    createMainWindow();
    if (app.isPackaged) {
      configureAutoUpdater();
      mainWindow?.webContents.once('did-finish-load', () => {
        void runAutoUpdateCheck();
      });
    }

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
