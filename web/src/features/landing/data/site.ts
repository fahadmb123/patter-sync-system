export interface NavLinkItem {
  href: string;
  label: string;
}

export interface HighlightMetric {
  value: string;
  caption: string;
}

export const SITE_LINKS = {
  github: 'https://github.com/fahadmb123/patter-sync-system',
  releases: 'https://github.com/fahadmb123/patter-sync-system/releases',
  androidApk:
    'https://github.com/fahadmb123/patter-sync-system/releases/latest/download/PatterSync-v1.0.0.apk',
  windowsInstaller:
    'https://github.com/fahadmb123/patter-sync-system/releases/latest/download/PatterSync-Setup-1.0.0.exe',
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
