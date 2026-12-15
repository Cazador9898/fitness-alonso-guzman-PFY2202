import js from '@eslint/js';

// ESLint 9 (flat config): análisis estático del código fuente y pruebas.
// Se omite no-undef por uso de diferentes entornos: navegador, Node, Jest y Cypress.
export default [
  {
    ignores: [
      'node_modules/**', 'dist/**', 'coverage/**',
      'cypress/videos/**', 'cypress/screenshots/**',
    ],
  },
  {
    files: ['src/**/*.{js,jsx}', 'server/**/*.{js,mjs}',
            'scripts/**/*.{js,mjs}', 'tests/**/*.{js,jsx}',
            'cypress/**/*.js', 'cypress.config.cjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-undef': 'off',
      'no-unused-vars': 'off',
      'no-empty': 'off',
      'no-useless-escape': 'off',
    },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
  },
];
