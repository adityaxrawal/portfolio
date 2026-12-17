import { loadEnv } from 'vite';

// ── /api/github-activity ────────────────────────────────────────────────────
// Mirrors api/github-activity.ts so the sky page's GitHub card works under
// `pnpm dev`. Uses the same GITHUB_TOKEN and GITHUB_USERNAME from .env.

const GITHUB_ACTIVITY_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        privacy: PUBLIC
        isFork: false
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          name
          url
          description
          pushedAt
          stargazerCount
          isArchived
          primaryLanguage {
            name
          }
        }
      }
    }
  }
`;

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export function createGitHubActivityDevMiddleware(mode) {
  return async (req, res, next) => {
    if (
      !req.url ||
      (req.url !== '/api/github-activity' &&
        !req.url.startsWith('/api/github-activity?'))
    ) {
      next();
      return;
    }

    const env = loadEnv(mode, process.cwd(), '');
    const { GITHUB_TOKEN, GITHUB_USERNAME } = env;
    if (!GITHUB_TOKEN || !GITHUB_USERNAME) {
      console.error('GitHub credentials not configured in .env');
      sendJson(res, 503, { error: 'GitHub is not configured' });
      return;
    }

    try {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: GITHUB_ACTIVITY_QUERY,
          variables: { username: GITHUB_USERNAME },
        }),
      });
      const json = await response.json();
      const user = json?.data?.user;
      if (!response.ok || !user) {
        console.error('GitHub API error:', json);
        sendJson(res, 502, { error: 'GitHub request failed' });
        return;
      }

      const calendar = user.contributionsCollection.contributionCalendar;
      sendJson(res, 200, {
        login: GITHUB_USERNAME,
        totalContributions: calendar.totalContributions,
        days: calendar.weeks.flatMap((w) =>
          w.contributionDays.map((d) => ({
            date: d.date,
            count: d.contributionCount,
          })),
        ),
        repos: user.repositories.nodes
          .filter((r) => !r.isArchived)
          .map((r) => ({
            name: r.name,
            url: r.url,
            description: r.description,
            pushedAt: r.pushedAt,
            stars: r.stargazerCount,
            language: r.primaryLanguage?.name ?? null,
          })),
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Error fetching GitHub activity:', e);
      sendJson(res, 502, { error: 'GitHub request failed' });
    }
  };
}
