import { SECTIONS } from '../../data/site.data';
import { useSound } from '../Tools';

import Bookshelf from './Bookshelf';
import { Moka, Plant } from './Props';
import Terminal from './Terminal';

export default function Desk() {
  const sound = useSound();
  return (
    <section className="band deep" id="about">
      <div className="wrap">
        <h2>{SECTIONS.about.title}</h2>
        <div className="desk">
          <Terminal sound={sound} />
          <div className="props">
            <Moka />
            <Plant />
            <Bookshelf />
          </div>
        </div>
      </div>
    </section>
  );
}
