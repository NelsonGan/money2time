// The assistant eval (run.eval.ts) talks to a real model, so it runs only on
// request (`pnpm assistant:eval`), never with the unit tests.
const base = require('../../jest.config.js');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  rootDir: '../..',
  roots: ['<rootDir>/scripts/assistant-eval'],
  testMatch: ['**/*.eval.ts'],
  // The real English copy, for the page questions the eval asks.
  moduleNameMapper: {
    ...base.moduleNameMapper,
    '^~/lib/i18n$': '<rootDir>/scripts/assistant-eval/i18n.ts',
  },
};
