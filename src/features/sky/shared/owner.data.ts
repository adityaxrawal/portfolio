/**
 * @file owner.data.ts
 * @description Who the site belongs to: name, email, time zone and social
 * links. Several sections read from here.
 */
import { links } from '@/config';

import type { Owner } from '@/features/sky/shared/types';

export const OWNER: Owner = {
  name: 'Aditya Rawal',
  shortName: 'aditya',
  email: links.email,
  timezone: 'Asia/Kolkata',
  location: 'India',
  githubUser: 'adityaxrawal',
  socials: [
    { label: 'GitHub', href: links.githubLink },
    { label: 'LinkedIn', href: links.linkedInLink },
  ],
};
