import {
  BaseVideoProvider,
  GenerationResult,
  VideoGenerationRequest,
  ProviderConfig,
} from './base';

interface VeoResponse {
  id: string;
  state: 'QUEUED' | 'GENERATING' | 'GENERATED' | 'FAILED';
  video?: {
    url: string;
    duration: number;
  };
  error?: {
    message: string;
  };
}

export class VeoVideoProvider extends BaseVideoProvider {
  private readonly baseUrl = 'https://api.veo.ai/v1';

  constructor(config: ProviderConfig) {
    super('veo', config);
  }

  async generate(request: VideoGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        prompt: request.prompt,
        negative_prompt: request.negativePrompt,
        duration: Math.min(request.duration || 5, 60),
        aspect_ratio: request.aspectRatio || '16:9',
        fps: request.fps || 24,
      };

      const response = await fetch(`${this.baseUrl}/generate/video`, {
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

      const data = (await response.json()) as VeoResponse;

      if (data.state === 'FAILED') {
        return {
          id: '',
          status: 'failed',
          error: data.error?.message || 'Video generation failed',
          metadata: { processingTimeMs: Date.now() - startTime },
        };
      }

      return {
        id: data.id,
        status: data.state === 'GENERATED' ? 'success' : 'failed',
        url: data.video?.url,
        metadata: {
          duration: data.video?.duration,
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
      const response = await fetch(`${this.baseUrl}/generate/video/${generationId}`, {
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

      const data = (await response.json()) as VeoResponse;

      return {
        id: data.id,
        status: data.state === 'GENERATED' ? 'success' : 'failed',
        url: data.video?.url,
        metadata: {
          duration: data.video?.duration,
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
    return ['veo-2.0', 'veo-1.0'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      'veo-2.0': {
        name: 'Veo 2.0',
        maxDuration: 60,
        costPer1Min: 0.12,
        supportedAspectRatios: ['16:9', '9:16', '1:1', '4:3', '3:4'],
      },
      'veo-1.0': {
        name: 'Veo 1.0',
        maxDuration: 30,
        costPer1Min: 0.08,
        supportedAspectRatios: ['16:9', '1:1'],
      },
    };
    return models[model] || {};
  }
}
