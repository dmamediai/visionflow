import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/assets/list
 * List assets with filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const source = searchParams.get('source');
    const sortBy = searchParams.get('sortBy') || 'date';
    const order = searchParams.get('order') || 'desc';
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // In production, query from Subspace Collections
    // For now, return mock assets
    const mockAssets = [
      {
        id: '1',
        name: 'Product Image 1',
        filename: 'product-1.jpg',
        contentType: 'image/jpeg',
        size: 2400000,
        url: 'https://storage.subspace.dev/1',
        type: 'image',
        source: 'generation',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '2',
        name: 'Product Video',
        filename: 'product-demo.mp4',
        contentType: 'video/mp4',
        size: 156800000,
        duration: 30,
        url: 'https://storage.subspace.dev/2',
        type: 'video',
        source: 'generation',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 172800000).toISOString(),
      },
    ];

    return NextResponse.json(
      {
        assets: mockAssets,
        total: mockAssets.length,
        limit,
        offset,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('List assets error:', error);
    return NextResponse.json(
      { error: 'Failed to list assets' },
      { status: 500 }
    );
  }
}
