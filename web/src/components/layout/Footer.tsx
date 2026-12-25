// [layout] Site footer anchored to shared responsive container

import { Container } from './Container';

export function Footer() {
  return (
    <footer className="relative z-10 w-full border-t border-outline/40 bg-surface/25 backdrop-blur-md">
      <Container className="py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-center sm:text-left text-on-surface-variant">
        <span className="font-headline font-extrabold text-label-lg text-on-surface">
          PatterSync
        </span>
        <p className="font-body font-semibold text-label-sm">
          Windows v1.0.0 &bull; Android v1.0.0 &bull; Open-source Malayalam speech-to-text relay
        </p>
      </Container>
    </footer>
  );
}
