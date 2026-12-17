/**
 * @file scroll.ts
 * @description GSAP with ScrollTrigger for the sky page. The plugin is
 * registered here, when this lazily loaded page is imported, so it stays out
 * of the main bundle.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { gsap } from '@/lib/gsap';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
