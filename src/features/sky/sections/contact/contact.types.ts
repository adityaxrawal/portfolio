/**
 * @file contact.types.ts
 * @description Content types for the contact footer.
 */

export interface ContactContent {
  eyebrow: string;
  lineOne: string;
  accent: string;
  lineTwo: string;
  /** Line about the roles you're open to. */
  roles: string;
  /** Path to the résumé in `public/`, or leave empty to hide the button. */
  resumeHref: string;
  resumeFileName: string;
  formNote: string;
}
