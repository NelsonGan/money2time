/** What the feature steps offer to tap. Everything else is a search or a name away. */

/** Logo ids, the services most people pay for first. */
export const POPULAR_SUBSCRIPTIONS = [
  'global/netflix',
  'global/spotify',
  'global/youtube-premium',
  'global/icloud',
  'global/chatgpt',
  'global/disney-plus',
  'global/google-one',
  'global/canva',
  'global/amazon-prime',
] as const;

/** Item icons, named by `onboarding.items.<key>`. */
export const POPULAR_ITEMS = [
  { iconId: 'smartphone', key: 'phone' },
  { iconId: 'laptop', key: 'laptop' },
  { iconId: 'headphones', key: 'headphones' },
  { iconId: 'smartwatch', key: 'watch' },
  { iconId: 'car', key: 'car' },
  { iconId: 'game-console', key: 'console' },
] as const;

/** Category icons, named by `onboarding.goals.<key>`. */
export const GOAL_IDEAS = [
  { icon: 'coins', key: 'emergency' },
  { icon: 'plane', key: 'holiday' },
  { icon: 'house', key: 'home' },
  { icon: 'car', key: 'car' },
  { icon: 'graduation-cap', key: 'study' },
  { icon: 'laptop', key: 'gadget' },
] as const;
