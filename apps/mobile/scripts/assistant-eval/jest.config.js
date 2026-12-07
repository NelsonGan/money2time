// The assistant eval (run.eval.ts) talks to a real model, so it runs only on
// request (`pnpm assistant:eval`), never with the unit tests.
const base = require('../../jest.config.js');

/** @type {import('jest').Config} */
module.exports = {
  ...base,
  rootDir: '../..',
  roots: ['<rootDir>/scripts/assistant-eval'],
  testMatch: ['**/*.eval.ts'],
};
