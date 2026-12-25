# Branches

- `prod-fe` is the live site. Vercel builds only this branch.
- New versions of the site are built on `dev-fe-vN` branches and merged
  into `prod-fe` by pull request once they're ready.
- CI (lint, types, formatting, tests, build) runs on every `dev-fe*` and
  `prod-fe` push and pull request.
