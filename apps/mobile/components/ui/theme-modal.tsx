import React from 'react';
import { Modal, type ModalProps, View } from 'react-native';

import { useDeviceLayout } from '~/hooks/useDeviceLayout';
import { useReportOverlay } from '~/hooks/useReportOverlay';
import { useThemeVars } from '~/hooks/useThemeVars';

/**
 * Drop-in replacement for RN Modal that injects the current theme's CSS
 * custom properties via NativeWind `vars()`. Without this, Modals render in a
 * separate native view hierarchy and don't inherit the theme variables set on
 * the root View in App.tsx.
 *
 * On iPad (`wideTabs`) a page sheet is presented as a form sheet, the
 * centred card iPadOS uses for short forms, instead of a sheet nearly as
 * wide as the screen. Phones and the iPhone Duo keep their page sheets.
 *
 * It reports itself while shown (`useReportOverlay`), so a prompt that pushes a
 * route on its own never lands on top of it.
 */
export function ThemeModal({ children, presentationStyle, ...props }: ModalProps) {
  const themeVars = useThemeVars();
  const { wideTabs } = useDeviceLayout();
  // React Native shows a Modal whose `visible` is left out.
  useReportOverlay(props.visible ?? true);
  return (
    <Modal
      {...props}
      presentationStyle={
        wideTabs && presentationStyle === 'pageSheet' ? 'formSheet' : presentationStyle
      }
    >
      <View style={[{ flex: 1 }, themeVars]}>{children}</View>
    </Modal>
  );
}
