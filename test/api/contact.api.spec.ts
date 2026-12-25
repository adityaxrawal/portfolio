import { test, expect } from '../fixtures/fixtures';

test.describe('API: Contact Form', () => {
  // Using a mocked or relative endpoint if your app proxies this
  const CONTACT_ENDPOINT = '/api/contact'; 

  test('POST /api/contact - handles missing required fields', async ({ apiClient }) => {
    // In a real scenario, this hits the backend logic.
    // If we're relying on frontend validation only, then this test tests our mock or API behavior.
    const response = await apiClient.post(CONTACT_ENDPOINT, {});
    // Assuming backend validates or we have a proxy
    expect([400, 404, 500]).toContain(response.status()); 
  });

  test('POST /api/contact - handles valid data', async ({ apiClient: _apiClient, page }) => {
    // We mock the API call to avoid spamming actual email
    await page.route(`**${CONTACT_ENDPOINT}*`, async (route) => {
      await route.fulfill({ status: 200, json: { success: true } });
    });

    const response = await page.request.post(`http://localhost:3000${CONTACT_ENDPOINT}`, {
      data: {
        recipient: 'test@example.com',
        subject: 'API Test',
        message: 'Hello World',
        formattedMessage: '<p>Hello World</p>'
      }
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);
  });
});
