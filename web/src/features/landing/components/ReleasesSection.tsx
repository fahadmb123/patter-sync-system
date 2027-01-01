import { buildReleaseCards, type ParsedRelease } from '../../../config/releases';
import { ReleaseTable } from './ReleaseTable';

interface ReleasesSectionProps {
  releases: ParsedRelease[];
  latestRelease: ParsedRelease;
  isLoading: boolean;
  onDownload: (artifact: string) => void;
}

export function ReleasesSection({ latestRelease, ...table }: ReleasesSectionProps) {
  return (
    <section id="releases" className="frame">
      <span className="kicker">Releases</span>
      <h2>Download PatterSync {latestRelease.version}</h2>
      <div className="platforms">
        {buildReleaseCards(latestRelease).map(card => (
          <a href={card.downloadUrl} key={card.key} onClick={() => table.onDownload(card.artifact)}>
            <div><h3>{card.downloadLabel}</h3>
              <p>{card.compatibility} · {card.fileSize} · {card.status}</p>
            </div>
            <span aria-hidden="true">↓</span>
          </a>
        ))}
      </div>
      <ReleaseTable {...table} />
    </section>
  );
}
