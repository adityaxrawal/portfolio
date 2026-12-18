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
  /** Link to the résumé (Google Drive), or leave empty to hide the button. */
  resumeHref: string;
  formNote: string;
}
