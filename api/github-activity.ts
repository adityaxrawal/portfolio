/**
 * GitHub activity for the sky page's projects section.
 *
 * Returns the owner's contribution calendar for the last year and their
 * public, non-fork repositories, newest push first. The page draws the
 * contribution grid, the totals, the "recently pushed" list and each project
 * card's "updated" date from this response, so nothing on it is hard-coded.
 *
 * Uses the same GITHUB_TOKEN and GITHUB_USERNAME variables as
 * `api/github-stats.ts`. Responses are cached at the edge for an hour.
 */
import { VercelRequest, VercelResponse } from '@vercel/node';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_USERNAME = process.env.GITHUB_USERNAME;

const GITHUB_GRAPHQL_API = 'https://api.github.com/graphql';

const QUERY = `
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

interface GraphQLResponse {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: {
            contributionDays: { contributionCount: number; date: string }[];
          }[];
        };
      };
      repositories: {
        nodes: {
          name: string;
          url: string;
          description: string | null;
          pushedAt: string;
          stargazerCount: number;
          isArchived: boolean;
          primaryLanguage: { name: string } | null;
        }[];
      };
    } | null;
  };
}

export default async function handler(
  _req: VercelRequest,
  res: VercelResponse,
) {
  if (!GITHUB_TOKEN || !GITHUB_USERNAME) {
    console.error('GitHub credentials not configured');
    return res.status(503).json({ error: 'GitHub is not configured' });
  }

  try {
    const response = await fetch(GITHUB_GRAPHQL_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username: GITHUB_USERNAME },
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error(
        `GitHub API request failed: ${response.status} ${response.statusText}`,
        detail.slice(0, 500),
      );
      return res.status(502).json({ error: 'GitHub request failed' });
    }

    const json = (await response.json()) as GraphQLResponse;
    const user = json.data?.user;
    if (!user) {
      console.error('GitHub API error:', json);
      return res.status(502).json({ error: 'GitHub returned no data' });
    }

    const calendar = user.contributionsCollection.contributionCalendar;

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate');
    return res.status(200).json({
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
  } catch (error) {
    console.error('Error fetching GitHub activity:', error);
    return res.status(502).json({ error: 'GitHub request failed' });
  }
}
