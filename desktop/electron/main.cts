// [electron] Main process entry managing frameless window lifecycle, deep links, and safeStorage IPC

import { app, BrowserWindow, clipboard, ipcMain, safeStorage, shell } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';

const CUSTOM_PROTOCOL = 'pattersync';
const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);
const SESSION_FILENAME = 'session.enc';

const IPC_CHANNELS = {
  windowMinimize: 'window:minimize',
  windowMaximize: 'window:maximize',
  windowClose: 'window:close',
  clipboardWriteText: 'clipboard:write-text',
  shellOpenExternal: 'shell:open-external',
  authDeepLink: 'auth:deep-link',
  authConsumePendingDeepLink: 'auth:consume-pending-deep-link',
  authSaveRefreshToken: 'auth:save-refresh-token',
  authGetRefreshToken: 'auth:get-refresh-token',
  authClearRefreshToken: 'auth:clear-refresh-token',
} as const;

let mainWindow: BrowserWindow | null = null;
let pendingDeepLink: string | null = null;
let rendererAuthListenerReady = false;

function getSessionFilePath(): string {
  return path.join(app.getPath('userData'), SESSION_FILENAME);
}

function extractDeepLink(argv: string[]): string | null {
  const match = argv.find((arg) => arg.startsWith(`${CUSTOM_PROTOCOL}://`));
  return match ?? null;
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
  if (!mainWindow) return;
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

  ipcMain.handle(IPC_CHANNELS.clipboardWriteText, (_event, text: unknown): boolean => {
    if (typeof text !== 'string' || text.length === 0) return false;
    clipboard.writeText(text);
    return true;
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
    await fs.mkdir(path.dirname(sessionPath), { recursive: true });
    await fs.writeFile(sessionPath, encrypted);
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
        await fs.writeFile(sessionPath, reEncrypted);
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
}

function createMainWindow(): void {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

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
    if (url.startsWith(`${CUSTOM_PROTOCOL}://`)) dispatchDeepLink(url);
  });

  void app.whenReady().then(() => {
    registerProtocolClient();
    registerIpcHandlers();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
