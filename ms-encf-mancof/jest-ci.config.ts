export default {
  projects: [
    '<rootDir>/apps/http-app/jest.config.ts',
    '<rootDir>/libs/business/jest.config.ts',
    '<rootDir>/libs/gateway/jest.config.ts',
  ],
  preset: "ts-jest",
  clearMocks: true,
  automock: true,
  testEnvironment: 'node',
  moduleFileExtensions: ['js', 'json', 'ts', 'node'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  testPathIgnorePatterns: [
    "test.spec.ts"
  ],
  globalSetup: './test/global-setup.ts',
  "coverageDirectory": "<rootDir>/.tests/coverage",
  "collectCoverage": true,
  "coverageReporters": ["text-summary", "html", "lcovonly", "cobertura"],
  "collectCoverageFrom": [
    "!**/*.(t|j)s",
    "**/*controller.(t|j)s",
    "!**/health/**",
    "!**/auth/**",
    "!**/master-data-tc/**",
    "!**/http.controller.(t|j)s",
    "!**/home.controller.(t|j)s",
    "!**/t24.controller.(t|j)s",
    "!**/test.controller.(t|j)s",
    // "!**/*.dto.ts",
    // "!**/*service.ts",
    // "!**/*manager.ts",
    // '!**/node_modules/**',
    // '!**/coverage/**',
    // "!**/*.module.ts",
    // "!**/*.entity.ts",
    // "!**/*.enum.ts",
    // "!**/config/*",
    // "!**/migrations/*",
    // "!**/index.ts",
    // "!**/*.config.ts",
    // "!**/init/*",
    // "!**/main.ts",
    // "!**/constants.ts",
    // "!**/environments/*",
    // "!**/helpers/**",
    // "!**/logger/**",
    // "!**/interfaces/**",
    // "!**/filters/**",
    // "!**/models/**",
    // "!**/base/**",
    // "!**/interceptor/**",
    // "!**/repl.ts",
    // "!**/*dummy-example*",
    // "!**/business/**/*.(t|j)s",
  ],
  "coverageThreshold": {
    "global": {
      "branch": 70,
      "functions": 70,
      "lines": 70,
      "statement": 70
    }
  },
  "reporters": [
    "default",
    ["jest-junit", {
      "outputDirectory": ".tests",
      "outputName": "junit.xml"
    }],
    ['jest-sonar', {
      "outputDirectory": ".tests",
      "outputName": "test-report.xml",
      "indent": 4
    }]
  ]
};
