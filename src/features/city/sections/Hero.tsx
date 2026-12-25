import { HERO } from '../data/site.data';
import { PHONE, useMediaQuery } from '../hooks/useMediaQuery';

import { PixelPhoto } from './hero/PixelPhoto';

export default function Hero() {
  // The photo isn't shown on phones, so it isn't loaded there either.
  const phone = useMediaQuery(PHONE);
  return (
    <section className="hero">
      <div className="wrap">
        <div>
          <h1>{HERO.title[0]}</h1>
          <p className="role">{HERO.title[1]}</p>
          <p className="lede">{HERO.lede}</p>
          <div className="cta">
            <a className="btn acc" href="#commute">
              {HERO.cta.work}
            </a>
            <a className="btn ghost" href="#contact">
              {HERO.cta.contact}
            </a>
          </div>
        </div>
        {!phone && <PixelPhoto />}
      </div>
    </section>
  );
}
