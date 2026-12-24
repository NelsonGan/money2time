/**
 * The searches the What's New card on Settings search types, one after another:
 * the first alias of `id` in the user's language, and the setting it finds. A
 * test runs them through the real search in every language.
 */
export const NEWS_SEARCH_EXAMPLES = [
  {
    id: 'settings.theme',
    label: 'settings.theme',
    path: 'settings.display',
    icon: 'settings/display',
  },
  {
    id: 'appLock',
    label: 'settings.app_lock.title',
    path: 'settings.section_personal',
    icon: 'settings/app-lock',
  },
  {
    id: 'auto_backup.entry_title',
    label: 'auto_backup.entry_title',
    path: 'settings.data_management',
    icon: 'settings/data-management',
  },
] as const;
