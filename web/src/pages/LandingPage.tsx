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
  signedInEmail?: string | null;
  onNavigateLogin?: () => void;
  onSignOut?: () => void;
}

export function LandingPage({
  signedInEmail,
  onNavigateLogin,
  onSignOut,
}: LandingPageProps) {
  const { downloadNote, triggerDownload } = useDownloadNotice();

  return (
    <PageLayout
      signedInEmail={signedInEmail}
      onOpenAuth={onNavigateLogin}
      onSignOut={onSignOut}
    >
      <HeroSection downloadNote={downloadNote} onDownload={triggerDownload} />

      <MobileShowcaseSection />
      <DesktopKarthikaSection />

      <WorkflowSection />
      <CtaBannerSection onDownload={triggerDownload} />

      <ReleasesSection onDownload={triggerDownload} />
    </PageLayout>
  );
}
