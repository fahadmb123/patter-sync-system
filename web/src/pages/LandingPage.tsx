// [pages] Public PatterSync landing page composed from reusable layout and section blocks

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
      {/* Hero & Live Desktop Preview */}
      <HeroSection downloadNote={downloadNote} onDownload={triggerDownload} />

      {/* App Showcases */}
      <MobileShowcaseSection />
      <DesktopKarthikaSection />

      {/* End-to-End Workflow & CTA */}
      <WorkflowSection />
      <CtaBannerSection onDownload={triggerDownload} />

      {/* Latest Downloads & Release History Table */}
      <ReleasesSection onDownload={triggerDownload} />
    </PageLayout>
  );
}
