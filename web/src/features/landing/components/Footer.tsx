import logo from '../../../assets/logo-full.png';
import { SITE_LINKS } from '../data';

export function Footer() {
  return (
    <footer className="frame">
      <a href="#top"><img src={logo} alt="PatterSync home" /></a>
      <a href={SITE_LINKS.github}>Open source on GitHub ↗</a>
    </footer>
  );
}
