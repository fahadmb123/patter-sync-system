import desktop from '../../../assets/desktop-preview.jpg';
import phone from '../../../assets/mobile-preview.jpg';
import {
  FALLBACK_ANDROID_ASSET,
  FALLBACK_WINDOWS_ASSET,
  type ParsedRelease,
} from '../../../config/releases';
import { WindowsIcon } from '../../../shared/components/ui';

interface HeroSectionProps {
  latestRelease: ParsedRelease;
  downloadNote: string | null;
  onDownload: (artifact: string) => void;
}

function VoiceWave() {
  return (
    <svg viewBox="0 0 360 220" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => {
        const peak = (center: number, width: number) => Math.exp(-(((i - center) / width) ** 2));
        const amplitude = 3 + (95 * peak(22, 6) + 54 * peak(36, 4) + 36 * peak(6, 5) +
          20 * peak(47, 3)) * (0.75 + 0.25 * Math.sin(i * 1.8));
        return <path key={i} d={`M${i * 6 + 2} ${110 - amplitude}v${2 * amplitude}`} />;
      })}
    </svg>
  );
}

export function HeroSection({ latestRelease, downloadNote, onDownload }: HeroSectionProps) {
  const windows = latestRelease.windowsAsset ?? FALLBACK_WINDOWS_ASSET;
  const android = latestRelease.androidAsset ?? FALLBACK_ANDROID_ASSET;

  return (
    <section className="intro">
      <div className="sound"><VoiceWave /><VoiceWave /></div>
      <div className="intro-copy">
        <a className="version" href="#releases">PatterSync {latestRelease.version} <span>Release notes →</span></a>
        <h1>Speak Malayalam.<br /><em>See it on Windows.</em></h1>
        <p>Turn your Android phone into a wireless mic. Copy live Malayalam text in Unicode or ML-TT Karthika.</p>
        <div className="downloads" id="download">
          <a href={windows.downloadUrl} onClick={() => onDownload(windows.name)}>
            <WindowsIcon className="w-4 h-4" /> Download for Windows
          </a>
          <a href={android.downloadUrl} onClick={() => onDownload(android.name)}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2 18a10 10 0 0 1 20 0Z" />
              <path d="m7 10-3-5m13 5 3-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="7.5" cy="14" r="1" fill="white" /><circle cx="16.5" cy="14" r="1" fill="white" />
            </svg>
            Download for Android
          </a>
        </div>
        <div role="status">{downloadNote && <span>Downloading {downloadNote}</span>}</div>
      </div>
      <figure>
        <img src={desktop} alt="PatterSync on Windows showing a live Malayalam transcript" />
        <img src={phone} alt="Android microphone and pairing controls" />
      </figure>
    </section>
  );
}
