export { CONTACT_API_URL } from './env';

/** Public profile links shown on the page. */
export const links = {
  linkedInLink: 'https://www.linkedin.com/in/adityaxrawal',
  githubLink: 'https://www.github.com/adityaxrawal',
  portfolioRepoLink: 'https://github.com/adityaxrawal/portfolio',
  email: 'ar.adityarawal@gmail.com',
  twitterLink: 'https://www.twitter.com/adityaxrawal',
  // Google Drive link to the résumé. Empty hides the button. The Drive file
  // id trips the entropy check, but it's a public share link, not a secret.
  resumeLink:
    // eslint-disable-next-line no-secrets/no-secrets
    'https://drive.google.com/file/d/1BKaLx-V_5_cuThkhpN0rVvw6AEKo1VdV/view?usp=sharing',
};
