import { SITE_LINKS } from './site';

export interface PlatformReleaseCard {
  key: 'desktop' | 'android';
  platform: string;
  subtitle: string;
  version: string;
  status: string;
  releaseDate: string;
  compatibility: string;
  downloadLabel: string;
  downloadUrl?: string;
  artifact: string;
  fileSize: string;
  icon: string;
  cardVariant: 'windows' | 'android';
  highlights: string[];
}

export interface ReleaseHistoryRow {
  version: string;
  releaseName: string;
  channel: string;
  isLatest: boolean;
  releaseDate: string;
  windowsArtifact?: string;
  windowsUrl?: string;
  windowsLabel: string;
  androidArtifact?: string;
  androidUrl?: string;
  androidLabel: string;
  summary: string;
}

export const LATEST_ARTIFACTS = {
  windows: {
    artifact: 'PatterSync-Setup-1.0.0.exe',
    size: '42.8 MB',
    shortLabel: 'Win (.exe) • 42.8 MB',
    downloadUrl: SITE_LINKS.windowsInstaller,
  },
  android: {
    artifact: 'PatterSync-v1.0.0.apk',
    size: '18.4 MB',
    shortLabel: 'APK • 18.4 MB',
    downloadUrl: SITE_LINKS.androidApk,
  },
} as const;

export const LATEST_RELEASE_CARDS: PlatformReleaseCard[] = [
  {
    key: 'desktop',
    platform: 'Windows Desktop',
    subtitle: 'Companion App & Font Converter',
    version: 'v1.0.0',
    status: 'Latest Stable',
    releaseDate: 'Dec 25, 2026',
    compatibility: 'Win 10 / 11 (x64)',
    downloadLabel: 'Download for Windows (.exe)',
    downloadUrl: LATEST_ARTIFACTS.windows.downloadUrl,
    artifact: LATEST_ARTIFACTS.windows.artifact,
    fileSize: LATEST_ARTIFACTS.windows.size,
    icon: 'laptop_windows',
    cardVariant: 'windows',
    highlights: [
      'Frameless liquid-glass desktop workspace with live transcript feed',
      'Instant Unicode and legacy ML-TT Karthika copy for Word 2007',
      'Local-first transcript history and BYOK speech API settings',
    ],
  },
  {
    key: 'android',
    platform: 'Android Mic App',
    subtitle: 'Wireless Malayalam Voice Client',
    version: 'v1.0.0',
    status: 'Latest Stable',
    releaseDate: 'Dec 25, 2026',
    compatibility: 'Android 9.0+',
    downloadLabel: 'Download for Android (.apk)',
    downloadUrl: LATEST_ARTIFACTS.android.downloadUrl,
    artifact: LATEST_ARTIFACTS.android.artifact,
    fileSize: LATEST_ARTIFACTS.android.size,
    icon: 'android',
    cardVariant: 'android',
    highlights: [
      'One-tap pulsing microphone button with live audio waveform',
      'Quick 6-digit PIN and QR code pairing to your Windows desktop',
      'Slide-up drawer for local history and Unicode / ML-TT sync mode',
    ],
  },
];

export const RELEASE_HISTORY_ROWS: ReleaseHistoryRow[] = [
  {
    version: 'v1.0.0',
    releaseName: 'Fluent Bloom',
    channel: 'Latest Stable',
    isLatest: true,
    releaseDate: 'Dec 25, 2026',
    windowsArtifact: LATEST_ARTIFACTS.windows.artifact,
    windowsUrl: LATEST_ARTIFACTS.windows.downloadUrl,
    windowsLabel: LATEST_ARTIFACTS.windows.shortLabel,
    androidArtifact: LATEST_ARTIFACTS.android.artifact,
    androidUrl: LATEST_ARTIFACTS.android.downloadUrl,
    androidLabel: LATEST_ARTIFACTS.android.shortLabel,
    summary:
      'Frameless desktop workspace, Word 2007 ML-TT Karthika converter, QR/PIN phone pairing, and local history.',
  },
  {
    version: 'v0.9.5',
    releaseName: 'Karthika Bridge',
    channel: 'Release Candidate',
    isLatest: false,
    releaseDate: 'Dec 19, 2026',
    windowsLabel: 'Win (.exe) • 41.6 MB',
    androidLabel: 'APK • 17.8 MB',
    summary:
      'Malayalam diacritic spacing polish, 12-bar live audio level meter, and persistent local copy preferences.',
  },
  {
    version: 'v0.9.0',
    releaseName: 'First Relay',
    channel: 'Beta Archive',
    isLatest: false,
    releaseDate: 'Dec 12, 2026',
    windowsLabel: 'Win (.zip) • 39.1 MB',
    androidLabel: 'APK • 16.9 MB',
    summary:
      'Initial portable Windows build and Android mic prototype with 6-digit PIN pairing.',
  },
];
