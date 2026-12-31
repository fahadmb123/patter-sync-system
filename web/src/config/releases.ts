export interface ReleaseAssetInfo {
  name: string;
  downloadUrl: string;
  sizeMb: string;
}

export interface ParsedRelease {
  version: string;
  name: string;
  date: string;
  isLatest: boolean;
  channel: string;
  windowsAsset: ReleaseAssetInfo | null;
  androidAsset: ReleaseAssetInfo | null;
  highlights: string;
  htmlUrl: string;
}

export interface PlatformReleaseCard {
  key: 'desktop' | 'android';
  platform: string;
  subtitle: string;
  version: string;
  status: string;
  releaseDate: string;
  compatibility: string;
  downloadLabel: string;
  downloadUrl: string;
  artifact: string;
  fileSize: string;
  icon: string;
  cardVariant: 'windows' | 'android';
  highlights: string[];
}

interface GitHubApiAsset {
  name?: unknown;
  browser_download_url?: unknown;
  size?: unknown;
}

interface GitHubApiRelease {
  tag_name?: unknown;
  name?: unknown;
  published_at?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  body?: unknown;
  html_url?: unknown;
  assets?: unknown;
}

export const GITHUB_REPO_URL = 'https://github.com/fahadmb123/patter-sync-system';
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_RELEASES_API_URL =
  'https://api.github.com/repos/fahadmb123/patter-sync-system/releases';

export const RELEASES_CACHE_KEY = 'pattersync_github_releases_v1';
export const RELEASES_CACHE_TTL_MS = 15 * 60 * 1000;

export const RELEASE_VERSION = 'v1.0.0';
export const RELEASE_NAME = 'Fluent Bloom';
export const RELEASE_STATUS = 'Latest Stable';
export const RELEASE_DATE = 'Dec 31, 2026';

export const WINDOWS_ARTIFACT_NAME = 'PatterSync-Setup-1.0.0.exe';
export const WINDOWS_FILE_SIZE = '123.8 MB';
export const WINDOWS_DOWNLOAD_URL =
  'https://github.com/fahadmb123/patter-sync-system/releases/latest/download/PatterSync-Setup-1.0.0.exe';

export const ANDROID_ARTIFACT_NAME = 'PatterSync-v1.0.0.apk';
export const ANDROID_FILE_SIZE = '23.3 MB';
export const ANDROID_DOWNLOAD_URL =
  'https://github.com/fahadmb123/patter-sync-system/releases/latest/download/PatterSync-v1.0.0.apk';

export const DEFAULT_RELEASE_HIGHLIGHTS =
  'First public release with real-time Malayalam voice relay, ML-TT Karthika converter, live Word Doc page view, QR/PIN pairing, and local history.';

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatAssetSizeMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0.0 MB';
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatReleaseDate(isoDate?: string | null): string {
  if (!isoDate) return RELEASE_DATE;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return RELEASE_DATE;
  }
  return DATE_FORMATTER.format(parsed);
}

export function extractReleaseHighlights(body?: string | null): string {
  if (!body || typeof body !== 'string') {
    return DEFAULT_RELEASE_HIGHLIGHTS;
  }

  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s+/.test(line)) return false;
      if (/^[-*_]{3,}$/.test(line)) return false;
      if (/^\*\*full changelog\*\*/i.test(line)) return false;
      return true;
    });

  for (const rawLine of lines) {
    const cleaned = rawLine
      .replace(/^([-*•]|\d+\.)\s+/, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+by\s+@[a-zA-Z0-9-]+\s+in\s+https?:\/\/\S+$/i, '')
      .replace(/\s+in\s+https?:\/\/\S+$/i, '')
      .replace(/[*`]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned.length > 0 && !cleaned.endsWith('made their first contribution')) {
      return cleaned.length > 180 ? `${cleaned.slice(0, 177).trimEnd()}...` : cleaned;
    }
  }

  return DEFAULT_RELEASE_HIGHLIGHTS;
}

function findReleaseAsset(
  assets: unknown,
  extension: '.exe' | '.apk',
): ReleaseAssetInfo | null {
  if (!Array.isArray(assets)) return null;

  for (const candidate of assets) {
    const item = candidate as GitHubApiAsset;
    const name = typeof item?.name === 'string' ? item.name.trim() : '';
    const downloadUrl =
      typeof item?.browser_download_url === 'string' ? item.browser_download_url.trim() : '';
    const size = typeof item?.size === 'number' ? item.size : 0;

    if (name.toLowerCase().endsWith(extension) && downloadUrl) {
      return {
        name,
        downloadUrl,
        sizeMb: formatAssetSizeMb(size),
      };
    }
  }

  return null;
}

export function parseGitHubReleases(rawReleases: unknown): ParsedRelease[] {
  if (!Array.isArray(rawReleases)) return [];

  const stableReleases = rawReleases.filter((entry): entry is GitHubApiRelease => {
    if (!entry || typeof entry !== 'object') return false;
    const candidate = entry as GitHubApiRelease;
    return !candidate.draft && !candidate.prerelease && typeof candidate.tag_name === 'string';
  });

  return stableReleases.map((release, index) => {
    const version = String(release.tag_name).trim();
    const rawName = typeof release.name === 'string' ? release.name.trim() : '';
    const publishedAt = typeof release.published_at === 'string' ? release.published_at : null;
    const body = typeof release.body === 'string' ? release.body : null;
    const htmlUrl =
      typeof release.html_url === 'string' && release.html_url.trim().length > 0
        ? release.html_url.trim()
        : GITHUB_RELEASES_URL;
    const isLatest = index === 0;

    return {
      version,
      name: rawName || version,
      date: formatReleaseDate(publishedAt),
      isLatest,
      channel: isLatest ? RELEASE_STATUS : 'Previous Release',
      windowsAsset: findReleaseAsset(release.assets, '.exe'),
      androidAsset: findReleaseAsset(release.assets, '.apk'),
      highlights: extractReleaseHighlights(body),
      htmlUrl,
    };
  });
}

export const FALLBACK_WINDOWS_ASSET: ReleaseAssetInfo = {
  name: WINDOWS_ARTIFACT_NAME,
  downloadUrl: WINDOWS_DOWNLOAD_URL,
  sizeMb: WINDOWS_FILE_SIZE,
};

export const FALLBACK_ANDROID_ASSET: ReleaseAssetInfo = {
  name: ANDROID_ARTIFACT_NAME,
  downloadUrl: ANDROID_DOWNLOAD_URL,
  sizeMb: ANDROID_FILE_SIZE,
};

export const FALLBACK_RELEASES: ParsedRelease[] = [
  {
    version: RELEASE_VERSION,
    name: RELEASE_NAME,
    date: RELEASE_DATE,
    isLatest: true,
    channel: RELEASE_STATUS,
    windowsAsset: FALLBACK_WINDOWS_ASSET,
    androidAsset: FALLBACK_ANDROID_ASSET,
    highlights: DEFAULT_RELEASE_HIGHLIGHTS,
    htmlUrl: GITHUB_RELEASES_URL,
  },
];

export const LATEST_ARTIFACTS = {
  windows: {
    artifact: WINDOWS_ARTIFACT_NAME,
    size: WINDOWS_FILE_SIZE,
    shortLabel: `Win (.exe) • ${WINDOWS_FILE_SIZE}`,
    downloadUrl: WINDOWS_DOWNLOAD_URL,
  },
  android: {
    artifact: ANDROID_ARTIFACT_NAME,
    size: ANDROID_FILE_SIZE,
    shortLabel: `APK • ${ANDROID_FILE_SIZE}`,
    downloadUrl: ANDROID_DOWNLOAD_URL,
  },
} as const;

export function buildReleaseCards(release: ParsedRelease): PlatformReleaseCard[] {
  const winAsset = release.windowsAsset ?? FALLBACK_WINDOWS_ASSET;
  const apkAsset = release.androidAsset ?? FALLBACK_ANDROID_ASSET;

  return [
    {
      key: 'desktop',
      platform: 'Windows Desktop',
      subtitle: 'Companion App & Font Converter',
      version: release.version,
      status: release.channel,
      releaseDate: release.date,
      compatibility: 'Win 10 / 11 (x64)',
      downloadLabel: 'Download for Windows (.exe)',
      downloadUrl: winAsset.downloadUrl,
      artifact: winAsset.name,
      fileSize: winAsset.sizeMb,
      icon: 'laptop_windows',
      cardVariant: 'windows',
      highlights: [
        'Frameless liquid-glass desktop workspace with live transcript and Word Doc view',
        'Instant Unicode and legacy ML-TT Karthika copy plus .docx and PDF export',
        'Local-first transcript storage synced automatically with your Android device',
      ],
    },
    {
      key: 'android',
      platform: 'Android Mic App',
      subtitle: 'Wireless Malayalam Voice Client',
      version: release.version,
      status: release.channel,
      releaseDate: release.date,
      compatibility: 'Android 9.0+',
      downloadLabel: 'Download for Android (.apk)',
      downloadUrl: apkAsset.downloadUrl,
      artifact: apkAsset.name,
      fileSize: apkAsset.sizeMb,
      icon: 'android',
      cardVariant: 'android',
      highlights: [
        'One-tap pulsing microphone button using free built-in Android speech recognition',
        'Quick 6-digit PIN and QR code pairing to your Windows desktop',
        'Slide-up drawer for local history and Unicode / ML-TT sync mode',
      ],
    },
  ];
}

export const LATEST_RELEASE_CARDS: PlatformReleaseCard[] = buildReleaseCards(FALLBACK_RELEASES[0]);
