import {
  CtaBannerSection,
  DesktopKarthikaSection,
  HeroSection,
  MobileShowcaseSection,
  PageLayout,
  ReleasesSection,
  WorkflowSection,
} from '../components';
import { useDownloadNotice, useGitHubReleases } from '../hooks';

interface LandingPageProps {
  onNavigateLogin?: () => void;
}

export function LandingPage({ onNavigateLogin }: LandingPageProps) {
  const { downloadNote, triggerDownload } = useDownloadNotice();
  const { releases, latestRelease, isLoading } = useGitHubReleases();

  return (
    <PageLayout onOpenAuth={onNavigateLogin}>
      <HeroSection
        latestRelease={latestRelease}
        downloadNote={downloadNote}
        onDownload={triggerDownload}
      />

      <MobileShowcaseSection />
      <DesktopKarthikaSection />

      <WorkflowSection />
      <CtaBannerSection
        latestRelease={latestRelease}
        onDownload={triggerDownload}
      />

      <ReleasesSection
        releases={releases}
        latestRelease={latestRelease}
        isLoading={isLoading}
        onDownload={triggerDownload}
      />
    </PageLayout>
  );
}
