import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  fillAllocations,
  type FilledAllocations,
  isBadAllocation,
  parseAllocationAmount,
} from '~/features/budget/lib/allocationAmount';
import {
  childAllocationExceedsParent,
  computeAllocationRemaining,
  computeChildAllocationGap,
} from '~/features/budget/lib/budgetMath';
import type { Category } from '~/types';
import { normalizeMoneyAmount } from '~/utils/formatters';
import { filledMoney, moneyInputText } from '~/utils/typedAmount';

/** Params for the full-page per-category allocation editor. */
export interface OpenCategoryAllocationParams {
  categoryId: string;
  initialAmounts: Record<string, string>;
  /** The saved amounts among them, which read back exactly while untouched. */
  filled: FilledAllocations;
  remainingExcludingThis: number;
  /** The budget's currency, which the editor's amounts are in. */
  currency: string;
  onDone: (amounts: Record<string, string>) => void;
}

/**
 * Shared draft state for the template and month-budget editors: the total,
 * per-category amount strings, and the derived validation — root allocations
 * must sum exactly to the total, and each parent's subcategory breakdown must
 * not exceed the parent (a partial breakdown leaves the rest on the parent).
 */
export function useAllocationDraft({
  categories,
  initialTotal,
  initialAmounts,
  initialOrder,
  currency,
  onOpenCategoryAllocation,
}: {
  categories: Category[];
  /** The budget's currency code, handed on to the per-category editor. */
  currency: string;
  /** The saved total; null for a new budget. */
  initialTotal: number | null;
  /** Lazy so the seed lines are only flattened once, on first render. */
  initialAmounts: () => Record<string, number>;
  /**
   * Lazy seed of the root-category display order (by id), e.g. an existing
   * template's saved allocation order. Ids not listed here fall in after, in
   * the global category order.
   */
  initialOrder?: () => string[];
  onOpenCategoryAllocation: (params: OpenCategoryAllocationParams) => void;
}) {
  const baseRootCategories = useMemo(
    () => categories.filter((category) => category.type === 'expense' && !category.parentId),
    [categories],
  );

  // The user-controlled order (root category ids). Reordering in the editor
  // updates this, and the saved allocations' sortOrder follows it — so the
  // budget renders in the order the user arranged.
  const [orderedRootIds, setOrderedRootIds] = useState<string[]>(() => initialOrder?.() ?? []);

  // Root categories in the chosen order: placed ids first (in their saved
  // order), then any not-yet-placed categories appended in the global order so
  // a category added after seeding still appears.
  const rootExpenseCategories = useMemo(() => {
    const byId = new Map(baseRootCategories.map((category) => [category.id, category]));
    const ordered: Category[] = [];
    const placed = new Set<string>();
    for (const id of orderedRootIds) {
      const category = byId.get(id);
      if (category && !placed.has(id)) {
        ordered.push(category);
        placed.add(id);
      }
    }
    for (const category of baseRootCategories) {
      if (!placed.has(category.id)) ordered.push(category);
    }
    return ordered;
  }, [baseRootCategories, orderedRootIds]);

  const reorderRootCategories = useCallback((orderedIds: string[]) => {
    setOrderedRootIds(orderedIds);
  }, []);
  const childrenByParent = useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const category of categories) {
      if (category.type !== 'expense' || !category.parentId) continue;
      const list = map.get(category.parentId) ?? [];
      list.push(category);
      map.set(category.parentId, list);
    }
    return map;
  }, [categories]);

  const [filledTotal] = useState(() => filledMoney(initialTotal, currency));
  const [filled] = useState(() => fillAllocations(initialAmounts(), currency));
  const [total, setTotalState] = useState(filledTotal?.text ?? '');
  // Whether the user has typed a total themselves (or one was seeded). Until
  // then the total follows the allocated sum, so filling out category amounts
  // without a budget just builds the budget.
  const [totalTouched, setTotalTouched] = useState(filledTotal !== null);
  const [amounts, setAmounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(Object.entries(filled).map(([id, saved]) => [id, saved?.text ?? ''])),
  );
  const amountOf = useCallback(
    (id: string) => parseAllocationAmount(amounts[id] ?? '', currency, filled[id]),
    [amounts, currency, filled],
  );

  const setTotal = useCallback((next: string) => {
    setTotalTouched(true);
    setTotalState(next);
  }, []);

  // Only root allocations count toward the total; child allocations are a
  // breakdown *within* their parent and are validated per group.
  const rootAllocations = useMemo(
    () =>
      rootExpenseCategories
        .map((category) => ({
          categoryId: category.id,
          amount: amountOf(category.id),
        }))
        .filter((allocation) => allocation.amount > 0),
    [amountOf, rootExpenseCategories],
  );

  const allocatedSum = normalizeMoneyAmount(
    rootAllocations.reduce((sum, allocation) => sum + allocation.amount, 0),
  );

  // A blank/zero total defaults to the allocated sum, so a category-first
  // budget always saves — even if the user typed a total and cleared it.
  // One that is not an amount is missing, not blank: it is asked for again.
  const typedTotal = parseAllocationAmount(total, currency, filledTotal);
  const parsedTotal =
    typedTotal > 0 ? typedTotal : isBadAllocation(total, currency) ? 0 : allocatedSum;

  useEffect(() => {
    if (totalTouched) return;
    setTotalState(allocatedSum > 0 ? moneyInputText(allocatedSum, currency) : '');
  }, [allocatedSum, currency, totalTouched]);

  const remaining = computeAllocationRemaining(parsedTotal, rootAllocations);

  // Parents whose subcategory breakdown exceeds them (gap is negative). A
  // partial breakdown is fine: the unassigned rest stays on the parent line.
  const childGaps = useMemo(() => {
    const gaps = new Map<string, number>();
    for (const allocation of rootAllocations) {
      const children = childrenByParent.get(allocation.categoryId) ?? [];
      if (children.length === 0) continue;
      const childAllocations = children.map((child) => ({
        amount: amountOf(child.id),
      }));
      if (childAllocationExceedsParent(allocation.amount, childAllocations)) {
        gaps.set(
          allocation.categoryId,
          computeChildAllocationGap(allocation.amount, childAllocations),
        );
      }
    }
    return gaps;
  }, [amountOf, childrenByParent, rootAllocations]);

  const allocationsValid =
    parsedTotal > 0 && rootAllocations.length > 0 && remaining === 0 && childGaps.size === 0;

  // Pushes the full-page per-category editor with this category's draft slice;
  // Save there merges the slice back into the shared draft here.
  const openCategoryAllocation = useCallback(
    (categoryId: string) => {
      const initial: Record<string, string> = {
        [categoryId]: amounts[categoryId] ?? '',
      };
      for (const child of childrenByParent.get(categoryId) ?? []) {
        initial[child.id] = amounts[child.id] ?? '';
      }
      onOpenCategoryAllocation({
        categoryId,
        initialAmounts: initial,
        filled,
        remainingExcludingThis: normalizeMoneyAmount(remaining + amountOf(categoryId)),
        currency,
        onDone: (next) => setAmounts((previous) => ({ ...previous, ...next })),
      });
    },
    [amountOf, amounts, childrenByParent, currency, filled, onOpenCategoryAllocation, remaining],
  );

  /** Root allocations plus any child breakdowns (already validated not to exceed their parents). */
  const buildAllocations = useCallback(() => {
    const allocations = [...rootAllocations];
    for (const rootAllocation of rootAllocations) {
      for (const child of childrenByParent.get(rootAllocation.categoryId) ?? []) {
        const amount = amountOf(child.id);
        if (amount > 0) allocations.push({ categoryId: child.id, amount });
      }
    }
    return allocations;
  }, [amountOf, childrenByParent, rootAllocations]);

  return {
    total,
    setTotal,
    filled,
    parsedTotal,
    amounts,
    rootExpenseCategories,
    rootAllocations,
    remaining,
    childGaps,
    allocationsValid,
    openCategoryAllocation,
    reorderRootCategories,
    buildAllocations,
  };
}
