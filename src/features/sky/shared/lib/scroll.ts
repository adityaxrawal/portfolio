/**
 * @file scroll.ts
 * @description GSAP with ScrollTrigger for the sky page. The plugin is
 * registered here, when this lazily loaded page is imported, so it stays out
 * of the main bundle.
 *
 * package.json sets "sideEffects": false, so a module that only re-exports
 * other modules' bindings can be skipped by the bundler, and its
 * registerPlugin call with it. That happened in the production build:
 * ScrollTrigger was never registered. Exporting this module's own constants
 * means any import of them keeps this file, and the registration, in place.
 */
import { ScrollTrigger as ScrollTriggerPlugin } from 'gsap/ScrollTrigger';

import { gsap as gsapCore } from '@/lib/gsap';

gsapCore.registerPlugin(ScrollTriggerPlugin);

export const gsap = gsapCore;
export const ScrollTrigger = ScrollTriggerPlugin;
