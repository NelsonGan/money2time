import { X } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryGrid, type CategoryPickerOption } from '~/components/ui/CategoryGrid';
import { SheetTitleAction } from '~/components/ui/sheet-title-action';
import { Text } from '~/components/ui/text';
import { ThemeModal } from '~/components/ui/theme-modal';
import { useSheetColumnStyle } from '~/hooks/useSheetColumnStyle';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { triggerHaptic } from '~/services/haptics';
import type { Category } from '~/types';

export type { CategoryPickerOption } from '~/components/ui/CategoryGrid';

/**
 * Parents and children in the shape this sheet takes, straight from the
 * categories: each child keeps its own icon. A child whose parent is not in the
 * list is left out.
 */
export function buildCategoryPickerOptions(categories: Category[]): {
  parents: CategoryPickerOption[];
  childByParent: Map<string, CategoryPickerOption[]>;
} {
  const parents: CategoryPickerOption[] = [];
  const childByParent = new Map<string, CategoryPickerOption[]>();
  const parentIds = new Set<string>();
  categories.forEach((category) => {
    if (!category.parentId) {
      parents.push({ id: category.id, name: category.name, icon: category.icon });
      parentIds.add(category.id);
    }
  });
  categories.forEach((category) => {
    if (category.parentId && parentIds.has(category.parentId)) {
      const list = childByParent.get(category.parentId) ?? [];
      list.push({ id: category.id, name: category.name, icon: category.icon });
      childByParent.set(category.parentId, list);
    }
  });
  return { parents, childByParent };
}

interface CategoryPickerSheetBaseProps {
  visible: boolean;
  onClose: () => void;
  parents: CategoryPickerOption[];
  childByParent: Map<string, CategoryPickerOption[]>;
  allowParentSelection?: boolean;
  /** Render as an absolute-fill View instead of a native Modal (for use inside another modal). */
  overlay?: boolean;
}

interface CategoryPickerSheetSingleProps extends CategoryPickerSheetBaseProps {
  selectedCategoryId: string | null;
  onSelect: (categoryId: string) => void;
  selectedCategoryIds?: never;
  onToggleSelect?: never;
}

interface CategoryPickerSheetMultiProps extends CategoryPickerSheetBaseProps {
  selectedCategoryIds: string[];
  onToggleSelect: (categoryId: string) => void;
  /** The most that can be selected, counted in the header. */
  limit?: number;
  /** Optional handler — when provided, renders a "Clear" button in the header while there are selections. */
  onClear?: () => void;
  selectedCategoryId?: never;
  onSelect?: never;
}

export type CategoryPickerSheetProps =
  | CategoryPickerSheetSingleProps
  | CategoryPickerSheetMultiProps;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '75%',
  },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});

export function CategoryPickerSheet(props: CategoryPickerSheetProps) {
  const sheetColumnStyle = useSheetColumnStyle();
  const {
    visible,
    onClose,
    parents,
    childByParent,
    allowParentSelection = false,
    overlay = false,
  } = props;
  const isMultiSelect = 'selectedCategoryIds' in props && props.selectedCategoryIds !== undefined;
  const selectionCount = isMultiSelect
    ? props.selectedCategoryIds.length
    : props.selectedCategoryId
      ? 1
      : 0;

  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  // The bottom inset pads the grid, not the card, so a long list runs to the
  // screen edge and its last row still scrolls clear of the home indicator.
  // Memoized because CategoryGrid is: a fresh object would re-render it on
  // every render of the screen hosting the picker.
  const gridContentStyle = useMemo(
    () => ({ paddingBottom: Math.max(insets.bottom, 16) + 8 }),
    [insets.bottom],
  );

  const { limit } = isMultiSelect ? props : {};
  const handleToggle = (categoryId: string) => {
    if (!isMultiSelect) return;
    if (limit && selectionCount >= limit && !props.selectedCategoryIds.includes(categoryId)) {
      void triggerHaptic('warning');
      return;
    }
    props.onToggleSelect(categoryId);
  };

  const grid = isMultiSelect ? (
    <CategoryGrid
      className="flex-1 px-4"
      contentContainerStyle={gridContentStyle}
      parents={parents}
      childByParent={childByParent}
      allowParentSelection={allowParentSelection}
      selectedCategoryIds={props.selectedCategoryIds}
      onToggleSelect={handleToggle}
    />
  ) : (
    <CategoryGrid
      className="flex-1 px-4"
      contentContainerStyle={gridContentStyle}
      parents={parents}
      childByParent={childByParent}
      allowParentSelection={allowParentSelection}
      selectedCategoryId={props.selectedCategoryId}
      onSelect={props.onSelect}
    />
  );

  const handleClose = () => {
    void triggerHaptic('selection');
    onClose();
  };

  const sheetContent = (
    <Pressable style={styles.backdrop} onPress={handleClose}>
      <Pressable onPress={(e) => e.stopPropagation()} style={[styles.sheet, sheetColumnStyle]}>
        <View className="bg-card rounded-t-[28px] flex-1">
          <View className="px-5 pt-5 pb-5 flex-row items-center gap-2">
            <Text variant="subheading" numberOfLines={1} className="shrink">
              {I18n.t('categories.title')}
            </Text>
            {limit ? (
              <Text variant="caption" tone="muted">{`${selectionCount}/${limit}`}</Text>
            ) : null}
            {isMultiSelect && props.onClear && selectionCount > 0 ? (
              <SheetTitleAction label={I18n.t('common.clear')} onPress={props.onClear} />
            ) : null}
            <View className="flex-1" />
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('common.close')}
              hitSlop={8}
              className="h-9 w-9 rounded-full items-center justify-center bg-secondary/50 active:opacity-70"
            >
              <X size={18} color={themeColors.textMuted} />
            </Pressable>
          </View>
          {grid}
        </View>
      </Pressable>
    </Pressable>
  );

  if (overlay) {
    if (!visible) return null;
    return <View style={styles.absoluteFill}>{sheetContent}</View>;
  }

  return (
    <ThemeModal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      {sheetContent}
    </ThemeModal>
  );
}
