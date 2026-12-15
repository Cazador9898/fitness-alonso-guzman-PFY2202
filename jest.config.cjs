/** La entrega de Semana 8 se evalúa sobre el módulo de Fitness.
 * Los apartados de supermercado/libros/viajes son históricos (Semanas 1 a 7)
 * y conservan sus propias pruebas node:test en tests/*.test.js.
 */
module.exports = {
  testEnvironment: 'jsdom',
  testEnvironmentOptions: { url: 'http://localhost:5173/' },
  testMatch: ['<rootDir>/tests/jest/**/*.test.{js,jsx}'],
  setupFiles: ['<rootDir>/tests/jest/polyfills.cjs'],
  setupFilesAfterEnv: ['<rootDir>/tests/jest/setupTests.js'],
  moduleNameMapper: {
    '^.*config/runtimeEnv\\.js$': '<rootDir>/tests/jest/runtimeEnvMock.js',
    '\\.(css|scss|sass|less|svg)$': '<rootDir>/tests/jest/styleMock.cjs',
  },
  collectCoverage: true,
  collectCoverageFrom: [
    'src/pages/FitnessCatalog.jsx',
    'src/pages/FitnessDetail.jsx',
    'src/components/FitnessUi.jsx',
    'src/context/FitnessContext.jsx',
    'src/services/fitnessApi.js',
    'src/utils/fitness.js',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'html', 'lcov', 'json-summary'],
  coverageThreshold: {
    global: { statements: 70, functions: 70, lines: 70 },
  },
};
