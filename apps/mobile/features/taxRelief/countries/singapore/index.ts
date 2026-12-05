import type { TaxCountryModule } from '../../lib/country';
import { singaporeCore } from './core';
import { SINGAPORE_SETUP_STEPS } from './setup';

/** Singapore (IRAS), for resident individuals. */
export const singapore: TaxCountryModule = {
  ...singaporeCore,
  setupSteps: SINGAPORE_SETUP_STEPS,
};
