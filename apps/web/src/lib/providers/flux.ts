import {
  BaseImageProvider,
  GenerationResult,
  ImageGenerationRequest,
  ProviderConfig,
} from './base';

interface FluxResponse {
  id: string;
  result: {
    image: string;
  };
  error?: string;
}

export class FluxImageProvider extends BaseImageProvider {
  private readonly baseUrl = 'https://api.bfl.ml';

  constructor(config: ProviderConfig) {
    super('flux', config);
  }

  async generate(request: ImageGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        prompt: request.prompt,
        width: request.width || 1024,
        height: request.height || 1024,
        steps: request.steps || 20,
        guidance: request.guidanceScale || 3,
        seed: Math.floor(Math.random() * 1000000),
        output_format: 'jpeg',
      };

      const response = await fetch(`${this.baseUrl}/v1/flux-pro-1.0`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-key': this.config.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          id: '',
          status: 'failed',
          error: error.error || 'Failed to generate image',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      const data = (await response.json()) as FluxResponse;

      if (data.error) {
        return {
          id: '',
          status: 'failed',
          error: data.error,
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      return {
        id: data.id,
        status: 'success',
        url: `data:image/jpeg;base64,${data.result.image}`,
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
    return ['flux-pro-1.0', 'flux-realism'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      'flux-pro-1.0': {
        name: 'Flux Pro 1.0',
        costPer1kTokens: 0.005,
        supportedSizes: ['512x512', '768x768', '1024x1024', '1440x1440'],
      },
      'flux-realism': {
        name: 'Flux Realism',
        costPer1kTokens: 0.005,
        supportedSizes: ['512x512', '768x768', '1024x1024'],
      },
    };
    return models[model] || {};
  }
}
