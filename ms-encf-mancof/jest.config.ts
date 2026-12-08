import dotenv from 'dotenv';
dotenv.config();

export default {
  projects: [
    '<rootDir>/apps/http-app/jest.config.ts',
    '<rootDir>/libs/business/jest.config.ts',
    '<rootDir>/libs/gateway/jest.config.ts',
  ],
  clearMocks: true,
  automock: true,
  verbose: process.env.ENVIRONMENT == "local",
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.[tj]s$': 'ts-jest',
  },
  testPathIgnorePatterns: [
    "test.spec.ts" // Ignora el archivo de prueba específico
  ],
  globalSetup: './test/global-setup.ts'
};
