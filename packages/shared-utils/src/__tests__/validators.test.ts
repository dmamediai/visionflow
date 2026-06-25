import {
  createProjectSchema,
  imageGenerationSchema,
  videoGenerationSchema,
  paginationSchema,
} from '../validators';

describe('Validators', () => {
  describe('createProjectSchema', () => {
    it('should validate a valid project', () => {
      const data = {
        name: 'Test Project',
        description: 'A test project',
      };
      expect(() => createProjectSchema.parse(data)).not.toThrow();
    });

    it('should fail without a name', () => {
      const data = { description: 'No name' };
      expect(() => createProjectSchema.parse(data)).toThrow();
    });

    it('should fail if name is too long', () => {
      const data = {
        name: 'a'.repeat(101),
      };
      expect(() => createProjectSchema.parse(data)).toThrow();
    });

    it('should accept optional description', () => {
      const data = { name: 'Project' };
      const result = createProjectSchema.parse(data);
      expect(result.name).toBe('Project');
      expect(result.description).toBeUndefined();
    });
  });

  describe('imageGenerationSchema', () => {
    it('should validate a valid image generation request', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'A beautiful sunset',
        provider: 'openai',
        model: 'dall-e-3',
      };
      expect(() => imageGenerationSchema.parse(data)).not.toThrow();
    });

    it('should fail without a prompt', () => {
      const data = {
        projectId: 'proj_123',
        provider: 'openai',
        model: 'dall-e-3',
      };
      expect(() => imageGenerationSchema.parse(data)).toThrow();
    });

    it('should fail with invalid provider', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'Test',
        provider: 'invalid',
        model: 'dall-e-3',
      };
      expect(() => imageGenerationSchema.parse(data)).toThrow();
    });

    it('should accept optional width/height', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'Test',
        provider: 'openai',
        model: 'dall-e-3',
        width: 1024,
        height: 768,
      };
      const result = imageGenerationSchema.parse(data);
      expect(result.width).toBe(1024);
      expect(result.height).toBe(768);
    });
  });

  describe('videoGenerationSchema', () => {
    it('should validate a valid video generation request', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'A cinematic scene',
        provider: 'kling',
        model: 'kling-v1',
        duration: 10,
      };
      expect(() => videoGenerationSchema.parse(data)).not.toThrow();
    });

    it('should fail if duration exceeds max', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'Test',
        provider: 'kling',
        model: 'kling-v1',
        duration: 100,
      };
      expect(() => videoGenerationSchema.parse(data)).toThrow();
    });

    it('should fail if duration is 0', () => {
      const data = {
        projectId: 'proj_123',
        prompt: 'Test',
        provider: 'kling',
        model: 'kling-v1',
        duration: 0,
      };
      expect(() => videoGenerationSchema.parse(data)).toThrow();
    });
  });

  describe('paginationSchema', () => {
    it('should validate valid pagination params', () => {
      const data = { limit: 20, offset: 0 };
      const result = paginationSchema.parse(data);
      expect(result.limit).toBe(20);
      expect(result.offset).toBe(0);
    });

    it('should use defaults if not provided', () => {
      const data = {};
      const result = paginationSchema.parse(data);
      expect(result.limit).toBe(20);
      expect(result.offset).toBe(0);
    });

    it('should fail if limit exceeds max', () => {
      const data = { limit: 1000 };
      expect(() => paginationSchema.parse(data)).toThrow();
    });

    it('should fail if offset is negative', () => {
      const data = { offset: -1 };
      expect(() => paginationSchema.parse(data)).toThrow();
    });
  });
});
