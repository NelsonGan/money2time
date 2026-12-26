import type { TaxCountryRules } from '../lib/country';
import { australia } from './australia';
import { brazil } from './brazil';
import { canada } from './canada';
import { china } from './china';
import { denmark } from './denmark';
import { france } from './france';
import { germany } from './germany';
import { hongKong } from './hongkong';
import { india } from './india';
import { indonesia } from './indonesia';
import { ireland } from './ireland';
import { italy } from './italy';
import { japan } from './japan';
import { korea } from './korea';
import { malaysiaCore } from './malaysia/core';
import { mexico } from './mexico';
import { netherlands } from './netherlands';
import { newZealand } from './newzealand';
import { norway } from './norway';
import { philippines } from './philippines';
import { poland } from './poland';
import { portugal } from './portugal';
import { singaporeCore } from './singapore/core';
import { spain } from './spain';
import { sweden } from './sweden';
import { taiwan } from './taiwan';
import { thailand } from './thailand';
import { turkiye } from './turkiye';
import { uk } from './uk';
import { ukraine } from './ukraine';
import { usa } from './usa';
import { vietnam } from './vietnam';

/**
 * Every supported country's rules, with no UI: what the Web Dashboard and the
 * tests read. The app's registry (./index.ts) adds each one's setup questions.
 */
export const TAX_COUNTRY_RULES: readonly TaxCountryRules[] = [
  malaysiaCore,
  singaporeCore,
  australia,
  brazil,
  canada,
  china,
  denmark,
  france,
  germany,
  hongKong,
  india,
  indonesia,
  ireland,
  italy,
  japan,
  korea,
  mexico,
  netherlands,
  newZealand,
  norway,
  philippines,
  poland,
  portugal,
  spain,
  sweden,
  taiwan,
  thailand,
  turkiye,
  uk,
  ukraine,
  usa,
  vietnam,
];

export function taxCountryRules(code: string | null | undefined): TaxCountryRules | null {
  return TAX_COUNTRY_RULES.find((country) => country.code === code) ?? null;
}
