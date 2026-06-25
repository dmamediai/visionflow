// Credit system for managing user credits and generation costs

export interface CreditCostConfig {
  imageGeneration: {
    [provider: string]: {
      [model: string]: number; // cost in credits per generation
    };
  };
  videoGeneration: {
    [provider: string]: {
      [model: string]: number; // cost in credits per minute
    };
  };
}

export const DEFAULT_CREDIT_COSTS: CreditCostConfig = {
  imageGeneration: {
    openai: {
      'dall-e-3': 10,
      'dall-e-2': 5,
    },
    flux: {
      'flux-pro-1.0': 3,
      'flux-realism': 3,
    },
    ideogram: {
      'V_2_TURBO': 2,
      V_2: 3,
      'V_1_TURBO': 1,
    },
  },
  videoGeneration: {
    kling: {
      'kling-v1': 5,
      'kling-v1-5': 8,
    },
    veo: {
      'veo-2.0': 15,
      'veo-1.0': 10,
    },
    seedance: {
      'seedance-v2': 6,
      'seedance-v1': 4,
    },
  },
};

export class CreditService {
  private costs: CreditCostConfig;

  constructor(costs: CreditCostConfig = DEFAULT_CREDIT_COSTS) {
    this.costs = costs;
  }

  /**
   * Calculate cost for image generation
   */
  calculateImageGenerationCost(provider: string, model: string): number {
    const providerCosts = this.costs.imageGeneration[provider];
    if (!providerCosts) {
      throw new Error(`Unknown image provider: ${provider}`);
    }

    const cost = providerCosts[model];
    if (cost === undefined) {
      throw new Error(`Unknown image model: ${provider}/${model}`);
    }

    return cost;
  }

  /**
   * Calculate cost for video generation (duration in seconds)
   */
  calculateVideoGenerationCost(provider: string, model: string, durationSeconds: number): number {
    const providerCosts = this.costs.videoGeneration[provider];
    if (!providerCosts) {
      throw new Error(`Unknown video provider: ${provider}`);
    }

    const costPerMinute = providerCosts[model];
    if (costPerMinute === undefined) {
      throw new Error(`Unknown video model: ${provider}/${model}`);
    }

    const durationMinutes = Math.ceil(durationSeconds / 60);
    return costPerMinute * durationMinutes;
  }

  /**
   * Check if user has enough credits
   */
  hasEnoughCredits(currentBalance: number, requiredCredits: number): boolean {
    return currentBalance >= requiredCredits;
  }

  /**
   * Calculate remaining credits after transaction
   */
  calculateRemainingCredits(currentBalance: number, deductedCredits: number): number {
    return Math.max(0, currentBalance - deductedCredits);
  }

  /**
   * Get all available image providers
   */
  getAvailableImageProviders(): string[] {
    return Object.keys(this.costs.imageGeneration);
  }

  /**
   * Get all available video providers
   */
  getAvailableVideoProviders(): string[] {
    return Object.keys(this.costs.videoGeneration);
  }

  /**
   * Get models for a specific image provider
   */
  getImageModels(provider: string): string[] {
    const models = this.costs.imageGeneration[provider];
    if (!models) {
      return [];
    }
    return Object.keys(models);
  }

  /**
   * Get models for a specific video provider
   */
  getVideoModels(provider: string): string[] {
    const models = this.costs.videoGeneration[provider];
    if (!models) {
      return [];
    }
    return Object.keys(models);
  }

  /**
   * Get cost for a specific model
   */
  getImageModelCost(provider: string, model: string): number | null {
    return this.costs.imageGeneration[provider]?.[model] ?? null;
  }

  /**
   * Get cost per minute for video model
   */
  getVideoModelCostPerMinute(provider: string, model: string): number | null {
    return this.costs.videoGeneration[provider]?.[model] ?? null;
  }
}

// Singleton instance
export const creditService = new CreditService();
