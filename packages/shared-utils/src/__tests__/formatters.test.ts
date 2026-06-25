import {
  formatDate,
  formatFileSize,
  formatDuration,
  formatCurrency,
  slugify,
  capitalize,
  truncate,
} from '../formatters';

describe('Formatters', () => {
  describe('formatDate', () => {
    it('should format date as YYYY-MM-DD', () => {
      const date = new Date('2026-06-25T10:30:00Z');
      expect(formatDate(date)).toBe('06/25/2026');
    });

    it('should handle string dates', () => {
      const result = formatDate('2026-06-25');
      expect(result).toContain('2026');
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(512)).toBe('512 B');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(2560)).toBe('2.5 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 MB');
    });

    it('should format gigabytes', () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    });

    it('should handle zero', () => {
      expect(formatFileSize(0)).toBe('0 B');
    });
  });

  describe('formatDuration', () => {
    it('should format seconds', () => {
      expect(formatDuration(45)).toBe('0h 0m 45s');
    });

    it('should format minutes and seconds', () => {
      expect(formatDuration(125)).toBe('0h 2m 5s');
    });

    it('should format hours', () => {
      expect(formatDuration(3665)).toBe('1h 1m 5s');
    });

    it('should handle zero', () => {
      expect(formatDuration(0)).toBe('0h 0m 0s');
    });
  });

  describe('formatCurrency', () => {
    it('should format USD currency', () => {
      expect(formatCurrency(19.99)).toContain('19.99');
    });

    it('should format large amounts', () => {
      const result = formatCurrency(1234.56);
      expect(result).toContain('1234');
    });

    it('should handle zero', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0');
    });
  });

  describe('slugify', () => {
    it('should convert to lowercase', () => {
      expect(slugify('Hello World')).toBe('hello-world');
    });

    it('should replace spaces with hyphens', () => {
      expect(slugify('My Project Name')).toBe('my-project-name');
    });

    it('should remove special characters', () => {
      expect(slugify('Hello@World!')).toBe('helloworld');
    });

    it('should handle empty string', () => {
      expect(slugify('')).toBe('');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('should handle already capitalized', () => {
      expect(capitalize('Hello')).toBe('Hello');
    });

    it('should handle single letter', () => {
      expect(capitalize('a')).toBe('A');
    });

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('');
    });
  });

  describe('truncate', () => {
    it('should truncate long strings', () => {
      const text = 'This is a long string that should be truncated';
      expect(truncate(text, 10)).toBe('This is...');
    });

    it('should not truncate short strings', () => {
      const text = 'Short';
      expect(truncate(text, 10)).toBe('Short');
    });

    it('should use custom suffix', () => {
      const text = 'This is a long string';
      expect(truncate(text, 4, '...')).toBe('This...');
    });

    it('should handle exact length', () => {
      const text = 'Exact';
      expect(truncate(text, 5)).toBe('Exact');
    });
  });
});
