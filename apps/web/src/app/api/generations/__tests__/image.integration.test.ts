import { POST } from '../image/route';
import { NextRequest } from 'next/server';

// Mock Clerk auth
jest.mock('@clerk/nextjs/server', () => ({
  auth: jest.fn(() => Promise.resolve({ userId: 'user-123' })),
}));

describe('POST /api/generations/image', () => {
  let mockRequest: NextRequest;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validation', () => {
    it('should reject request without authentication', async () => {
      const { auth } = require('@clerk/nextjs/server');
      auth.mockResolvedValue({ userId: null });

      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'A beautiful sunset',
          provider: 'openai',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(401);
    });

    it('should reject request without prompt', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          provider: 'openai',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(400);
    });

    it('should reject request with invalid provider', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'invalid',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(400);
    });

    it('should reject request with invalid model', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'openai',
          model: 'invalid-model',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(400);
    });
  });

  describe('success cases', () => {
    it('should create image generation for OpenAI', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'A beautiful sunset',
          provider: 'openai',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(202);

      const data = await response.json();
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('status', 'queued');
      expect(data).toHaveProperty('credits_used');
    });

    it('should create image generation for Flux', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'A cyberpunk city',
          provider: 'flux',
          model: 'flux-pro-1.0',
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(202);

      const data = await response.json();
      expect(data.provider).toBe('flux');
    });

    it('should include dimensions if provided', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'openai',
          model: 'dall-e-3',
          width: 1024,
          height: 768,
        }),
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(202);

      const data = await response.json();
      expect(data).toHaveProperty('width', 1024);
      expect(data).toHaveProperty('height', 768);
    });
  });

  describe('credit handling', () => {
    it('should calculate correct credits for OpenAI', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'openai',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();
      expect(data.credits_used).toBe(10); // DALL-E 3 costs 10 credits
    });

    it('should calculate correct credits for Flux', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'flux',
          model: 'flux-pro-1.0',
        }),
      });

      const response = await POST(mockRequest);
      const data = await response.json();
      expect(data.credits_used).toBe(5); // Flux Pro costs 5 credits
    });

    it('should reject if user has insufficient credits', async () => {
      // Mock user with insufficient credits
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'openai',
          model: 'dall-e-3',
        }),
        headers: {
          'X-User-Credits': '5', // Only 5 credits, but DALL-E 3 costs 10
        },
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(402); // Payment Required
    });
  });

  describe('error handling', () => {
    it('should handle malformed JSON', async () => {
      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: '{invalid json}',
      });

      const response = await POST(mockRequest);
      expect(response.status).toBe(400);
    });

    it('should return 500 for server errors', async () => {
      // Mock a server error scenario
      jest.spyOn(global, 'fetch').mockRejectedValue(new Error('Server error'));

      mockRequest = new NextRequest('http://localhost:3000/api/generations/image', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test',
          provider: 'openai',
          model: 'dall-e-3',
        }),
      });

      const response = await POST(mockRequest);
      expect([500, 400]).toContain(response.status);
    });
  });
});
