import './styles/index.css';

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
