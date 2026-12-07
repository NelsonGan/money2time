import type { AlertButton } from 'react-native';

/**
 * The buttons of an alert that offers some choices and then Cancel. Android's
 * alert shows at most three buttons and drops the rest without a word, so a
 * Cancel after three choices would vanish and the prompt could be left only by
 * making a choice. There Cancel is left out once it would be the fourth
 * button: show the alert with `{ cancelable: true }`, so Back or a tap outside
 * closes it instead. iOS shows every button.
 */
export function choiceAlertButtons(
  platform: string,
  choices: readonly AlertButton[],
  cancel: AlertButton,
): AlertButton[] {
  if (platform === 'android' && choices.length >= 3) return [...choices];
  return [...choices, cancel];
}
