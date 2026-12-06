import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier/flat';
import globals from 'globals';

export default [
  {
    ignores: ['build/**', '.docusaurus/**', 'node_modules/**', 'docusaurus.config.js'],
  },
  {
    files: ['**/*.{js,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.node,
        ...globals.jquery,
        ...globals.es2017,
        ...globals.browser,
        ...globals.webextensions,
      },
    },
    linterOptions: {
      // ESLint 8 did not report unused disable directives by default; keep that behaviour.
      reportUnusedDisableDirectives: 'off',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
  {
    files: ['**/*.{js,tsx}'],
    ...js.configs.recommended,
  },
  // The typescript-eslint block that carries its own `files` (eslint-recommended overrides) targets TS files only;
  // keep that, narrowed to .tsx, to match the ESLint 8 behaviour.
  ...tsPlugin.configs['flat/recommended'].map((config) => ({ ...config, files: config.files ? ['**/*.tsx'] : ['**/*.{js,tsx}'] })),
  {
    files: ['**/*.{js,tsx}'],
    ...react.configs.flat.recommended,
  },
  {
    files: ['**/*.{js,tsx}'],
    ...react.configs.flat['jsx-runtime'],
  },
  {
    files: ['**/*.{js,tsx}'],
    ...reactHooks.configs['recommended-latest'],
  },
  {
    files: ['**/*.{js,tsx}'],
    ...jsxA11y.flatConfigs.recommended,
  },
  prettier,
  {
    files: ['**/*.{js,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^React$',
        },
      ],
      'react/no-unescaped-entities': 'off',
      'react/prop-types': 'off',
      'no-var': 'error',
      'prefer-template': 'error',
      'comma-dangle': ['error', 'always-multiline'],
      semi: ['error', 'always'],
    },
  },
];
