import { AmbientBackdrop } from '../components/layout/AmbientBackdrop';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { CtaBannerSection } from '../components/sections/CtaBannerSection';
import { DesktopKarthikaSection } from '../components/sections/DesktopKarthikaSection';
import { HeroSection } from '../components/sections/HeroSection';
import { MobileShowcaseSection } from '../components/sections/MobileShowcaseSection';
import { ReleasesSection } from '../components/sections/ReleasesSection';
import { WorkflowSection } from '../components/sections/WorkflowSection';
import { useDownloadNotice } from '../hooks/useDownloadNotice';

export function LandingPage() {
  const { downloadNote, triggerDownload } = useDownloadNotice();

  return (
    <div id="top" className="relative min-h-screen w-full overflow-x-clip flex flex-col">
      <AmbientBackdrop />
      <Navbar />

      <main className="relative z-10 w-full flex flex-col items-center">
        <HeroSection downloadNote={downloadNote} onDownload={triggerDownload} />
        <MobileShowcaseSection />
        <DesktopKarthikaSection />
        <WorkflowSection />
        <CtaBannerSection onDownload={triggerDownload} />
        <ReleasesSection onDownload={triggerDownload} />
      </main>

      <Footer />
    </div>
  );
}
