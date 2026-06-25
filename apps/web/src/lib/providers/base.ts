// Provider base classes and interfaces for AI generation

export interface GenerationRequest {
  prompt: string;
  parameters?: Record<string, unknown>;
}

export interface ImageGenerationRequest extends GenerationRequest {
  width?: number;
  height?: number;
  guidanceScale?: number;
  steps?: number;
  style?: string;
  negativePrompt?: string;
}

export interface VideoGenerationRequest extends GenerationRequest {
  duration?: number;
  aspectRatio?: string;
  fps?: number;
  negativePrompt?: string;
}

export interface GenerationResult {
  id: string;
  status: 'success' | 'failed';
  url?: string;
  urls?: string[];
  error?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    processingTimeMs: number;
  };
}

export interface ProviderConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
  rateLimit?: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
}

export abstract class BaseImageProvider {
  protected config: ProviderConfig;
  protected name: string;

  constructor(name: string, config: ProviderConfig) {
    this.name = name;
    this.config = config;
  }

  abstract generate(request: ImageGenerationRequest): Promise<GenerationResult>;
  abstract getAvailableModels(): Promise<string[]>;
  abstract getModelInfo(model: string): Promise<Record<string, unknown>>;

  getName(): string {
    return this.name;
  }

  getConfig(): ProviderConfig {
    return this.config;
  }
}

export abstract class BaseVideoProvider {
  protected config: ProviderConfig;
  protected name: string;

  constructor(name: string, config: ProviderConfig) {
    this.name = name;
    this.config = config;
  }

  abstract generate(request: VideoGenerationRequest): Promise<GenerationResult>;
  abstract getAvailableModels(): Promise<string[]>;
  abstract getModelInfo(model: string): Promise<Record<string, unknown>>;
  abstract checkStatus(generationId: string): Promise<GenerationResult>;

  getName(): string {
    return this.name;
  }

  getConfig(): ProviderConfig {
    return this.config;
  }
}

// Provider registry
export class ProviderRegistry {
  private imageProviders: Map<string, BaseImageProvider> = new Map();
  private videoProviders: Map<string, BaseVideoProvider> = new Map();

  registerImageProvider(provider: BaseImageProvider): void {
    this.imageProviders.set(provider.getName(), provider);
  }

  registerVideoProvider(provider: BaseVideoProvider): void {
    this.videoProviders.set(provider.getName(), provider);
  }

  getImageProvider(name: string): BaseImageProvider {
    const provider = this.imageProviders.get(name);
    if (!provider) {
      throw new Error(`Image provider '${name}' not found`);
    }
    return provider;
  }

  getVideoProvider(name: string): BaseVideoProvider {
    const provider = this.videoProviders.get(name);
    if (!provider) {
      throw new Error(`Video provider '${name}' not found`);
    }
    return provider;
  }

  getImageProviders(): string[] {
    return Array.from(this.imageProviders.keys());
  }

  getVideoProviders(): string[] {
    return Array.from(this.videoProviders.keys());
  }
}

// Global registry instance
export const providerRegistry = new ProviderRegistry();
