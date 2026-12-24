import type { RecurringDetails, RecurringTemplate } from './recurringRuleDraft';

// A recurring rule is made on two pages: its transaction in the transaction
// editor, then when it repeats. What one hands the other rides these
// module-level bridges, as the logo picker's does (subscriptionLogoPickerBridge):
// callbacks cannot be navigation params.

/** To the page of a rule not saved yet, from its transaction. */
export interface NewRecurringRuleSession {
  template: RecurringTemplate;
  /** As they were left, when the user went back to the transaction and came again. */
  details: RecurringDetails;
  onDetailsChange: (details: RecurringDetails) => void;
}

/** To the transaction editor, from the page of a saved rule. */
export interface RecurringTemplateSession {
  template: RecurringTemplate;
  nextRunDate: string;
  onDone: (template: RecurringTemplate) => void;
}

function bridge<T>() {
  let pending: T | null = null;
  return {
    /** Stash the hand-off right before navigating. */
    set: (session: T) => {
      pending = session;
    },
    /** Reads and clears it (null after a cold state restore). */
    consume: (): T | null => {
      const session = pending;
      pending = null;
      return session;
    },
  };
}

export const newRecurringRuleBridge = bridge<NewRecurringRuleSession>();
export const recurringTemplateBridge = bridge<RecurringTemplateSession>();
