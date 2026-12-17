import { loadEnv } from 'vite';

const GITHUB_STATS_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        totalPullRequestContributions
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
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
        nodes {
          stargazerCount
          isArchived
          isTemplate
          name
          description
        }
      }
    }
  }
`;

function buildStatsPayload(user) {
  const { contributionCalendar } = user.contributionsCollection;
  const { nodes: repos } = user.repositories;

  const meaningfulRepos = repos.filter(
    (r) =>
      !r.isArchived &&
      !r.isTemplate &&
      (r.stargazerCount > 0 || (r.description && r.description.length > 20)),
  );

  const totalStars = repos.reduce((acc, r) => acc + r.stargazerCount, 0);

  const days = contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  let streak = 0;
  let foundStart = false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const day of days) {
    const dayDate = new Date(day.date);
    dayDate.setHours(0, 0, 0, 0);
    if (day.contributionCount > 0) {
      if (!foundStart) {
        const diff = Math.floor(
          (today.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diff <= 1) {
          foundStart = true;
          streak = 1;
        }
      } else {
        streak++;
      }
    } else if (
      foundStart ||
      Math.floor(
        (today.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24),
      ) > 1
    ) {
      break;
    }
  }

  return {
    totalContributions: contributionCalendar.totalContributions,
    totalStars,
    projectsShipped: meaningfulRepos.length,
    pullRequests: user.contributionsCollection.totalPullRequestContributions,
    updatedAt: new Date().toISOString(),
  };
}

function getFallbackData() {
  return {
    totalContributions: 0,
    totalStars: 0,
    projectsShipped: 0,
    pullRequests: 0,
    streak: 0,
    activeDaysCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function createGitHubStatsDevMiddleware(mode) {
  return async (req, res, next) => {
    if (
      !req.url ||
      (req.url !== '/api/github-stats' &&
        !req.url.startsWith('/api/github-stats?'))
    ) {
      next();
      return;
    }

    const env = loadEnv(mode, process.cwd(), '');
    const GITHUB_TOKEN = env.GITHUB_TOKEN;
    const GITHUB_USERNAME = env.GITHUB_USERNAME;

    if (!GITHUB_TOKEN || !GITHUB_USERNAME) {
      console.error('GitHub credentials not configured in .env');
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(getFallbackData()));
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
          query: GITHUB_STATS_QUERY,
          variables: { username: GITHUB_USERNAME },
        }),
      });

      const json = await response.json();
      if (!json.data || !json.data.user) {
        console.error('GitHub API error:', json);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(getFallbackData()));
        return;
      }

      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(buildStatsPayload(json.data.user)));
    } catch (e) {
      console.error('Error fetching GitHub stats:', e);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(getFallbackData()));
    }
  };
}

// ── /api/github-activity (sky page) ─────────────────────────────────────────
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
