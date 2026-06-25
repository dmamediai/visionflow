// Jest configuration for VisionFlow monorepo

module.exports = {
  projects: [
    {
      displayName: 'web',
      testEnvironment: 'jsdom',
      roots: ['<rootDir>/apps/web'],
      testMatch: ['**/__tests__/**/*.test.ts?(x)', '**/?(*.)+(spec|test).ts?(x)'],
      moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
      transform: {
        '^.+\\.tsx?$': ['ts-jest', {
          tsconfig: '<rootDir>/apps/web/tsconfig.json',
        }],
      },
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/apps/web/src/$1',
        '^@visionflow/shared-types$': '<rootDir>/packages/shared-types/src',
        '^@visionflow/shared-utils$': '<rootDir>/packages/shared-utils/src',
      },
      setupFilesAfterEnv: ['<rootDir>/apps/web/jest.setup.ts'],
      collectCoverageFrom: [
        'apps/web/src/**/*.{ts,tsx}',
        '!apps/web/src/**/*.d.ts',
        '!apps/web/src/**/index.{ts,tsx}',
        '!apps/web/src/app/**',
      ],
    },
    {
      displayName: 'mcp-server',
      testEnvironment: 'node',
      roots: ['<rootDir>/apps/mcp-server'],
      testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
      moduleFileExtensions: ['ts', 'js', 'json'],
      transform: {
        '^.+\\.ts$': ['ts-jest', {
          tsconfig: '<rootDir>/apps/mcp-server/tsconfig.json',
        }],
      },
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/apps/mcp-server/src/$1',
      },
      collectCoverageFrom: [
        'apps/mcp-server/src/**/*.ts',
        '!apps/mcp-server/src/**/*.d.ts',
        '!apps/mcp-server/src/index.ts',
      ],
    },
    {
      displayName: 'shared-utils',
      testEnvironment: 'node',
      roots: ['<rootDir>/packages/shared-utils'],
      testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
      moduleFileExtensions: ['ts', 'js', 'json'],
      transform: {
        '^.+\\.ts$': ['ts-jest', {
          tsconfig: '<rootDir>/packages/shared-utils/tsconfig.json',
        }],
      },
      collectCoverageFrom: [
        'packages/shared-utils/src/**/*.ts',
        '!packages/shared-utils/src/**/*.d.ts',
      ],
    },
  ],
  testTimeout: 10000,
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 75,
      lines: 75,
      statements: 75,
    },
  },
  collectCoverageFrom: [
    'apps/*/src/**/*.{ts,tsx}',
    'packages/*/src/**/*.ts',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/dist/**',
  ],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/.next/',
    '/dist/',
    '/build/',
  ],
};
