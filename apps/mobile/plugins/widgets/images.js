/**
 * The pictures that ship inside the widgets, by the name they are drawn under:
 * the ones a widget always draws itself, and the ones in the gallery's sample
 * (sample.json), which shows before the app is first opened. The user's own
 * category icons, logos and photos are not here: the app writes those as files
 * (services/widgetArtwork.native.ts).
 *
 * Read at prebuild, and hashed into the native fingerprint by
 * hot-updater.config.ts.
 */
module.exports = {
  'app-logo.png': 'assets/app-icons/classic/icon-light.png',

  'add-keypad.png': 'assets/clay-icons/entry/keypad.png',
  'add-scan-receipt.png': 'assets/clay-icons/entry/scan-receipt.png',
  'add-mic.png': 'assets/clay-icons/entry/mic.png',
  'add-split-notes.png': 'assets/clay-icons/entry/split-notes.png',

  'setup-budget.png': 'assets/clay-icons/settings/budget.png',
  'setup-goal.png': 'assets/clay-icons/status/goal-target.png',
  'setup-hourly-value.png': 'assets/clay-icons/settings/hourly-value.png',
  'setup-recurring.png': 'assets/clay-icons/settings/recurring.png',

  'chick-relaxing.png': 'assets/mascots/relaxing.png',
  'chick-happy.png': 'assets/mascots/happy.png',
  'chick-shocked.png': 'assets/mascots/shocked.png',
  'chick-sleeping.png': 'assets/mascots/sleeping.png',

  'icon-meal.png': 'assets/icon-packs/default/Food and drink/meal.png',
  'icon-grocery-basket.png': 'assets/icon-packs/default/Food and drink/grocery-basket.png',
  'icon-coffee.png': 'assets/icon-packs/default/Food and drink/coffee.png',
  'icon-car.png': 'assets/icon-packs/default/Transport/car.png',
  'icon-shopping-bag.png': 'assets/icon-packs/default/Shopping/shopping-bag.png',
  'icon-cinema.png': 'assets/icon-packs/default/Leisure/cinema.png',
  'icon-pills.png': 'assets/icon-packs/default/Health/pills.png',
  'logo-global-spotify.png': 'assets/subscription-logos/global/spotify.png',
  'logo-global-icloud.png': 'assets/subscription-logos/global/icloud.png',
  'logo-global-netflix.png': 'assets/subscription-logos/global/netflix.png',
  'logo-global-youtube-premium.png': 'assets/subscription-logos/global/youtube-premium.png',
  'logo-global-duolingo.png': 'assets/subscription-logos/global/duolingo.png',
  'cover-sample-goal-japan.jpg': 'assets/news/goal-cover-japan.jpg',
};
