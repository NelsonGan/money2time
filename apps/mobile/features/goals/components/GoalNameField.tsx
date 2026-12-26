import React from 'react';
import { View } from 'react-native';

import { FormFieldError, type FormValidation, Input } from '~/components/ui';
import { CategoryIconField } from '~/components/ui/CategoryIconField';
import type { CategoryIconPickerSession } from '~/features/settings/lib/categoryIconPickerBridge';
import { I18n } from '~/lib/i18n';

/**
 * Icon and name share a row: the tile is the height of the input shell, and
 * `items-end` lines the two up under the name's label rather than centring the
 * tile against it. Same as the category editor, so the two forms open the same
 * way.
 */
export function GoalNameField({
  name,
  onChangeName,
  icon,
  onChangeIcon,
  onOpenIconPicker,
  inputRef,
  error,
}: {
  name: string;
  onChangeName: (name: string) => void;
  icon: string;
  onChangeIcon: (icon: string) => void;
  /** Left out where the picker cannot open (onboarding): the tile only shows the icon. */
  onOpenIconPicker?: (session: CategoryIconPickerSession) => void;
  inputRef?: ReturnType<FormValidation['field']>;
  error?: string;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-end gap-3">
        <CategoryIconField
          label={null}
          value={icon}
          onChange={onChangeIcon}
          onOpenIconPicker={onOpenIconPicker}
        />
        <View className="flex-1">
          <Input
            ref={inputRef}
            label={I18n.t('goals.name_label')}
            required
            invalid={!!error}
            value={name}
            onChangeText={onChangeName}
            placeholder={I18n.t('goals.name_placeholder')}
          />
        </View>
      </View>
      {/* Under the row, so the icon tile stays level with the field. */}
      <FormFieldError message={error} />
    </View>
  );
}
