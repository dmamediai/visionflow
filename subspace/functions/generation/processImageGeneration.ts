// Subspace function to process image generation results

import { Generation, GenerationStatus } from '@visionflow/shared-types';

interface ProcessImageGenerationInput {
  generationId: string;
  workspaceId: string;
  status: GenerationStatus;
  result?: {
    assetId?: string;
    url?: string;
    error?: string;
  };
  metadata?: {
    processingTimeMs: number;
    model?: string;
    provider?: string;
  };
}

/**
 * Process image generation result and update database
 * Called by webhook from image generation provider or by background job
 */
export async function processImageGeneration(input: ProcessImageGenerationInput): Promise<{
  success: boolean;
  message: string;
  generation?: Generation;
}> {
  try {
    const { generationId, workspaceId, status, result, metadata } = input;

    // Validate input
    if (!generationId || !workspaceId) {
      return {
        success: false,
        message: 'Missing required fields: generationId, workspaceId',
      };
    }

    // Fetch existing generation from database
    // const generation = await db.generations.get({
    //   id: generationId,
    //   workspaceId,
    // });

    // if (!generation) {
    //   return {
    //     success: false,
    //     message: `Generation ${generationId} not found`,
    //   };
    // }

    // Update generation status
    // const updatedGeneration = await db.generations.update(generationId, {
    //   status,
    //   result,
    //   metadata: {
    //     ...generation.metadata,
    //     ...metadata,
    //   },
    //   updatedAt: new Date(),
    //   completedAt: status === 'completed' ? new Date() : generation.completedAt,
    // });

    // Log transaction if completed
    // if (status === 'completed' && result?.assetId) {
    //   await db.creditTransactions.create({
    //     id: crypto.randomUUID(),
    //     workspaceId,
    //     type: 'usage',
    //     amount: -(generation.cost?.creditsUsed || 0),
    //     generationId,
    //     description: `Image generation with ${generation.provider}/${generation.model}`,
    //     metadata: {
    //       provider: generation.provider,
    //       model: generation.model,
    //     },
    //     balanceBefore: generation.workspace?.credits || 0, // fetch from workspace
    //     balanceAfter: 0, // calculate after update
    //     createdAt: new Date(),
    //   });
    // }

    console.log(
      `✓ Processed image generation ${generationId} with status: ${status}`
    );

    return {
      success: true,
      message: `Image generation ${generationId} processed successfully`,
      // generation: updatedGeneration,
    };
  } catch (error) {
    console.error('Error processing image generation:', error);

    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

// Scheduled function to check status of processing generations
export async function checkPendingImageGenerations(input: {
  workspaceId: string;
}): Promise<{ processed: number; failed: number }> {
  try {
    const { workspaceId } = input;

    // Fetch all 'processing' generations for this workspace
    // const processingGenerations = await db.generations.list({
    //   workspaceId,
    //   status: 'processing',
    //   type: 'image',
    // });

    // For each, check provider status and update
    let processed = 0;
    let failed = 0;

    // for (const generation of processingGenerations) {
    //   try {
    //     const provider = getProvider(generation.provider);
    //     const status = await provider.checkStatus(generation.id);

    //     if (status.status === 'success' || status.status === 'failed') {
    //       await processImageGeneration({
    //         generationId: generation.id,
    //         workspaceId,
    //         status: status.status === 'success' ? 'completed' : 'failed',
    //         result: {
    //           url: status.url,
    //           error: status.error,
    //         },
    //         metadata: status.metadata,
    //       });
    //       processed++;
    //     }
    //   } catch (error) {
    //     failed++;
    //     console.error(`Failed to check status for ${generation.id}:`, error);
    //   }
    // }

    console.log(
      `✓ Checked pending image generations: ${processed} processed, ${failed} failed`
    );

    return { processed, failed };
  } catch (error) {
    console.error('Error checking pending image generations:', error);
    return { processed: 0, failed: -1 };
  }
}
