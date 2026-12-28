export const SPENDING_CHOICE_PREFIX = 'spending_choice:';

/**
 * The `sync_state` key that marks a group member's choice to keep their own
 * spending private (`album_members.hide_own_spending`) as made on this phone
 * and not sent yet. A member's row goes up whole, so without it a rename would
 * send an old choice over a newer one made on the website or another phone.
 */
export const spendingChoiceKey = (memberId: string) => `${SPENDING_CHOICE_PREFIX}${memberId}`;
