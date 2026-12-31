import {
  ANDROID_DOWNLOAD_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  WINDOWS_DOWNLOAD_URL,
} from '../../../config/releases';

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface HighlightMetric {
  value: string;
  caption: string;
}

export const SITE_LINKS = {
  github: GITHUB_REPO_URL,
  releases: GITHUB_RELEASES_URL,
  androidApk: ANDROID_DOWNLOAD_URL,
  windowsInstaller: WINDOWS_DOWNLOAD_URL,
} as const;

export const NAV_LINKS: NavLinkItem[] = [
  { href: '#android-app', label: 'Android Mic' },
  { href: '#desktop-app', label: 'Desktop & Karthika' },
  { href: '#workflow', label: 'How It Works' },
  { href: '#releases', label: 'Releases' },
];

export const HERO_METRICS: HighlightMetric[] = [
  { value: '2 Formats', caption: 'Unicode & ML-TT Karthika' },
  { value: '100% Local', caption: 'History stays on your device' },
  { value: 'Open Source', caption: 'Zero cost to run & inspect' },
];
