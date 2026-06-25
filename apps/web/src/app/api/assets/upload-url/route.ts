import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * POST /api/assets/upload-url
 * Request a presigned upload URL for S3-compatible storage
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      filename,
      contentType,
      fileSize,
      workspaceId,
      projectId,
    } = body;

    // Validation
    if (!filename || !contentType || !fileSize || !workspaceId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (fileSize > 500 * 1024 * 1024) {
      // 500MB max
      return NextResponse.json(
        { error: 'File too large. Maximum 500MB allowed' },
        { status: 413 }
      );
    }

    // Generate unique asset ID and storage key
    const assetId = crypto.randomUUID();
    const timestamp = Date.now();
    const storageKey = `${workspaceId}/${projectId || 'shared'}/${timestamp}-${filename}`;

    // In production, generate actual presigned URL from Subspace Storage
    // For now, return mock presigned URL
    const uploadUrl = `${process.env.NEXT_PUBLIC_STORAGE_URL || 'https://storage.subspace.dev'}/upload/${assetId}`;

    return NextResponse.json(
      {
        uploadUrl,
        assetId,
        storageKey,
        expiresIn: 3600, // 1 hour
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload URL error:', error);
    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    );
  }
}
