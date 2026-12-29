import logoText from '../../../assets/logo-text.png';
import { Container } from '../../../shared/components/layout';

export function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-outline/40 bg-surface/25 backdrop-blur-md">
      <Container className="py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-center sm:text-left text-on-surface-variant">
        <img src={logoText} alt="PatterSync" className="h-5 w-auto object-contain" />
        <p className="font-body font-semibold text-label-sm">
          Windows v1.0.0 &bull; Android v1.0.0 &bull; Open-source Malayalam speech-to-text relay
        </p>
      </Container>
    </footer>
  );
}
