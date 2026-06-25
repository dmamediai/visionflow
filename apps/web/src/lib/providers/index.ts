export * from './base';
export * from './openai';
export * from './flux';
export * from './ideogram';
export * from './kling';
export * from './veo';
export * from './seedance';

import { OpenAIImageProvider } from './openai';
import { FluxImageProvider } from './flux';
import { IdeogramImageProvider } from './ideogram';
import { KlingVideoProvider } from './kling';
import { VeoVideoProvider } from './veo';
import { SeedanceVideoProvider } from './seedance';
import { providerRegistry } from './base';

// Provider initialization
export function initializeProviders(config: Record<string, string>): void {
  // Image providers
  if (config.OPENAI_API_KEY) {
    providerRegistry.registerImageProvider(
      new OpenAIImageProvider({ apiKey: config.OPENAI_API_KEY })
    );
  }

  if (config.FLUX_API_KEY) {
    providerRegistry.registerImageProvider(
      new FluxImageProvider({ apiKey: config.FLUX_API_KEY })
    );
  }

  if (config.IDEOGRAM_API_KEY) {
    providerRegistry.registerImageProvider(
      new IdeogramImageProvider({ apiKey: config.IDEOGRAM_API_KEY })
    );
  }

  // Video providers
  if (config.KLING_API_KEY) {
    providerRegistry.registerVideoProvider(
      new KlingVideoProvider({ apiKey: config.KLING_API_KEY })
    );
  }

  if (config.VEO_API_KEY) {
    providerRegistry.registerVideoProvider(
      new VeoVideoProvider({ apiKey: config.VEO_API_KEY })
    );
  }

  if (config.SEEDANCE_API_KEY) {
    providerRegistry.registerVideoProvider(
      new SeedanceVideoProvider({ apiKey: config.SEEDANCE_API_KEY })
    );
  }
}
