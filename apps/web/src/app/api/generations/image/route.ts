import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { ImageGenerationInput, ValidationError } from '@visionflow/shared-types';
import { imageGenerationSchema } from '@visionflow/shared-utils';
import { generationService, creditService } from '@/lib/services';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const { userId, sessionId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'User not authenticated' } },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();

    const validationResult = imageGenerationSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request parameters',
            details: validationResult.error.errors,
          },
        },
        { status: 400 }
      );
    }

    const input: ImageGenerationInput = validationResult.data;

    // TODO: Verify user has access to project
    // const project = await db.projects.get(input.projectId);
    // if (!project || project.workspaceId !== userWorkspaceId) {
    //   return NextResponse.json(
    //     { error: { code: 'FORBIDDEN', message: 'Access denied' } },
    //     { status: 403 }
    //   );
    // }

    // TODO: Get user's current credit balance
    // const workspace = await db.workspaces.get(project.workspaceId);
    // const credits = workspace.credits || 0;

    const mockCredits = 1000; // Replace with real data

    // Determine provider and model
    const provider = input.model?.includes('dall-e')
      ? 'openai'
      : input.model?.includes('flux')
        ? 'flux'
        : 'ideogram';

    const model = input.model || 'dall-e-3';

    // Calculate credits needed
    let creditsNeeded = 0;
    try {
      creditsNeeded = creditService.calculateImageGenerationCost(provider, model);
    } catch (error) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_MODEL',
            message: error instanceof Error ? error.message : 'Invalid model',
          },
        },
        { status: 400 }
      );
    }

    // Check if user has enough credits
    if (!creditService.hasEnoughCredits(mockCredits, creditsNeeded)) {
      return NextResponse.json(
        {
          error: {
            code: 'INSUFFICIENT_CREDITS',
            message: `Insufficient credits. Required: ${creditsNeeded}, Available: ${mockCredits}`,
          },
        },
        { status: 402 }
      );
    }

    // Create generation ID
    const generationId = uuidv4();

    // Queue generation
    const result = await generationService.queueImageGeneration(
      generationId,
      'workspace-id', // TODO: Replace with real workspace ID
      input.projectId,
      provider,
      model,
      {
        prompt: input.prompt,
        width: input.width,
        height: input.height,
        guidanceScale: input.guidanceScale,
        steps: input.steps,
      },
      mockCredits
    );

    if (!result.queued) {
      return NextResponse.json(
        { error: { code: 'GENERATION_FAILED', message: result.message } },
        { status: 400 }
      );
    }

    // TODO: Create generation record in database
    // const generation = await db.generations.create({
    //   id: generationId,
    //   workspaceId: workspace.id,
    //   projectId: input.projectId,
    //   type: 'image',
    //   provider,
    //   model,
    //   prompt: input.prompt,
    //   parameters: {
    //     width: input.width,
    //     height: input.height,
    //     guidanceScale: input.guidanceScale,
    //     steps: input.steps,
    //   },
    //   status: 'queued',
    //   cost: {
    //     providerCost: 0.01,
    //     creditsUsed: creditsNeeded,
    //   },
    //   createdBy: userId,
    //   createdAt: new Date(),
    //   updatedAt: new Date(),
    // });

    return NextResponse.json(
      {
        data: {
          id: generationId,
          status: 'queued',
          provider,
          model,
          prompt: input.prompt,
          cost: {
            creditsUsed: creditsNeeded,
          },
        },
      },
      { status: 202 }
    );
  } catch (error) {
    console.error('Error in image generation endpoint:', error);

    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message: error instanceof Error ? error.message : 'An error occurred',
        },
      },
      { status: 500 }
    );
  }
}
