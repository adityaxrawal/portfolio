/**
 * @file scroll.ts
 * @description GSAP with ScrollTrigger for the sky page only. The classic
 * page keeps ScrollTrigger unregistered (its SnapLayout owns scrolling), so
 * the plugin is registered here, when this lazily loaded page is imported.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { gsap } from '@/lib/gsap';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
