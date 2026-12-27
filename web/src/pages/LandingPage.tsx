import { PageLayout } from '../components/layout';
import {
  CtaBannerSection,
  DesktopKarthikaSection,
  HeroSection,
  MobileShowcaseSection,
  ReleasesSection,
  WorkflowSection,
} from '../components/sections';
import { useDownloadNotice } from '../hooks';

interface LandingPageProps {
  onNavigateLogin?: () => void;
}

export function LandingPage({ onNavigateLogin }: LandingPageProps) {
  const { downloadNote, triggerDownload } = useDownloadNotice();

  return (
    <PageLayout onOpenAuth={onNavigateLogin}>
      <HeroSection downloadNote={downloadNote} onDownload={triggerDownload} />

      <MobileShowcaseSection />
      <DesktopKarthikaSection />

      <WorkflowSection />
      <CtaBannerSection onDownload={triggerDownload} />

      <ReleasesSection onDownload={triggerDownload} />
    </PageLayout>
  );
}
