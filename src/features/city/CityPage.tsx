import './styles/index.css';

import { useEffect } from 'react';

import { NO_CURSOR, useMediaQuery } from './hooks/useMediaQuery';
import Builds from './sections/Builds';
import CityBanner from './sections/CityBanner';
import Commute from './sections/Commute';
import Contact from './sections/Contact';
import Desk from './sections/desk/Desk';
import Footer from './sections/Footer';
import Hero from './sections/Hero';
import Ledger from './sections/Ledger';
import Buddy from './sections/overlays/Buddy';
import CommandMenu from './sections/overlays/CommandMenu';
import Toast from './sections/overlays/Toast';
import RouteNav from './sections/RouteNav';
import Stack from './sections/Stack';

export default function CityPage() {
  // The buddy follows the mouse, so phones and touch screens don't get one.
  const noCursor = useMediaQuery(NO_CURSOR);

  // CityPage is lazy-loaded (and may be mounted standalone in tests), so the
  // initial hash jump runs before any section exists in the DOM.
  useEffect(() => {
    const raw = window.location.hash.slice(1);
    if (!raw) return;
    let id = raw;
    try {
      id = decodeURIComponent(raw);
    } catch {
      return;
    }
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView?.({ behavior: 'auto' });
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <>
      <CityBanner />
      <RouteNav />
      <main>
        <Hero />
        <Desk />
        <Commute />
        <Builds />
        <Ledger />
        <Stack />
        <Contact />
      </main>
      <Footer />
      {!noCursor && <Buddy />}
      <Toast />
      <CommandMenu />
    </>
  );
}
