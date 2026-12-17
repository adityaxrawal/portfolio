/**
 * @file contact.data.ts
 * @description Copy for the contact footer.
 */
import { links } from '@/config';

import type { ContactContent } from './contact.types';

export const CONTACT: ContactContent = {
  eyebrow: '08 · Contact',
  lineOne: 'Got a problem',
  accent: 'numbers',
  lineTwo: 'in it?',
  // PLACEHOLDER: this wording came from the mockup, not from Aditya.
  // Replace it with the roles you want to be contacted about.
  roles:
    'Open to quant developer and quant research roles, and to product engineering roles in trading or fintech.',
  // PLACEHOLDER: the repo has no public/resume.pdf yet. Add your résumé
  // there (the same file the classic page's header links to).
  resumeHref: links.resumeLink,
  resumeFileName: 'Aditya-Rawal-resume.pdf',
  formNote:
    'Opens your email app with the message filled in. Nothing is sent from this page.',
};
