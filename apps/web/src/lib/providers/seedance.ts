import {
  BaseVideoProvider,
  GenerationResult,
  VideoGenerationRequest,
  ProviderConfig,
} from './base';

interface SeedanceResponse {
  request_id: string;
  status: 'submitted' | 'processing' | 'succeed' | 'fail';
  data?: {
    video_url: string;
    duration: number;
  };
  error?: string;
}

export class SeedanceVideoProvider extends BaseVideoProvider {
  private readonly baseUrl = 'https://api.seedance.com/api/v1';

  constructor(config: ProviderConfig) {
    super('seedance', config);
  }

  async generate(request: VideoGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        prompt: request.prompt,
        negative_prompt: request.negativePrompt,
        duration: Math.min(request.duration || 5, 15),
        aspect_ratio: request.aspectRatio || '16:9',
        resolution: '720p',
      };

      const response = await fetch(`${this.baseUrl}/video/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': this.config.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        return {
          id: '',
          status: 'failed',
          error: error.error || 'Failed to generate video',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      const data = (await response.json()) as SeedanceResponse;

      if (data.status === 'fail') {
        return {
          id: '',
          status: 'failed',
          error: data.error || 'Video generation failed',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      return {
        id: data.request_id,
        status: data.status === 'succeed' ? 'success' : 'failed',
        url: data.data?.video_url,
        metadata: {
          duration: data.data?.duration,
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
      const response = await fetch(`${this.baseUrl}/video/status/${generationId}`, {
        headers: {
          'X-API-Key': this.config.apiKey,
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

      const data = (await response.json()) as SeedanceResponse;

      return {
        id: data.request_id,
        status: data.status === 'succeed' ? 'success' : 'failed',
        url: data.data?.video_url,
        metadata: {
          duration: data.data?.duration,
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
    return ['seedance-v2', 'seedance-v1'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      'seedance-v2': {
        name: 'Seedance 2.0',
        maxDuration: 15,
        costPer1Min: 0.06,
        supportedAspectRatios: ['16:9', '9:16', '1:1'],
        resolution: ['720p', '1080p'],
      },
      'seedance-v1': {
        name: 'Seedance 1.0',
        maxDuration: 10,
        costPer1Min: 0.04,
        supportedAspectRatios: ['16:9', '1:1'],
        resolution: ['720p'],
      },
    };
    return models[model] || {};
  }
}
