/**
 * @file types.ts
 * @description Types shared by more than one section of the sky page.
 */

export interface SocialLink {
  label: string;
  href: string;
}

/** Who the site belongs to. Used by the nav, the boarding pass and contact. */
export interface Owner {
  name: string;
  /** Lower-case name shown as the nav logo. */
  shortName: string;
  email: string;
  /** IANA time zone for the local clock in the contact section. */
  timezone: string;
  location: string;
  /** GitHub login; project links are built from it. */
  githubUser: string;
  socials: SocialLink[];
}
