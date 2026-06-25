import {
  BaseImageProvider,
  GenerationResult,
  ImageGenerationRequest,
  ProviderConfig,
} from './base';

interface OpenAIImageResponse {
  created: number;
  data: Array<{
    url: string;
    b64_json?: string;
  }>;
}

export class OpenAIImageProvider extends BaseImageProvider {
  private readonly baseUrl = 'https://api.openai.com/v1';

  constructor(config: ProviderConfig) {
    super('openai', config);
  }

  async generate(request: ImageGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        model: 'dall-e-3',
        prompt: request.prompt,
        n: 1,
        size: this.mapSize(request.width, request.height),
        quality: 'standard',
        response_format: 'url',
      };

      const response = await fetch(`${this.baseUrl}/images/generations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          id: '',
          status: 'failed',
          error: error.error?.message || 'Failed to generate image',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      const data = (await response.json()) as OpenAIImageResponse;

      return {
        id: `openai-${data.created}`,
        status: 'success',
        url: data.data[0]?.url,
        metadata: {
          width: request.width || 1024,
          height: request.height || 1024,
          processingTimeMs: Date.now() - startTime,
        },
      };
    } catch (error) {
      return {
        id: '',
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: { processingTimeMs: Date.now() - startTime },
      };
    }
  }

  async getAvailableModels(): Promise<string[]> {
    return ['dall-e-3', 'dall-e-2'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      'dall-e-3': {
        name: 'DALL-E 3',
        maxTokens: 4000,
        costPer1kTokens: 0.02,
        sizes: ['1024x1024', '1792x1024', '1024x1792'],
      },
      'dall-e-2': {
        name: 'DALL-E 2',
        costPer1kTokens: 0.016,
        sizes: ['256x256', '512x512', '1024x1024'],
      },
    };
    return models[model] || {};
  }

  private mapSize(width?: number, height?: number): string {
    const w = width || 1024;
    const h = height || 1024;

    if (w === 1024 && h === 1024) return '1024x1024';
    if (w === 1792 && h === 1024) return '1792x1024';
    if (w === 1024 && h === 1792) return '1024x1792';

    return '1024x1024';
  }
}
