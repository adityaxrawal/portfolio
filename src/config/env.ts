/**
 * Single source of truth for browser-side environment variables.
 * Reads `import.meta.env.VITE_*` directly so Vite statically inlines them.
 */
const DEFAULT_CONTACT_API_URL =
  'https://portfolio-backend-v1-373822582459.europe-west1.run.app/contact';

const rawContactUrl = import.meta.env.VITE_CONTACT_API_URL?.trim();

export const CONTACT_API_URL = rawContactUrl || DEFAULT_CONTACT_API_URL;
