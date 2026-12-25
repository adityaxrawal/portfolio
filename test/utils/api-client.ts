import { APIRequestContext } from '@playwright/test';

export class ApiClient {
  private request: APIRequestContext;
  private baseUrl: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    // Assuming API runs on localhost:3000 if not provided
    this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3000';
  }

  private getHeaders(extra: Record<string, string> = {}): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...extra,
    };
  }

  async get(path: string, params?: Record<string, string>) {
    return this.request.get(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
      params,
    });
  }

  async post(path: string, data: unknown) {
    return this.request.post(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  async put(path: string, data: unknown) {
    return this.request.put(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  async patch(path: string, data: unknown) {
    return this.request.patch(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
      data,
    });
  }

  async delete(path: string) {
    return this.request.delete(`${this.baseUrl}${path}`, {
      headers: this.getHeaders(),
    });
  }
}
