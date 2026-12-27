import {
  CtaBannerSection,
  DesktopKarthikaSection,
  HeroSection,
  MobileShowcaseSection,
  PageLayout,
  ReleasesSection,
  WorkflowSection,
} from '../components';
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
