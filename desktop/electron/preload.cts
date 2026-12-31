// [electron] Sandboxed preload exposing a typed IPC bridge onto window.electronAPI

import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';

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

interface TranscriptBackupPayload {
  id: string;
  title: string;
  text: string;
  createdAt: number;
  karthika?: string;
  overwrite?: boolean;
}

interface ExportFileResult {
  ok: boolean;
  filePath?: string;
  canceled?: boolean;
}

interface ExportDocxPayload {
  base64: string;
  suggestedName: string;
}

interface ExportPdfSegment {
  kind: 'karthika' | 'latin';
  text: string;
}

interface RichClipboardPayload {
  text: string;
  html?: string;
  rtf?: string;
}

interface ExportPdfPayload {
  title: string;
  text: string;
  createdAt: number;
  suggestedName: string;
  encoding?: 'unicode' | 'karthika';
  titleSegments?: ExportPdfSegment[];
  paragraphSegments?: ExportPdfSegment[][];
}

interface DesktopUpdateStatus {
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

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  minimize: (): void => ipcRenderer.send(IPC_CHANNELS.windowMinimize),
  maximize: (): void => ipcRenderer.send(IPC_CHANNELS.windowMaximize),
  close: (): void => ipcRenderer.send(IPC_CHANNELS.windowClose),
  copyText: (text: string): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.clipboardWriteText, text),
  copyRich: (payload: RichClipboardPayload): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.clipboardWriteRich, payload),
  openExternal: (url: string): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.shellOpenExternal, url),
  onAuthCallback: (callback: (callbackUrl: string) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, callbackUrl: string): void => {
      callback(callbackUrl);
    };
    ipcRenderer.on(IPC_CHANNELS.authDeepLink, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.authDeepLink, listener);
  },
  consumePendingAuthCallback: (): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.authConsumePendingDeepLink),
  saveRefreshToken: (token: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.authSaveRefreshToken, token),
  getRefreshToken: (): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.authGetRefreshToken),
  clearRefreshToken: (): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.authClearRefreshToken),
  getStorageLocation: (): Promise<string> =>
    ipcRenderer.invoke(IPC_CHANNELS.storageGetLocation),
  chooseStorageFolder: (): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.storageChooseFolder),
  openStorageFolder: (): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.storageOpenFolder),
  writeTranscriptBackup: (payload: TranscriptBackupPayload): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.storageWriteTranscript, payload),
  exportDocxFile: (payload: ExportDocxPayload): Promise<ExportFileResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.documentExportDocx, payload),
  exportPdfFile: (payload: ExportPdfPayload): Promise<ExportFileResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.documentExportPdf, payload),
  getAppVersion: (): Promise<string> => ipcRenderer.invoke(IPC_CHANNELS.appGetVersion),
  checkForUpdates: (): Promise<DesktopUpdateStatus> =>
    ipcRenderer.invoke(IPC_CHANNELS.updaterCheck),
  downloadUpdate: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.updaterDownload),
  installUpdate: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.updaterInstall),
  onUpdateAvailable: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, status: DesktopUpdateStatus): void => {
      callback(status);
    };
    ipcRenderer.on(IPC_CHANNELS.updaterUpdateAvailable, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.updaterUpdateAvailable, listener);
  },
  onUpdateNotAvailable: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, status: DesktopUpdateStatus): void => {
      callback(status);
    };
    ipcRenderer.on(IPC_CHANNELS.updaterUpdateNotAvailable, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.updaterUpdateNotAvailable, listener);
  },
  onDownloadProgress: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, status: DesktopUpdateStatus): void => {
      callback(status);
    };
    ipcRenderer.on(IPC_CHANNELS.updaterDownloadProgress, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.updaterDownloadProgress, listener);
  },
  onUpdateDownloaded: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, status: DesktopUpdateStatus): void => {
      callback(status);
    };
    ipcRenderer.on(IPC_CHANNELS.updaterUpdateDownloaded, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.updaterUpdateDownloaded, listener);
  },
  onUpdateError: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, status: DesktopUpdateStatus): void => {
      callback(status);
    };
    ipcRenderer.on(IPC_CHANNELS.updaterError, listener);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.updaterError, listener);
  },
});
