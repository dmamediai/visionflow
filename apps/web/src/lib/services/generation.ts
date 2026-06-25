// Generation service for orchestrating AI generation requests

import { Generation, GenerationStatus } from '@visionflow/shared-types';
import {
  BaseImageProvider,
  BaseVideoProvider,
  ImageGenerationRequest,
  VideoGenerationRequest,
  providerRegistry,
} from '../providers';
import { creditService } from './credit';

export interface GenerationQueueItem {
  id: string;
  workspaceId: string;
  projectId: string;
  type: 'image' | 'video';
  provider: string;
  model: string;
  request: ImageGenerationRequest | VideoGenerationRequest;
  status: GenerationStatus;
  creditsUsed: number;
  createdAt: Date;
  updatedAt: Date;
}

export class GenerationService {
  private queue: Map<string, GenerationQueueItem> = new Map();
  private completedGenerations: Map<string, GenerationQueueItem> = new Map();

  /**
   * Queue an image generation request
   */
  async queueImageGeneration(
    generationId: string,
    workspaceId: string,
    projectId: string,
    provider: string,
    model: string,
    request: ImageGenerationRequest,
    userCredits: number
  ): Promise<{ queued: boolean; creditsUsed: number; message: string }> {
    // Calculate credits needed
    const creditsNeeded = creditService.calculateImageGenerationCost(provider, model);

    // Check if user has enough credits
    if (!creditService.hasEnoughCredits(userCredits, creditsNeeded)) {
      return {
        queued: false,
        creditsUsed: 0,
        message: `Insufficient credits. Required: ${creditsNeeded}, Available: ${userCredits}`,
      };
    }

    // Queue the generation
    const queueItem: GenerationQueueItem = {
      id: generationId,
      workspaceId,
      projectId,
      type: 'image',
      provider,
      model,
      request,
      status: 'queued',
      creditsUsed: creditsNeeded,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.queue.set(generationId, queueItem);

    // Process in background
    this.processImageGeneration(generationId).catch((error) => {
      console.error(`Error processing image generation ${generationId}:`, error);
      const item = this.queue.get(generationId);
      if (item) {
        item.status = 'failed';
        item.updatedAt = new Date();
      }
    });

    return {
      queued: true,
      creditsUsed: creditsNeeded,
      message: 'Image generation queued successfully',
    };
  }

  /**
   * Queue a video generation request
   */
  async queueVideoGeneration(
    generationId: string,
    workspaceId: string,
    projectId: string,
    provider: string,
    model: string,
    request: VideoGenerationRequest,
    userCredits: number
  ): Promise<{ queued: boolean; creditsUsed: number; message: string }> {
    // Calculate credits needed
    const durationSeconds = request.duration || 5;
    const creditsNeeded = creditService.calculateVideoGenerationCost(
      provider,
      model,
      durationSeconds
    );

    // Check if user has enough credits
    if (!creditService.hasEnoughCredits(userCredits, creditsNeeded)) {
      return {
        queued: false,
        creditsUsed: 0,
        message: `Insufficient credits. Required: ${creditsNeeded}, Available: ${userCredits}`,
      };
    }

    // Queue the generation
    const queueItem: GenerationQueueItem = {
      id: generationId,
      workspaceId,
      projectId,
      type: 'video',
      provider,
      model,
      request,
      status: 'queued',
      creditsUsed: creditsNeeded,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.queue.set(generationId, queueItem);

    // Process in background
    this.processVideoGeneration(generationId).catch((error) => {
      console.error(`Error processing video generation ${generationId}:`, error);
      const item = this.queue.get(generationId);
      if (item) {
        item.status = 'failed';
        item.updatedAt = new Date();
      }
    });

    return {
      queued: true,
      creditsUsed: creditsNeeded,
      message: 'Video generation queued successfully',
    };
  }

  /**
   * Process image generation
   */
  private async processImageGeneration(generationId: string): Promise<void> {
    const queueItem = this.queue.get(generationId);
    if (!queueItem || queueItem.type !== 'image') {
      return;
    }

    try {
      queueItem.status = 'processing';
      queueItem.updatedAt = new Date();

      const provider = providerRegistry.getImageProvider(queueItem.provider);
      const result = await provider.generate(queueItem.request as ImageGenerationRequest);

      if (result.status === 'success') {
        queueItem.status = 'completed';
      } else {
        queueItem.status = 'failed';
      }
    } catch (error) {
      queueItem.status = 'failed';
      console.error(`Image generation failed for ${generationId}:`, error);
    } finally {
      queueItem.updatedAt = new Date();
      this.moveToCompleted(generationId);
    }
  }

  /**
   * Process video generation
   */
  private async processVideoGeneration(generationId: string): Promise<void> {
    const queueItem = this.queue.get(generationId);
    if (!queueItem || queueItem.type !== 'video') {
      return;
    }

    try {
      queueItem.status = 'processing';
      queueItem.updatedAt = new Date();

      const provider = providerRegistry.getVideoProvider(queueItem.provider);
      const result = await provider.generate(queueItem.request as VideoGenerationRequest);

      if (result.status === 'success') {
        queueItem.status = 'completed';
      } else {
        queueItem.status = 'failed';
      }
    } catch (error) {
      queueItem.status = 'failed';
      console.error(`Video generation failed for ${generationId}:`, error);
    } finally {
      queueItem.updatedAt = new Date();
      this.moveToCompleted(generationId);
    }
  }

  /**
   * Move completed generation from queue to completed storage
   */
  private moveToCompleted(generationId: string): void {
    const item = this.queue.get(generationId);
    if (item) {
      this.completedGenerations.set(generationId, item);
      this.queue.delete(generationId);
    }
  }

  /**
   * Get generation status
   */
  getGenerationStatus(generationId: string): GenerationStatus | null {
    const queueItem = this.queue.get(generationId) || this.completedGenerations.get(generationId);
    return queueItem?.status || null;
  }

  /**
   * Get queued items count
   */
  getQueuedCount(): number {
    return this.queue.size;
  }

  /**
   * Get active providers
   */
  getActiveProviders(): {
    imageProviders: string[];
    videoProviders: string[];
  } {
    return {
      imageProviders: providerRegistry.getImageProviders(),
      videoProviders: providerRegistry.getVideoProviders(),
    };
  }
}

// Singleton instance
export const generationService = new GenerationService();
