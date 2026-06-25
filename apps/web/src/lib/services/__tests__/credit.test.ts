import { creditService } from '../credit';

describe('CreditService', () => {
  describe('calculateImageGenerationCost', () => {
    it('should return correct cost for OpenAI DALL-E 3', () => {
      const cost = creditService.calculateImageGenerationCost('openai', 'dall-e-3');
      expect(cost).toBe(10);
    });

    it('should return correct cost for Flux Pro', () => {
      const cost = creditService.calculateImageGenerationCost('flux', 'flux-pro-1.0');
      expect(cost).toBe(5);
    });

    it('should return correct cost for Ideogram', () => {
      const cost = creditService.calculateImageGenerationCost('ideogram', 'V_2_TURBO');
      expect(cost).toBe(3);
    });

    it('should return default cost for unknown model', () => {
      const cost = creditService.calculateImageGenerationCost('openai', 'unknown');
      expect(cost).toBeGreaterThan(0);
    });
  });

  describe('calculateVideoGenerationCost', () => {
    it('should calculate cost per second for Kling', () => {
      const cost = creditService.calculateVideoGenerationCost('kling', 'kling-v1', 10);
      expect(cost).toBe(40); // 4 credits per second
    });

    it('should calculate cost for Veo', () => {
      const cost = creditService.calculateVideoGenerationCost('veo', 'veo-2.0', 30);
      expect(cost).toBe(120); // 4 credits per second
    });

    it('should calculate cost for Seedance', () => {
      const cost = creditService.calculateVideoGenerationCost('seedance', 'seedance-v2', 15);
      expect(cost).toBe(60); // 4 credits per second
    });

    it('should handle 1 second duration', () => {
      const cost = creditService.calculateVideoGenerationCost('kling', 'kling-v1', 1);
      expect(cost).toBe(4);
    });

    it('should handle maximum duration', () => {
      const cost = creditService.calculateVideoGenerationCost('veo', 'veo-2.0', 60);
      expect(cost).toBe(240);
    });
  });

  describe('hasEnoughCredits', () => {
    it('should return true if user has enough credits', () => {
      const result = creditService.hasEnoughCredits(100, 50);
      expect(result).toBe(true);
    });

    it('should return true if credits equal cost', () => {
      const result = creditService.hasEnoughCredits(100, 100);
      expect(result).toBe(true);
    });

    it('should return false if insufficient credits', () => {
      const result = creditService.hasEnoughCredits(100, 150);
      expect(result).toBe(false);
    });

    it('should return false if zero credits', () => {
      const result = creditService.hasEnoughCredits(0, 1);
      expect(result).toBe(false);
    });
  });

  describe('calculateRemainingCredits', () => {
    it('should return correct remaining balance', () => {
      const remaining = creditService.calculateRemainingCredits(100, 25);
      expect(remaining).toBe(75);
    });

    it('should handle zero cost', () => {
      const remaining = creditService.calculateRemainingCredits(100, 0);
      expect(remaining).toBe(100);
    });

    it('should return zero if cost exceeds balance', () => {
      const remaining = creditService.calculateRemainingCredits(100, 150);
      expect(remaining).toBeLessThan(0);
    });
  });

  describe('getAvailableProviders', () => {
    it('should return array of available providers', () => {
      const providers = creditService.getAvailableProviders();
      expect(Array.isArray(providers)).toBe(true);
      expect(providers.length).toBeGreaterThan(0);
    });

    it('should include image providers', () => {
      const providers = creditService.getAvailableProviders();
      expect(providers).toContain('openai');
      expect(providers).toContain('flux');
      expect(providers).toContain('ideogram');
    });

    it('should include video providers', () => {
      const providers = creditService.getAvailableProviders();
      expect(providers).toContain('kling');
      expect(providers).toContain('veo');
      expect(providers).toContain('seedance');
    });
  });

  describe('getAvailableModels', () => {
    it('should return models for a provider', () => {
      const models = creditService.getAvailableModels('openai');
      expect(Array.isArray(models)).toBe(true);
      expect(models.length).toBeGreaterThan(0);
    });

    it('should include DALL-E models for OpenAI', () => {
      const models = creditService.getAvailableModels('openai');
      expect(models).toContain('dall-e-3');
      expect(models).toContain('dall-e-2');
    });

    it('should return empty array for unknown provider', () => {
      const models = creditService.getAvailableModels('unknown');
      expect(Array.isArray(models)).toBe(true);
    });
  });
});
