import type { TaxCountryModule } from '../../lib/country';
import { malaysiaCore } from './core';
import { MALAYSIA_SETUP_STEPS } from './setup';

/** Malaysia in the app: its rules and its setup questions. */
export const malaysia: TaxCountryModule = {
  ...malaysiaCore,
  setupSteps: MALAYSIA_SETUP_STEPS,
};
