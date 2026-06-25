import { ApiResponse, VisionFlowError } from '@visionflow/shared-types';

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  timeout?: number;
  retries?: number;
}

export interface ApiClientConfig {
  baseUrl: string;
  timeout?: number;
  headers?: Record<string, string>;
  apiKey?: string;
}

export class ApiClient {
  private baseUrl: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;
  private apiKey?: string;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl;
    this.timeout = config.timeout || 30000;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...config.headers,
    };
    this.apiKey = config.apiKey;
  }

  private async request<T>(
    url: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const method = config.method || 'GET';
    const headers = {
      ...this.defaultHeaders,
      ...config.headers,
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.timeout || this.timeout);

    try {
      const response = await fetch(fullUrl, {
        method,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new VisionFlowError(
          data.error?.code || 'REQUEST_FAILED',
          data.error?.message || `Request failed with status ${response.status}`,
          response.status,
          data.error?.details
        );
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof VisionFlowError) {
        throw error;
      }

      throw new VisionFlowError(
        'REQUEST_FAILED',
        error instanceof Error ? error.message : 'Request failed',
        500
      );
    }
  }

  async get<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  async post<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: 'POST',
      headers: {
        ...config?.headers,
      },
    });
  }

  async put<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: 'PUT',
      headers: {
        ...config?.headers,
      },
    });
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...config, method: 'DELETE' });
  }

  async patch<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...config,
      method: 'PATCH',
      headers: {
        ...config?.headers,
      },
    });
  }

  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  setHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  setBaseUrl(baseUrl: string): void {
    this.baseUrl = baseUrl;
  }
}

// Factory function for creating API clients
export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClient(config);
}
