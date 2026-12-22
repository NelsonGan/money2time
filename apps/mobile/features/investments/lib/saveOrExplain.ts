import { Alert } from 'react-native';

import { triggerHaptic } from '~/services/haptics';
import { getErrorMessage } from '~/utils/errorHandling';

/**
 * Runs a save, and says why when it could not be done: an exchange rate or an
 * account can be gone since the form opened. What was typed stays on the form.
 */
export function saveOrExplain(save: () => void) {
  try {
    save();
  } catch (error) {
    void triggerHaptic('error');
    Alert.alert(getErrorMessage(error));
  }
}
