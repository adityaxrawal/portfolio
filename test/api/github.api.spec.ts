import { test, expect } from '../fixtures/fixtures';

test.describe('API: GitHub', () => {
  test('GET /github_repos.json - returns valid fallback structure', async ({ apiClient }) => {
    const response = await apiClient.get('/github_repos.json');
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    if (body.length > 0) {
      expect(body[0]).toHaveProperty('id');
      expect(body[0]).toHaveProperty('name');
      expect(body[0]).toHaveProperty('html_url');
    }
  });

  test('GET GitHub API for Stats', async ({ request }) => {
    // Assuming the stats endpoint is something like:
    const GITHUB_STATS_ENDPOINT = 'https://api.github.com/users/adityaxrawal/repos';
    
    const response = await request.get(GITHUB_STATS_ENDPOINT);
    expect([200, 403]).toContain(response.status()); // 403 can happen if rate limited
    
    if (response.status() === 200) {
      const body = await response.json();
      expect(Array.isArray(body)).toBe(true);
    }
  });
});
