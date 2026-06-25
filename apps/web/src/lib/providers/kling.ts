import {
  BaseVideoProvider,
  GenerationResult,
  VideoGenerationRequest,
  ProviderConfig,
} from './base';

interface KlingResponse {
  id: string;
  status: 'waiting' | 'processing' | 'succeed' | 'failed';
  result?: {
    videos: Array<{
      url: string;
      duration: number;
    }>;
  };
  error?: string;
}

export class KlingVideoProvider extends BaseVideoProvider {
  private readonly baseUrl = 'https://api.kuaishou.com/open/platform';

  constructor(config: ProviderConfig) {
    super('kling', config);
  }

  async generate(request: VideoGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        prompt: request.prompt,
        negative_prompt: request.negativePrompt,
        duration: Math.min(request.duration || 5, 10),
        aspect_ratio: request.aspectRatio || '16:9',
        model: 'kling-v1',
      };

      const response = await fetch(`${this.baseUrl}/video/generation`, {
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
          error: error.error?.message || 'Failed to generate video',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      const data = (await response.json()) as KlingResponse;

      if (data.status === 'failed') {
        return {
          id: '',
          status: 'failed',
          error: data.error || 'Video generation failed',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      return {
        id: data.id,
        status: 'success',
        url: data.result?.videos[0]?.url,
        metadata: {
          duration: data.result?.videos[0]?.duration,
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

  async checkStatus(generationId: string): Promise<GenerationResult> {
    try {
      const response = await fetch(`${this.baseUrl}/video/generation/${generationId}`, {
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
        },
      });

      if (!response.ok) {
        return {
          id: generationId,
          status: 'failed',
          error: 'Failed to check status',
          metadata: { processingTimeMs: 0 },
        };
      }

      const data = (await response.json()) as KlingResponse;

      return {
        id: data.id,
        status: data.status === 'succeed' ? 'success' : 'failed',
        url: data.result?.videos[0]?.url,
        metadata: {
          duration: data.result?.videos[0]?.duration,
          processingTimeMs: 0,
        },
      };
    } catch (error) {
      return {
        id: generationId,
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: { processingTimeMs: 0 },
      };
    }
  }

  async getAvailableModels(): Promise<string[]> {
    return ['kling-v1', 'kling-v1-5'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      'kling-v1': {
        name: 'Kling 1.0',
        maxDuration: 10,
        costPer1Min: 0.05,
        supportedAspectRatios: ['16:9', '9:16', '1:1'],
      },
      'kling-v1-5': {
        name: 'Kling 1.5',
        maxDuration: 10,
        costPer1Min: 0.07,
        supportedAspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4'],
      },
    };
    return models[model] || {};
  }
}
