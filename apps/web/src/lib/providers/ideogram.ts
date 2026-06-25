import {
  BaseImageProvider,
  GenerationResult,
  ImageGenerationRequest,
  ProviderConfig,
} from './base';

interface IdeogramResponse {
  data: Array<{
    url: string;
    id: string;
  }>;
  request_id: string;
}

export class IdeogramImageProvider extends BaseImageProvider {
  private readonly baseUrl = 'https://api.ideogram.ai/generate';

  constructor(config: ProviderConfig) {
    super('ideogram', config);
  }

  async generate(request: ImageGenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      const payload = {
        image_request: {
          prompt: request.prompt,
          aspect_ratio: this.mapAspectRatio(request.width, request.height),
          model: 'V_2_TURBO',
          magic_prompt_option: 'AUTO',
          quality: 'HIGH',
          style_type: request.style || 'GENERAL',
          negative_prompt: request.negativePrompt,
        },
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Api-Key': this.config.apiKey,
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

      const data = (await response.json()) as IdeogramResponse;

      return {
        id: data.request_id,
        status: 'success',
        urls: data.data.map((img) => img.url),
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
    return ['V_2_TURBO', 'V_2', 'V_1_TURBO'];
  }

  async getModelInfo(model: string): Promise<Record<string, unknown>> {
    const models: Record<string, Record<string, unknown>> = {
      V_2_TURBO: {
        name: 'Ideogram 2.0 Turbo',
        costPer1kTokens: 0.002,
        styles: ['GENERAL', 'REALISTIC', 'ILLUSTRATION', 'COMIC'],
      },
      V_2: {
        name: 'Ideogram 2.0',
        costPer1kTokens: 0.004,
        styles: ['GENERAL', 'REALISTIC', 'ILLUSTRATION', 'COMIC'],
      },
      V_1_TURBO: {
        name: 'Ideogram 1.0 Turbo',
        costPer1kTokens: 0.001,
        styles: ['GENERAL'],
      },
    };
    return models[model] || {};
  }

  private mapAspectRatio(width?: number, height?: number): string {
    const w = width || 1024;
    const h = height || 1024;
    const ratio = w / h;

    if (Math.abs(ratio - 1) < 0.1) return 'SQUARE';
    if (Math.abs(ratio - 16 / 9) < 0.1) return 'LANDSCAPE';
    if (Math.abs(ratio - 9 / 16) < 0.1) return 'PORTRAIT';
    if (Math.abs(ratio - 4 / 3) < 0.1) return 'LANDSCAPE_4_3';
    if (Math.abs(ratio - 3 / 4) < 0.1) return 'PORTRAIT_3_4';

    return 'SQUARE';
  }
}
