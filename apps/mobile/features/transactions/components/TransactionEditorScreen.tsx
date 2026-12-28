import { useNavigation, usePreventRemove } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  ArrowLeftRight,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Coins,
  CreditCard,
  FileText,
  Images,
  Layers,
  Pencil,
  Receipt,
  ReceiptText,
  Settings2,
  SplitSquareHorizontal,
  Trash2,
  UsersRound,
} from 'lucide-react-native';
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  type GestureResponderEvent,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Switch,
  TextInput,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import PagerView, { type PagerViewOnPageSelectedEvent } from 'react-native-pager-view';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { DatePickerModal } from '~/components/datePicker';
import { AppErrorBoundary } from '~/components/feedback/AppErrorBoundary';
import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import {
  AccountLogo,
  type AccountPickerChoice,
  AccountPickerSheet,
  CategoryEmoji,
  CategoryGrid,
  CategoryPickerSheet,
  CurrencyPickerSheet,
  Text,
} from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { ReceiptThumbnailStrip } from '~/components/ui/ReceiptThumbnailStrip';
import { SentimentIcon } from '~/components/ui/SentimentIcons';
import { SINGLE_LINE_TEXT_INPUT_STYLE } from '~/components/ui/textInputStyles';
import { ThemeModal } from '~/components/ui/theme-modal';
import { PRO_LIMITS } from '~/constants/proLimits';
import { useApp, useTransferFeeIndex } from '~/context/AppContext';
import { useSetSplitBillSession } from '~/context/SplitBillSession';
import { useIsFlatIcons } from '~/context/ThemeContext';
import {
  type AlbumCategoryDef,
  albumCategoryForCategory,
  albumCategoryForText,
  albumCategoryId,
  albumCategoryKeyOfId,
  albumCategoryPickerList,
  personalCategoryFor,
} from '~/features/albums/lib/albumCategories';
import { albumRatesInto } from '~/features/albums/lib/albumRates';
import {
  describeInstalmentChoice,
  type InstalmentChoice,
  type InstalmentDraft,
  InstalmentSheet,
} from '~/features/instalments/components/InstalmentSheet';
import { formatPlanDay } from '~/features/instalments/lib/format';
import {
  canSplitInstalments,
  computeInstalmentFee,
  isRegularAmountValid,
} from '~/features/instalments/lib/instalmentPlan';
import { NOT_TRACKED, notTrackedChoice } from '~/features/investments/components/InvestmentFields';
import { soloAccountIds } from '~/features/investments/lib/soloInvestments';
import { PlacePickerSheet, type PlaceSource } from '~/features/places/components/PlacePickerSheet';
import { useCurrentPlace } from '~/features/places/hooks/useCurrentPlace';
import { toTransactionLocation } from '~/features/places/lib/placeLocation';
import { untrackedTargets } from '~/features/settings/lib/recurringContributions';
import { selfMemberIdFor } from '~/features/sharedLedgers/lib/entryStamp';
import { useOpenLedgerPeople } from '~/features/sharedLedgers/lib/ledgerPeople';
import {
  NumpadPanel,
  ReceiptViewerModal,
  type SplitDraft,
  splitsHelpers,
  TransferFxModal,
} from '~/features/transactions/components/editor';
import {
  evaluateExpression,
  formatMoney,
} from '~/features/transactions/components/editor/calculatorEngine';
import {
  TransactionOptionsCard,
  type TransferReportingChoice,
  TransferReportingChoices,
} from '~/features/transactions/components/editor/TransactionOptionsCard';
import { TransferFeeSheet } from '~/features/transactions/components/editor/TransferFeeSheet';
import { PersonAvatar } from '~/features/transactions/components/PersonAvatar';
import { TagPicker } from '~/features/transactions/components/TagPicker';
import { debtPartyKey } from '~/features/transactions/lib/debtParty';
import {
  pickDefaultAccountId,
  pickPaybackAccountId,
} from '~/features/transactions/lib/entryDefaults';
import { resolveNoteChange } from '~/features/transactions/lib/noteSuggestionPick';
import {
  appendReceipts,
  pendingReceiptCount,
  receiptPickLimit,
  receiptsDroppedByChange,
  receiptsToDeleteOnDiscard,
  receiptsToDeleteOnSave,
  removeReceiptAt,
  replaceReceiptAt,
} from '~/features/transactions/lib/receiptDraft';
import { draftPayer } from '~/features/transactions/lib/splitPayer';
import {
  confirmsSplitBeforeAdd,
  resolveSplitSaveRoute,
} from '~/features/transactions/lib/splitSaveRoute';
import {
  canChargeTransferFee,
  defaultTransferFeeCategoryId,
  type TransferFeeDraft,
} from '~/features/transactions/lib/transferFee';
import { resolveBucketCategoryIds } from '~/features/transactions/utils/categoryKeywords';
import { offscreenPageLimitFor, usePagerTabSync } from '~/hooks/usePagerTabSync';
import { useProGate } from '~/hooks/useProGate';
import { useSelfPerson } from '~/hooks/useSelfPerson';
import { useStableSafeAreaInsets } from '~/hooks/useStableSafeAreaInsets';
import { useThemeColors } from '~/hooks/useThemeColors';
import { getActiveLedgerId } from '~/lib/db/ledgerScope';
import { I18n } from '~/lib/i18n';
import { mostToTransferOut } from '~/lib/repositories/investmentTransfers';
import type { CreateTransactionInput } from '~/lib/repositories/transactionsRepository';
import {
  getDistinctNotesSuggestions,
  getLatestTransactionFieldsByNote,
} from '~/lib/repositories/transactionsRepository';
import type { RootStackParamList } from '~/navigation/rootStack';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import { deleteReceiptImage, getReceiptUri, saveReceiptImage } from '~/services/userAssets';
import {
  type Category,
  type InvestmentHolding,
  NO_TRANSACTION_LOCATION,
  type TransactionLocation,
  type TransactionSentiment,
  type TransactionType,
} from '~/types';
import { cn } from '~/utils';
import { resolveCategoryIcon } from '~/utils/categoryIcons';
import {
  convert,
  currencySymbolForCode,
  formatEditableFxValue,
  rateFromReportingAmount,
  reportingAmountFromRate,
} from '~/utils/currency';
import { getErrorMessage } from '~/utils/errorHandling';
import {
  amountToHoursByRate,
  dayKeyFromDateLocal,
  dayKeyFromIsoLocal,
  formatAmount,
  formatHours,
  formatTimeOfDay,
  normalizeMoneyAmount,
} from '~/utils/formatters';
import { newId } from '~/utils/id';
import { runAfterInteractions, runAfterInteractionsCapped } from '~/utils/interactions';
import { perfInteraction } from '~/utils/perfTrace';
import { editorViewfinderHeight } from '~/utils/receiptCameraSize';
import { allReceipts, splitReceipts } from '~/utils/receiptList';
import { storedDateAtMinutes, storedDateNow } from '~/utils/transactionDate';

type ActiveField =
  | 'amount'
  | 'date'
  | 'account'
  | 'fromAccount'
  | 'toAccount'
  | 'category'
  | 'note'
  | null;

type TypeCardOption = {
  value: TransactionType;
  label: string;
};

// Stable no-op for read-only (inactive) pager pages' category grids.
const noopCategorySelect = () => {};

// Empty margin kept below the handle when the numpad is collapsed (the visible
// gap between the card/handle and the screen edge).
const COLLAPSE_PEEK = 20;
// Height of the save-button row (h-12 button = 48 + pt-2 = 8), used to estimate
// the collapse offset before the real layout is measured.
const NUMPAD_SAVE_ROW_HEIGHT = 56;
const numpadBodyHeightFor = (windowHeight: number) =>
  Math.round(Math.min(224, Math.max(168, windowHeight * 0.24)));
// Bottom inset below the save button; the extra 26 keeps breathing room and
// counts toward the below-note height so the keyboard lift stays small.
const numpadFooterPadFor = (safeAreaBottom: number) => Math.max(safeAreaBottom - 12, 6) + 26;
// Distance from the bottom of the amount/note card to the top of the collapsible
// region below it: the card's `mb-3` plus its 1px bottom border. The note
// suggestions are anchored off the panel's bottom edge, so they need it to land
// on the note row.
const CARD_TO_COLLAPSIBLE_GAP = 13;
// Air between the suggestions and the note row they belong to.
const NOTE_SUGGESTIONS_GAP = 8;
// The options panel is pulled up into the COLLAPSE_PEEK air above the keypad
// slot; the details box's keyboard lift is measured from it.
const OPTIONS_PANEL_PULL_UP = 16;
/** Edge of a receipt thumbnail in the editor's strip of them. */
const RECEIPT_TRAY_THUMB_SIZE = 88;
// Air left between the expanded details box and the top of the keyboard.
const DETAILS_KEYBOARD_GAP = 12;
// The expanded details box's height before it grows with the text.
const DETAILS_EXPANDED_MIN_HEIGHT = 112;
// What the keypad slot spends on the details label row and the box's own
// padding, so the growing field stops before it spills past the slot.
const DETAILS_SLOT_CHROME = 48;
/** Long enough for a paragraph or two; short enough to stay a note. */
const DETAILS_MAX_LENGTH = 2000;
// How close to the cap the details field starts showing its character count.
const DETAILS_COUNTER_THRESHOLD = 200;

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
  },
  pager: {
    flex: 1,
  },
  nudgeLabel: {
    fontSize: 11,
  },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 16,
  },
  panelAmount: {
    fontWeight: '700',
  },
  actionRow: {
    flexGrow: 0,
    maxHeight: 44,
    // Inset to match the amount card (mx-4) so the chips scroll/clip within the
    // card's horizontal bounds instead of running off the screen edges.
    marginHorizontal: 16,
    marginTop: 10,
  },
  actionRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accountChip: {
    maxWidth: 150,
  },
  collapsible: {
    paddingTop: COLLAPSE_PEEK,
  },
  collapseChevron: {
    position: 'absolute',
    // Float above the panel's top edge (above the handle), pinned to the right.
    top: -44,
    right: 16,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 8,
  },
  noteInput: {
    flex: 1,
    fontSize: 16,
  },
  detailsInput: {
    fontSize: 16,
    lineHeight: 22,
    padding: 0,
  },
  noteSuggestionRow: {
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  floatingSuggestions: {
    position: 'absolute',
    // The card is `mx-4` and the list used to inset another 8 inside it; anchored
    // to the screen instead, that is a flat 24 so the geometry is unchanged.
    left: 24,
    right: 24,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    zIndex: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 8,
  },
  justForMeSwitch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
});

function selfSplitRow(
  amount: number,
  personName = I18n.t('transactions.editor.split.me_label'),
): SplitDraft {
  return {
    id: newId(),
    personName,
    amount: amount.toFixed(2),
    isSelf: true,
    paybackAccountId: null,
  };
}

/** How long a sheet takes to fade out before the next modal can open over it. */
const MODAL_HANDOFF_MS = 320;
const NO_TARGETS: ReadonlyMap<string, InvestmentHolding> = new Map();

interface TransactionEditorInitialValues {
  id?: string;
  albumGroupId?: string | null;
  type: TransactionType;
  amount: string;
  date: string;
  /** The saved clock time in minutes after midnight, or null for a day without one. */
  time?: number | null;
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  /** Received amount for a cross-currency transfer (destination currency). */
  toAmount: number | null;
  /** Currency the amount was entered in (may differ from the account currency). */
  currency: string | null;
  /** Frozen app-currency snapshot captured when the transaction was saved. */
  reportingCurrency: string | null;
  reportingAmount: number | null;
  fxRate: number | null;
  categoryId: string | null;
  note: string;
  /** The longer free-text note kept beside `note`. */
  details: string;
  tags: string | null;
  /** Stored receipt relative path (e.g. `receipts/9f3c.jpg`), or null: the first receipt. */
  receiptUri: string | null;
  /** The entry's receipts after the first, in order. */
  extraReceiptUris?: string[];
  sentiment: TransactionSentiment;
  /** The "to be reimbursed" tick. */
  reimbursable: boolean;
  /** Set once the money came back; the tick is then read-only here. */
  reimbursedAt: string | null;
  /** Some of it has come back, not all. */
  partReimbursed?: boolean;
  /** Whether a transfer is counted as spending (a loan repayment, say). */
  countsAsExpense: boolean;
  countsAsIncome?: boolean;
  /** Shared ledgers: who added the entry (null = the ledger's owner). */
  createdBy: string | null;
  /** Shared ledgers: whose entry it is (null = the ledger's owner). */
  memberId: string | null;
  /** Where it happened, or null. */
  location?: TransactionLocation | null;
}

/** What a save carries beside the transaction itself. */
export interface TransactionEditorSubmitExtras {
  /** A transfer's fee; null on a transfer without one and on every other type. */
  transferFee: TransferFeeDraft | null;
}

interface TransactionEditorScreenProps {
  mode: 'create' | 'edit';
  onClose: () => void;
  onSubmit: (input: CreateTransactionInput, extras?: TransactionEditorSubmitExtras) => void;
  /** Capture-linked review waits for persistence before closing; ordinary editors keep deferred saves. */
  onSubmitConfirmed?: (input: CreateTransactionInput) => Promise<void>;
  onSubmitWithSplits?: (
    input: CreateTransactionInput,
    splits: SplitDraft[],
    extras?: TransactionEditorSubmitExtras,
  ) => void | Promise<boolean>;
  onSubmitReady?: (input: CreateTransactionInput) => void;
  /**
   * Asked before a save through `onSubmitWithSplits` closes the editor, with
   * the rows about to be saved; false keeps the editor open with every edit
   * in it when a change to shares with existing payments is cancelled.
   */
  confirmSplitSubmit?: (splits: SplitDraft[]) => Promise<boolean>;
  /**
   * A new bill split with people (an album's) is not saved straight from
   * Add: the Split Bill page opens first, its Done reading "Add", so the
   * split is seen and can still be changed before the bill is saved.
   */
  confirmSplitBeforeAdd?: boolean;
  onDelete?: () => void;
  initialValues?: Partial<TransactionEditorInitialValues>;
  initialSplits?: SplitDraft[];
  /**
   * A new expense starts split evenly with these people (an active album's
   * "Split with"), the user paying. The rows are as open to change as any
   * split: removing every other person assigns the payer the whole amount.
   */
  defaultSplitWith?: readonly { id: string; name: string }[];
  /**
   * The album `defaultSplitWith` comes from. With it, a new expense that
   * starts split offers "Just for me" to assign the full amount to the user.
   */
  defaultSplitAlbumName?: string;
  /**
   * The expense is in a shared album, so a split of it is the group's: a bill
   * of the group already, or an entry of the user's own there that becomes
   * one once split. Its payments are recorded on its page in Balances, not
   * staged here, and it counts toward no free limit. Its save through
   * `onSubmitWithSplits` is one the album's rules may refuse: the editor
   * waits for it, Save showing it is busy, and closes (or, adding several,
   * clears for the next) only once it went. False keeps every edit in it
   * (the user was told why).
   */
  albumGroupId?: string | null;
  /**
   * A shared album's bill: its expense categories are the album's own, the
   * same for everyone.
   */
  albumCategories?: readonly AlbumCategoryDef[] | null;
  submitLabelOverride?: string;
  deleteLabel?: string;
  restrictTypeOptions?: TransactionType[];
  hideSubcategories?: boolean;
  hideSplitMode?: boolean;
  /** Open the Split Bill modal once on mount (used when the activity list
   *  routes the user here from a transaction with unpaid friends). */
  openSplitBillOnMount?: boolean;
  initialAccountId?: string;
  /**
   * The entry is what a recurring rule writes on each run, not one of its own:
   * what a rule does not keep (a split, receipts, tags, a place, the mood) is
   * not offered, and the button hands the entry over and leaves the form open.
   */
  recurringTemplate?: {
    /** The next run's date while another page can change it too. */
    date?: string;
    onReady: (transaction: CreateTransactionInput, transferFee: TransferFeeDraft | null) => void;
  };
  /** A line under the header that links somewhere (a payment's instalment plan). */
  headerNotice?: { label: string; actionLabel: string; onPress: () => void };
  /**
   * A shared album's bill: a row at the foot of the amount card naming the
   * album it is from, which opens the album.
   */
  albumNote?: { albumName: string; onOpenAlbum: () => void };
  /**
   * An entry being edited: the album it is in, a row of the options panel.
   * `expenseOnly`: an expense's row, hidden while it is switched to another
   * type (saved as one, it leaves its album).
   */
  albumOption?: { name: string | null; onPress: () => void; expenseOnly?: boolean };
  /**
   * A shared album's bill: the people it can be split with. Split Bill adds
   * only these; any of them, or the user, can be the one who paid.
   */
  groupMembers?: readonly { id: string; name: string }[];
  /** The fee a transfer being edited already has. */
  initialTransferFee?: TransferFeeDraft | null;
  /**
   * Offers "pay in instalments" on an expense: the amount becomes the total,
   * and saving hands the form and the chosen plan here instead of saving one
   * transaction. In edit mode the caller passes it only for an expense that
   * can become a plan (`canConvertToInstalmentPlan`); that expense is then
   * the plan's first payment.
   */
  instalmentOptions?: {
    /** Start with this plan chosen (Settings › Instalments' add button). */
    initialChoice?: InstalmentChoice | null;
    /** Asked before a new plan is started; false stops it (the free-plan limit). */
    canStart?: () => boolean;
    onSubmitPlan: (payload: {
      transaction: CreateTransactionInput;
      choice: InstalmentChoice;
    }) => void;
  };
}

interface TypeFieldSelection {
  accountId: string | null;
  fromAccountId: string | null;
  toAccountId: string | null;
  categoryId: string | null;
}

function toDateInput(d: Date) {
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
}

function parseDateInput(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

/**
 * The picked `YYYY-MM-DD` as a stored date: the day itself, without a time
 * (see `utils/transactionDate`), or null when it is not a real day. An end
 * date is the same bare day: a rule's end day is inclusive.
 */
function storedDateFromDateInput(value: string): string | null {
  const parsed = parseDateInput(value);
  if (!parsed) return null;
  const local = new Date(parsed.year, parsed.month - 1, parsed.day);
  if (Number.isNaN(local.getTime())) return null;
  return dayKeyFromDateLocal(local);
}

function TransactionTypeGlyph({
  type,
  color,
  size = 18,
}: {
  type: TransactionType;
  color: string;
  size?: number;
}) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (type === 'expense') {
    return (
      <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
        <Circle cx={5.25} cy={5.25} r={2.35} {...strokeProps} />
        <Path d="M7.25 7.25 13.5 13.5" {...strokeProps} />
        <Path d="M10.7 13.5h2.8v-2.8" {...strokeProps} />
      </Svg>
    );
  }

  if (type === 'income') {
    return (
      <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
        <Circle cx={5.25} cy={12.75} r={2.35} {...strokeProps} />
        <Path d="M7.25 10.75 13.5 4.5" {...strokeProps} />
        <Path d="M10.7 4.5h2.8v2.8" {...strokeProps} />
      </Svg>
    );
  }

  if (type === 'transfer') {
    return (
      <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
        <Path d="M3 6h10" {...strokeProps} />
        <Path d="m10.5 3.7 2.8 2.3-2.8 2.3" {...strokeProps} />
        <Path d="M15 12H5" {...strokeProps} />
        <Path d="m7.5 9.7-2.8 2.3 2.8 2.3" {...strokeProps} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <Path d="M3.5 5.25h11" {...strokeProps} />
      <Path d="M3.5 12.75h11" {...strokeProps} />
      <Circle cx={6.5} cy={5.25} r={1.55} {...strokeProps} />
      <Circle cx={11.5} cy={12.75} r={1.55} {...strokeProps} />
    </Svg>
  );
}

function formatDateDisplay(dateStr: string, locale: string) {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const now = new Date();
  return parsed.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: parsed.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function splitHoursHighlightText(templateKey: string, hours: string) {
  const hoursMarker = '__hours__';
  const resolved = String(I18n.t(templateKey, { hours: hoursMarker }));
  const [before, ...afterParts] = resolved.split(hoursMarker);
  return {
    before,
    hours,
    after: afterParts.join(hoursMarker),
  };
}

// How long a bulk-mode save holds the create pipeline off the JS thread. On
// the normal path runAfterInteractions lands the create behind the modal
// dismiss animation, but in bulk mode nothing is animating, so it would fire
// on the very next tick — exactly when the user starts typing the next
// amount. A fixed delay lets the field reset paint and the first numpad taps
// through first.
const BULK_CREATE_SUBMIT_DELAY_MS = 300;

// Upper bound on how long a normal (non-bulk) save may sit behind the modal's
// dismiss animation before the create is forced through (see the capped defer
// at the submit site).
const SUBMIT_MAX_DELAY_MS = 400;

// expo-camera is a native module; lazy-load the viewfinder so it stays off the
// cold-start path and a dev client without the pod still opens the editor.
const InlineReceiptCamera = lazy(() =>
  import('~/features/transactions/components/InlineReceiptCamera').then((m) => ({
    default: m.InlineReceiptCamera,
  })),
);

/** The native camera module failed to load (an un-rebuilt dev client): fall
 *  back to the numpad rather than leaving a black rectangle in its slot. */
function CameraUnavailable({ onDismiss }: { onDismiss: () => void }) {
  useEffect(() => {
    onDismiss();
  }, [onDismiss]);
  return null;
}

export function TransactionEditorScreen({
  mode,
  onClose,
  onSubmit,
  onSubmitConfirmed,
  onSubmitWithSplits,
  confirmSplitSubmit,
  confirmSplitBeforeAdd = false,
  onSubmitReady,
  onDelete,
  initialValues,
  initialSplits,
  defaultSplitWith,
  defaultSplitAlbumName,
  albumGroupId = null,
  albumCategories = null,
  submitLabelOverride,
  deleteLabel = I18n.t('transactions.editor.delete_transaction'),
  restrictTypeOptions,
  hideSubcategories = false,
  hideSplitMode = false,
  openSplitBillOnMount = false,
  initialAccountId,
  recurringTemplate,
  instalmentOptions,
  headerNotice,
  albumNote,
  albumOption,
  groupMembers,
  initialTransferFee = null,
}: TransactionEditorScreenProps) {
  const groupBill = albumGroupId !== null;
  const {
    accounts,
    accountGroups,
    albums,
    categories,
    settings,
    currentMonthWage,
    rateTable,
    fxCurrencies,
    quickEntryPrefs,
    getReceiptCount,
    getUnpaidSplitBillCount,
    investmentHoldings,
  } = useApp();
  const { checkLimit, requirePro, isPro } = useProGate();

  // Bulk create mode: when on, Save keeps the editor open in create mode so the
  // user can add several transactions back-to-back. Persisted in quickEntryPrefs.
  // Only meaningful in create mode (not edit / recurring).
  const confirmedSubmitRef = useRef(false);
  // `confirmSplitBeforeAdd`: the Split Bill page is open to confirm the split
  // of the bill being added (with the bulk choice of that Add), and once its
  // Done commits, the Add that follows has been confirmed.
  const splitConfirmRef = useRef<{ bulk?: boolean } | null>(null);
  // The split of this entry has been seen: the user opened the Split Bill
  // page themselves (left with Done or Back), or closed a confirmation with
  // Done. Add then saves at once, without showing it again.
  const splitSeenRef = useRef(false);
  const splitConfirmedRef = useRef(false);
  const [submitAfterSplitConfirm, setSubmitAfterSplitConfirm] = useState<{
    bulk?: boolean;
  } | null>(null);
  const editorMountedRef = useRef(true);
  const [confirmedSaving, setConfirmedSaving] = useState(false);
  useEffect(() => {
    editorMountedRef.current = true;
    return () => {
      editorMountedRef.current = false;
    };
  }, []);
  usePreventRemove(confirmedSaving, () => undefined);
  // A waited-for save that ends the form closes it here, once the render that
  // lifts the guard above has committed. Closed from the next frame instead,
  // a slow phone could still be holding the guard, which dropped the close:
  // the bill was saved, the form stayed open, and a second Add saved it twice.
  const [closeAfterSave, setCloseAfterSave] = useState(false);
  const closeAfterSaveRef = useRef(false);
  const requestCloseAfterSave = useCallback(() => {
    closeAfterSaveRef.current = true;
    setCloseAfterSave(true);
  }, []);
  // A confirmation's Done keeps the Split Bill page up while the Add it led
  // to is saved, and this closes it once that has settled. When the save
  // ends the form, the form closes first, underneath the page, so the way
  // out goes straight from the split to the list without the form showing
  // again in between.
  const splitPageCloseRef = useRef<(() => void) | null>(null);
  const closeSplitPage = useCallback(() => {
    const close = splitPageCloseRef.current;
    splitPageCloseRef.current = null;
    close?.();
  }, []);
  useEffect(() => closeSplitPage, [closeSplitPage]);
  useEffect(() => {
    if (!closeAfterSave || confirmedSaving) return;
    closeAfterSaveRef.current = false;
    setCloseAfterSave(false);
    onClose();
    closeSplitPage();
  }, [closeAfterSave, closeSplitPage, confirmedSaving, onClose]);
  const showBulkToggle = !onSubmitConfirmed && mode === 'create' && !recurringTemplate;
  const bulkCreateEnabled = showBulkToggle && quickEntryPrefs.bulkCreateEnabled;
  // Bumped after each bulk save so the numpad clears in place (NumpadPanel
  // keeps its own internal expression and won't re-sync from an emptied
  // `amount` prop otherwise). Passed as `resetNonce`, not `key` — remounting
  // ~22 animated keys synchronously in the Save handler is a visible JS hit.
  const [bulkEntryNonce, setBulkEntryNonce] = useState(0);

  // Resolve an account's native currency (code), falling back to the reporting
  // currency. Used so transactions store the currency of the account they touch.
  const accountCurrency = useCallback(
    (id: string | null | undefined): string => {
      if (!id) return settings.currencyCode;
      return accounts.find((a) => a.id === id)?.currency ?? settings.currencyCode;
    },
    [accounts, settings.currencyCode],
  );
  const themeColors = useThemeColors();
  const isFlatIcons = useIsFlatIcons();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const setSplitSession = useSetSplitBillSession();
  const { height: windowHeight } = useWindowDimensions();
  // This screen is presented as a transparentModal. When opened via a widget
  // deep link on a cold launch, the modal mounts before safe-area insets are
  // measured, so a `top` edge of 0 would tuck the header under the status
  // bar / Dynamic Island; the stable insets cover that first frame.
  const safeAreaInsets = useStableSafeAreaInsets();
  const topInset = safeAreaInsets.top;
  const activeLocale = settings.locale ?? I18n.locale ?? 'en';

  const initialType = initialValues?.type ?? 'expense';
  // In create mode start on a real account — the one configured in Quick Entry
  // (honoured even when Quick Entry itself is disabled), falling back to the
  // first live account so the full editor never opens with no account selected.
  const quickDefaultAccountId = pickDefaultAccountId(accounts, quickEntryPrefs.defaultAccountId);
  // A shared album's bill with no account waits for the user to choose one:
  // it never takes an account it did not have.
  const keepsNoAccount = mode === 'edit' && groupBill && initialValues?.accountId === null;
  const initialSingleAccountId = keepsNoAccount
    ? null
    : (initialValues?.accountId ??
      initialAccountId ??
      (mode === 'create' ? quickDefaultAccountId : (accounts[0]?.id ?? null)));
  const initialFromSelectionId =
    initialValues?.fromAccountId ?? (mode === 'create' ? null : (accounts[0]?.id ?? null));
  const initialToSelectionId =
    initialValues?.toAccountId ??
    (mode === 'create' ? null : (accounts[1]?.id ?? accounts[0]?.id ?? null));
  const initialCategorySelectionId = initialValues?.categoryId ?? null;
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState(initialValues?.amount ?? '');
  const [date, setDate] = useState(initialValues?.date ?? toDateInput(new Date()));
  const templateDate = recurringTemplate?.date;
  useEffect(() => {
    if (templateDate) setDate(templateDate);
  }, [templateDate]);
  // A clock time picked on the date sheet's wheels (minutes after midnight),
  // offered while times show on the rows (Display settings). Null leaves the
  // date as it was: an edit keeps its own time, a new entry today gets the
  // time it is saved at, and a new entry on another day has none.
  const [pickedTime, setPickedTime] = useState<number | null>(null);
  // The time the entry is saved at when none is picked.
  const nowForTime = new Date();
  const unpickedTime =
    mode === 'edit'
      ? (initialValues?.time ?? null)
      : date === toDateInput(nowForTime)
        ? nowForTime.getHours() * 60 + nowForTime.getMinutes()
        : null;
  const [accountId, setAccountId] = useState<string | null>(initialSingleAccountId);
  // Currency the amount is entered in. Defaults to the account currency but can
  // be switched on the numpad (e.g. spending EUR from an MYR account).
  const [entryCurrency, setEntryCurrency] = useState<string>(
    initialValues?.currency ?? accountCurrency(initialSingleAccountId),
  );
  const initialCustomFxRate =
    initialValues?.currency &&
    initialValues.currency !== settings.currencyCode &&
    initialValues.reportingCurrency === settings.currencyCode &&
    initialValues.fxRate != null &&
    Number.isFinite(initialValues.fxRate) &&
    initialValues.fxRate > 0
      ? initialValues.fxRate
      : null;
  // A custom transaction snapshot is local to this editor. It never changes the
  // global rate table; it is written only into this transaction's frozen FX
  // columns when Save is pressed.
  const [customFxRate, setCustomFxRate] = useState<number | null>(initialCustomFxRate);
  const [reportingFxModalVisible, setReportingFxModalVisible] = useState(false);
  const resetCustomFx = useCallback(() => {
    setCustomFxRate(null);
    setReportingFxModalVisible(false);
  }, []);
  const [fromAccountId, setFromAccountId] = useState<string | null>(initialFromSelectionId);
  const [toAccountId, setToAccountId] = useState<string | null>(initialToSelectionId);
  // Cross-currency transfers: amount received in the destination currency. Empty
  // means "auto-convert at the current rate".
  const [transferToAmount, setTransferToAmount] = useState(
    initialValues?.toAmount != null ? String(initialValues.toAmount) : '',
  );
  const [transferFxModalVisible, setTransferFxModalVisible] = useState(false);
  const [categoryId, setCategoryId] = useState<string | null>(initialCategorySelectionId);
  const [note, setNote] = useState(initialValues?.note ?? '');
  // The longer note, kept apart from the one-line note so that one can stay the
  // row's title. Its box in the options panel expands in place for typing.
  const [tags, setTags] = useState(initialValues?.tags ?? null);
  const [details, setDetails] = useState(initialValues?.details ?? '');
  const [detailsEditing, setDetailsEditing] = useState(false);
  // Bottom edge of the details box inside the options panel, so the drawer can
  // lift just far enough to sit it on the keyboard.
  const [detailsBoxBottom, setDetailsBoxBottom] = useState(0);
  const detailsInputRef = useRef<TextInputInstance>(null);
  const hasDetails = details.trim().length > 0;
  const [sentiment, setSentiment] = useState<TransactionSentiment>(
    initialValues?.sentiment ?? 'neutral',
  );
  // The entry's receipts (relative paths within the user-assets store), in
  // order: the first saves as `receiptUri`, the rest as `extraReceiptUris`.
  const [initialReceipts] = useState(() =>
    allReceipts(initialValues?.receiptUri, initialValues?.extraReceiptUris),
  );
  const [receipts, setReceipts] = useState<string[]>(initialReceipts);
  // Where it happened. `locationSource` is how it was chosen; 'auto' is the
  // tag a new expense starts with, which a save keeps only while it is still
  // an expense dated today. An edit sends the location only once the user
  // changed it.
  const [location, setLocation] = useState<TransactionLocation | null>(
    initialValues?.location ?? null,
  );
  const [locationSource, setLocationSource] = useState<PlaceSource | 'auto' | 'removed' | null>(
    null,
  );
  const [placePickerVisible, setPlacePickerVisible] = useState(false);
  const autoTagEligible =
    mode === 'create' &&
    !recurringTemplate &&
    !initialValues?.location &&
    settings.transactionLocationsEnabled &&
    settings.transactionLocationAutoTag;
  const autoTag = useCurrentPlace({
    active: autoTagEligible,
    appUserId: settings.appUserId,
    locale: I18n.locale,
  });
  // The automatic tag shows only while the entry is an expense dated today (it
  // was bought here, now), and comes back if it becomes one again. A place the
  // user picked or removed is never touched.
  const autoTagApplies = type === 'expense' && date === toDateInput(new Date());
  useEffect(() => {
    if (!autoTagEligible) return;
    if (locationSource !== null && locationSource !== 'auto') return;
    if (autoTagApplies && autoTag.status === 'ready' && autoTag.place) {
      setLocation(toTransactionLocation(autoTag.place));
      setLocationSource('auto');
    } else if (!autoTagApplies && locationSource === 'auto') {
      setLocation(null);
      setLocationSource(null);
    }
  }, [autoTagEligible, autoTagApplies, autoTag.status, autoTag.place, locationSource]);
  // "To be reimbursed", plus whether it has already been paid back. A settled
  // reimbursement is shown read-only here: undoing it has to remove the
  // money-in entry too, which is the Reimbursements page's job.
  const [reimbursable, setReimbursable] = useState(initialValues?.reimbursable ?? false);
  const isReimbursed = !!initialValues?.reimbursedAt;
  const partReimbursed = !!initialValues?.partReimbursed;
  const [transferReporting, setTransferReporting] = useState<TransferReportingChoice>(
    initialValues?.type !== 'transfer'
      ? 'none'
      : initialValues.countsAsExpense
        ? 'expense'
        : initialValues.countsAsIncome
          ? 'income'
          : 'none',
  );
  const transferCounted = transferReporting !== 'none';
  const [transferCategoryId, setTransferCategoryId] = useState<string | null>(
    initialValues?.type === 'transfer' ? (initialValues?.categoryId ?? null) : null,
  );
  const [transferPicker, setTransferPicker] = useState<'reporting' | 'category' | null>(null);
  const closeTransferPicker = useCallback(() => setTransferPicker(null), []);
  // A fee charged on the transfer (a card top-up's 1%, say). Saved as its own
  // expense row on the account that paid it; edited here with the transfer.
  // See features/transactions/lib/transferFee.ts.
  const [transferFee, setTransferFee] = useState<TransferFeeDraft | null>(
    initialValues?.type === 'transfer' ? initialTransferFee : null,
  );
  const [transferFeeSheetVisible, setTransferFeeSheetVisible] = useState(false);
  const transferFeeIndex = useTransferFeeIndex();
  // Swaps the numpad for the options panel, the same slot the receipt
  // viewfinder takes so the amount and note stay visible above it.
  const [optionsOpen, setOptionsOpen] = useState(false);
  // The options panel scrolls when its rows outgrow the keypad's slot. The
  // details box's measured position (the keyboard lift) assumes it is at the
  // top, so editing details puts it back there.
  const optionsScrollRef = useRef<ScrollViewInstance>(null);
  // Shared ledgers: whose entry this is. A new entry starts as the person
  // adding it; Belongs to in the options panel gives it to someone else in the
  // ledger.
  const ledgerPeople = useOpenLedgerPeople();
  // An entry that has a person keeps it; one that does not yet (a new entry,
  // or a payment alert reviewed in the edit layout) is this phone's, worked
  // out on every render and again at the insert, so a session that loads after
  // the editor opened still counts. Only a pick is sent with the save.
  const [pickedMemberId, setPickedMemberId] = useState<string | null | undefined>(undefined);
  const defaultMemberId =
    initialValues?.memberId !== undefined
      ? initialValues.memberId
      : selfMemberIdFor(getActiveLedgerId());
  const memberId = pickedMemberId !== undefined ? pickedMemberId : defaultMemberId;
  const handleSelectMember = useCallback((next: string | null) => {
    void triggerHaptic('selection');
    setPickedMemberId(next);
  }, []);
  // The receipts saved when the editor opened. A file picked since is the
  // editor's until Save: replacing or removing it deletes it at once, and
  // closing without saving deletes it. A saved one goes only once a Save
  // drops it (features/transactions/lib/receiptDraft.ts).
  const persistedReceiptsRef = useRef<string[]>(initialReceipts);
  // Mirror of the current list + whether it was committed via Save, read by
  // the unmount cleanup so closing without saving doesn't leave an orphan file.
  const receiptsRef = useRef<string[]>(initialReceipts);
  const receiptCommittedRef = useRef(false);
  const handleReceiptsChange = useCallback((next: string[]) => {
    for (const path of receiptsDroppedByChange(
      receiptsRef.current,
      next,
      persistedReceiptsRef.current,
    )) {
      deleteReceiptImage(path);
    }
    receiptsRef.current = next;
    setReceipts(next);
  }, []);
  // The viewfinder takes over the numpad slot while it is open, so the amount
  // and note stay on screen behind the shot being framed.
  const [receiptCameraOpen, setReceiptCameraOpen] = useState(false);
  // Which receipt the open viewfinder replaces, or null to add more.
  const [receiptReplaceIndex, setReceiptReplaceIndex] = useState<number | null>(null);
  // The strip of the entry's receipts, in the numpad's slot like the options.
  const [receiptTrayOpen, setReceiptTrayOpen] = useState(false);
  const openReceiptCamera = useCallback((replaceIndex: number | null) => {
    // No "camera or library?" prompt: the inline viewfinder carries its own
    // album and Files buttons, so the choice is one tap away instead of a
    // dialog away.
    setReceiptReplaceIndex(replaceIndex);
    setNumpadExpanded(true);
    setOptionsOpen(false);
    setReceiptCameraOpen(true);
  }, []);
  // How many receipts the viewfinder's album / Files may take at once: what
  // the free plan leaves, counting the ones picked here and not saved yet.
  const receiptCountWithPending = useCallback(
    () =>
      getReceiptCount() + pendingReceiptCount(receiptsRef.current, persistedReceiptsRef.current),
    [getReceiptCount],
  );
  const [receiptPickMax, setReceiptPickMax] = useState(1);
  const handleAddReceipt = useCallback(() => {
    // Every receipt added counts toward the free plan's total.
    const count = receiptCountWithPending();
    if (!checkLimit('receipts', count)) return;
    void triggerHaptic('selection');
    setReceiptPickMax(receiptPickLimit(isPro, count));
    openReceiptCamera(null);
  }, [checkLimit, isPro, openReceiptCamera, receiptCountWithPending]);
  // Swapping one the entry keeps does not grow the count: one pick, no gate.
  const handleReplaceReceipt = useCallback(
    (index: number) => {
      void triggerHaptic('selection');
      setReceiptPickMax(1);
      openReceiptCamera(index);
    },
    [openReceiptCamera],
  );
  const handleReceiptsSaved = useCallback(
    (paths: string[]) => {
      setReceiptCameraOpen(false);
      if (paths.length === 0) return;
      void triggerHaptic('success');
      const current = receiptsRef.current;
      const next =
        receiptReplaceIndex !== null
          ? replaceReceiptAt(current, receiptReplaceIndex, paths[0]!)
          : appendReceipts(current, paths);
      handleReceiptsChange(next);
      // Several now: the strip shows them (it was open already when adding
      // from it). The first one alone goes back to the keypad, as before.
      if (next.length > 1) setReceiptTrayOpen(true);
      setReceiptReplaceIndex(null);
    },
    [handleReceiptsChange, receiptReplaceIndex],
  );
  const handleReceiptCaptured = useCallback(
    (path: string) => handleReceiptsSaved([path]),
    [handleReceiptsSaved],
  );
  const closeReceiptCamera = useCallback(() => {
    void triggerHaptic('selection');
    setReceiptCameraOpen(false);
    setReceiptReplaceIndex(null);
  }, []);
  const toggleReceiptTray = useCallback(() => {
    setNumpadExpanded(true);
    setOptionsOpen(false);
    setReceiptTrayOpen((open) => !open);
  }, []);
  const closeReceiptTray = useCallback(() => {
    void triggerHaptic('selection');
    setReceiptTrayOpen(false);
  }, []);
  const receiptThumbnails = useMemo(() => receipts.map((path) => ({ path })), [receipts]);
  // Flagging an expense as reimbursable is the Pro gate for the feature. The
  // Reimbursements page itself stays open to everyone, and unticking is never
  // gated, so a lapsed subscriber can always clear a flag they already set.
  const handleToggleReimbursable = useCallback(() => {
    if (isReimbursed || partReimbursed) return;
    const next = !reimbursable;
    if (next && !requirePro('reimbursements')) return;
    void triggerHaptic('selection');
    setReimbursable(next);
    void trackEvent(AnalyticsEvents.REIMBURSEMENT_FLAGGED, { reimbursable: next });
  }, [isReimbursed, partReimbursed, reimbursable, requirePro]);
  const handleTransferReporting = useCallback((choice: TransferReportingChoice) => {
    setTransferReporting(choice);
    setTransferCategoryId(null);
    setTransferPicker(choice === 'none' ? null : 'category');
  }, []);
  const handleTransferCategorySelect = useCallback((nextCategoryId: string) => {
    void triggerHaptic('selection');
    setTransferCategoryId(nextCategoryId);
    setTransferPicker(null);
  }, []);
  const toggleOptionsPanel = useCallback(() => {
    void triggerHaptic('selection');
    // The panel takes the numpad's slot, so a collapsed pad has to come back up
    // or it would open off-screen.
    setNumpadExpanded(true);
    setReceiptCameraOpen(false);
    setReceiptTrayOpen(false);
    setOptionsOpen((open) => !open);
  }, []);
  // Full-screen preview of one receipt, opened from the strip: the index shown.
  const [receiptViewerIndex, setReceiptViewerIndex] = useState<number | null>(null);
  const viewedReceipt = receiptViewerIndex !== null ? (receipts[receiptViewerIndex] ?? null) : null;
  const handleRemoveReceipt = useCallback(() => {
    const index = receiptViewerIndex;
    if (index === null) return;
    void triggerHaptic('warning');
    Alert.alert(
      I18n.t('transactions.editor.receipt.remove_title'),
      I18n.t('transactions.editor.receipt.remove_message'),
      [
        { text: I18n.t('common.cancel'), style: 'cancel' },
        {
          text: I18n.t('transactions.editor.receipt.remove'),
          style: 'destructive',
          onPress: () => {
            setReceiptViewerIndex(null);
            const next = removeReceiptAt(receiptsRef.current, index);
            handleReceiptsChange(next);
            if (next.length === 0) setReceiptTrayOpen(false);
          },
        },
      ],
    );
  }, [handleReceiptsChange, receiptViewerIndex]);
  const handleCropReceipt = useCallback(
    (croppedFileUri: string) => {
      const index = receiptViewerIndex;
      if (index === null) return;
      handleReceiptsChange(
        replaceReceiptAt(receiptsRef.current, index, saveReceiptImage(croppedFileUri)),
      );
    },
    [handleReceiptsChange, receiptViewerIndex],
  );
  // On unmount: if the editor closed without committing a Save, delete the
  // files picked here that never became the saved attachments (create-mode
  // attach-then-cancel, or a replace that was abandoned). The saved files are
  // left untouched: the row still references them.
  useEffect(
    () => () => {
      if (receiptCommittedRef.current) return;
      for (const path of receiptsToDeleteOnDiscard(
        receiptsRef.current,
        persistedReceiptsRef.current,
      )) {
        deleteReceiptImage(path);
      }
    },
    [],
  );
  const [amountExpression, setAmountExpression] = useState('');
  // Split edits replace the amount outside the keypad. Remount it with the new
  // seed so its private expression cannot overwrite an adjustment or a cancel.
  const [splitAmountRevision, setSplitAmountRevision] = useState(0);
  const replaceAmountFromSplit = useCallback((next: string) => {
    setAmount(next);
    setAmountExpression('');
    setSplitAmountRevision((revision) => revision + 1);
  }, []);
  // Height of the software keyboard while the note field is focused. When > 0 we
  // lift the pinned bottom panel just enough for the note to clear the keyboard.
  // Restored to 0 on blur.
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const keyboardVisible = keyboardHeight > 0;
  // Measured height of the pinned bottom panel while the numpad is visible, used
  // to reserve scroll padding under the background categories. Captured only when
  // the numpad is showing so a keyboard-driven collapse doesn't shrink it.
  const [panelHeight, setPanelHeight] = useState(0);
  // Measured height of the note row, so the floating suggestions can be anchored
  // just above it (rather than overlapping it).
  const [noteRowHeight, setNoteRowHeight] = useState(0);
  // Measured height of the collapsible region (numpad + save). Collapsing slides
  // the panel down by this much so that region drops off-screen, leaving the
  // amount/note card + handle peeking with a small bottom margin.
  const [collapsibleHeight, setCollapsibleHeight] = useState(0);
  // Whether the 4x4 numpad is pulled up. Create mode starts collapsed (the
  // category grid leads; the pad appears once a category is picked); edit mode
  // starts expanded since the amount is the thing being changed.
  const [numpadExpanded, setNumpadExpanded] = useState(mode !== 'create');
  const toggleNumpad = useCallback(() => {
    // Ignore while the note keyboard owns the panel offset — otherwise the toggle
    // is invisible now but silently flips the resting state after dismissal.
    if (keyboardHeight > 0) return;
    void triggerHaptic('selection');
    setNumpadExpanded((prev) => !prev);
  }, [keyboardHeight]);
  // Currency picker (opened from the numpad toolbar) for expense/income entry.
  const [currencyPickerVisible, setCurrencyPickerVisible] = useState(false);

  const hasInitialSplits = !!initialSplits && initialSplits.length > 0;
  // Whether this transaction already counts as an unsettled split bill (has an
  // unpaid, non-self split). Such a bill is already in the free-plan tally, so
  // re-opening the split editor to manage it must never be gated. A transaction
  // whose splits are all settled does NOT count, so adding a new split to it is
  // treated like starting a fresh bill and gated normally.
  const initialPayer = initialSplits ? draftPayer(initialSplits) : null;
  const startsAsUnsettledSplitBill = initialPayer
    ? !initialPayer.settled
    : !!initialSplits && initialSplits.some((s) => !s.isSelf && !s.paid && Number(s.amount) > 0);
  // The active album's people, as the rows a new expense starts with. Read
  // once: the editor keeps its own rows after it opens.
  const [defaultSplitRows] = useState<SplitDraft[] | null>(() => {
    if (mode !== 'create' || hasInitialSplits || hideSplitMode || recurringTemplate) return null;
    if ((initialValues?.type ?? 'expense') !== 'expense') return null;
    if (!defaultSplitWith?.length) return null;
    // A free user at the unsettled split-bill limit starts unsplit, rather than
    // reviewing a split only to meet the paywall on save.
    if (
      !groupBill &&
      !isPro &&
      getUnpaidSplitBillCount() >= PRO_LIMITS.FREE_MAX_UNSETTLED_SPLIT_BILLS
    ) {
      return null;
    }
    return [
      selfSplitRow(0),
      ...defaultSplitWith.map((person) => ({
        id: newId(),
        personName: person.name,
        amount: '0.00',
        isSelf: false,
        paybackAccountId: null,
        albumMemberId: person.id,
      })),
    ];
  });
  const [splitMode, setSplitMode] = useState(hasInitialSplits || defaultSplitRows !== null);
  // The instalment plan chosen for this new expense, or null for an ordinary
  // one. Kept while the type changes so switching back restores it.
  const [instalmentChoice, setInstalmentChoice] = useState<InstalmentChoice | null>(
    instalmentOptions?.initialChoice ?? null,
  );
  const [instalmentSheetVisible, setInstalmentSheetVisible] = useState(false);
  // The sheet's choice while its "First payment" row has the date picker
  // open: the sheet comes back to it once a date is picked.
  const [instalmentDraft, setInstalmentDraft] = useState<InstalmentDraft | null>(null);
  const [splits, setSplits] = useState<SplitDraft[]>(initialSplits ?? defaultSplitRows ?? []);
  const hasFriendSplits = splitMode && splits.some((s) => !s.isSelf);
  const groupCategories = useMemo(
    () => (albumCategories ? albumCategoryPickerList(albumCategories) : null),
    [albumCategories],
  );
  const categoryPickedRef = useRef(mode !== 'create');
  const albumCategoriesRef = useRef(albumCategories);
  albumCategoriesRef.current = albumCategories;
  const autoAlbumCategoryRef = useRef(false);
  autoAlbumCategoryRef.current = !!groupCategories && type === 'expense';
  useEffect(() => {
    if (type !== 'expense' || !categoryId) return;
    const key = albumCategoryKeyOfId(categoryId);
    if (groupCategories) {
      if (key) return;
      setCategoryId(
        albumCategoryId(
          albumCategoryForCategory(
            categoryId,
            categories,
            quickEntryPrefs.categoryMap,
            albumCategories ?? undefined,
          ),
        ),
      );
      return;
    }
    if (!key) return;
    setCategoryId(
      personalCategoryFor(
        key,
        categories,
        quickEntryPrefs.categoryMap,
        albumCategories ?? undefined,
      ),
    );
  }, [albumCategories, categories, categoryId, groupCategories, quickEntryPrefs.categoryMap, type]);
  // A saved split reopens evenly when its shares are an even split of its
  // total, so a corrected total stays even (in a shared album anyone fixes
  // it) instead of the user's own share taking the whole difference.
  const [splitEvenly, setSplitEvenly] = useState(
    () => !hasInitialSplits || splitsHelpers.isEvenSplit(initialSplits ?? [], Number(amount)),
  );
  // Whether the pushed Split Bill route is open. Drives the live session
  // republish so the screen mirrors edits made back here.
  const [splitRouteOpen, setSplitRouteOpen] = useState(false);
  // Itemized ("split before amount") visit: the flow was opened with no
  // amount, so the user enters rows free-form and Done derives the amount.
  const [splitItemized, setSplitItemized] = useState(false);

  const [activeField, setActiveField] = useState<ActiveField>('amount');
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<'amount' | 'account' | 'category' | 'from_account' | 'to_account', string>>
  >({});
  // Lightweight transient toast for validation failures — the inline field
  // errors can sit hidden behind the numpad, so surface a clear message on top.
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    void triggerHaptic('warning');
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);
  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    [],
  );
  const autoNoteFromCategoryRef = useRef<string | null>(null);
  const noteInputRef = useRef<TextInputInstance>(null);
  const noteBlurFrameRef = useRef<number | null>(null);
  const noteSuggestionsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The suggestion just picked, held until the IME's deferred commit has had its
  // one chance to overwrite it (see handleNoteChange). Cleared on the next focus
  // so a keyboard that never commits anything can't swallow a later edit.
  const pickedNoteRef = useRef<string | null>(null);
  const [noteSuggestions, setNoteSuggestions] = useState<string[]>([]);
  const hasSavedTypeSelectionRef = useRef<Record<TransactionType, boolean>>({
    expense: initialType === 'expense',
    income: initialType === 'income',
    transfer: initialType === 'transfer',
    balance_adjustment: initialType === 'balance_adjustment',
  });
  const fieldSelectionsByTypeRef = useRef<Record<TransactionType, TypeFieldSelection>>({
    expense: {
      accountId: initialType === 'expense' ? initialSingleAccountId : null,
      fromAccountId: null,
      toAccountId: null,
      categoryId: initialType === 'expense' ? initialCategorySelectionId : null,
    },
    income: {
      accountId: initialType === 'income' ? initialSingleAccountId : null,
      fromAccountId: null,
      toAccountId: null,
      categoryId: initialType === 'income' ? initialCategorySelectionId : null,
    },
    transfer: {
      accountId: null,
      fromAccountId: initialType === 'transfer' ? initialFromSelectionId : null,
      toAccountId: initialType === 'transfer' ? initialToSelectionId : null,
      categoryId: null,
    },
    balance_adjustment: {
      accountId: initialType === 'balance_adjustment' ? initialSingleAccountId : null,
      fromAccountId: null,
      toAccountId: null,
      categoryId: null,
    },
  });
  const blurNativeInputs = useCallback(() => {
    noteInputRef.current?.blur();
    detailsInputRef.current?.blur();
  }, []);
  const activateField = useCallback(
    (field: ActiveField) => {
      if (field !== 'note') {
        blurNativeInputs();
        Keyboard.dismiss();
      }
      setActiveField(field);
    },
    [blurNativeInputs],
  );
  const clearActiveField = useCallback(() => {
    activateField(null);
  }, [activateField]);
  const shouldHandleBackgroundPress = useCallback(
    (event: GestureResponderEvent) => activeField !== null && event.target === event.currentTarget,
    [activeField],
  );

  const mapActiveFieldForType = useCallback(
    (field: ActiveField, nextType: TransactionType): ActiveField => {
      if (!field) return null;
      if (nextType === 'transfer') {
        if (field === 'account' || field === 'category') return 'fromAccount';
        return field;
      }
      if (nextType === 'balance_adjustment') {
        if (field === 'fromAccount' || field === 'toAccount' || field === 'category')
          return 'account';
        if (field === 'note' || field === 'date') return 'amount';
        return field;
      }
      if (field === 'fromAccount' || field === 'toAccount') return 'account';
      return field;
    },
    [],
  );

  const availableTypeCards = useMemo(() => {
    const typeCards: TypeCardOption[] = [
      {
        value: 'expense',
        label: I18n.t('transactions.filters.spent'),
      },
      {
        value: 'income',
        label: I18n.t('transactions.filters.earned'),
      },
      {
        value: 'transfer',
        label: I18n.t('transactions.filters.moved'),
      },
      {
        value: 'balance_adjustment',
        label: I18n.t('transactions.filters.adjustment'),
      },
    ];
    const allowedTypes: TransactionType[] =
      restrictTypeOptions && restrictTypeOptions.length > 0
        ? restrictTypeOptions
        : ['expense', 'income', 'transfer'];
    return typeCards.filter((item) => allowedTypes.includes(item.value));
  }, [restrictTypeOptions]);
  const isTransferType = type === 'transfer';
  const isBalanceAdjustmentType = type === 'balance_adjustment';
  // The amount is entered in `entryCurrency` (selectable on the numpad for
  // expense/income). Transfers always use the from-account's currency.
  // From no account, it is in the currency of what it goes into.
  const isUntracked = isTransferType && fromAccountId === NOT_TRACKED;
  const effectiveEntryCurrency = isTransferType
    ? accountCurrency(isUntracked ? toAccountId : fromAccountId)
    : entryCurrency;
  const showTypeSelector = availableTypeCards.length > 1;

  useEffect(() => {
    fieldSelectionsByTypeRef.current[type] = {
      accountId: type === 'transfer' ? null : accountId,
      fromAccountId: type === 'transfer' ? fromAccountId : null,
      toAccountId: type === 'transfer' ? toAccountId : null,
      categoryId: type === 'expense' || type === 'income' ? categoryId : null,
    };
    hasSavedTypeSelectionRef.current[type] = true;
  }, [accountId, categoryId, fromAccountId, toAccountId, type]);

  const handleTypeChange = useCallback(
    (nextType: TransactionType) => {
      if (nextType === type) return;
      void triggerHaptic('selection');
      const previousType = type;
      fieldSelectionsByTypeRef.current[previousType] = {
        accountId: previousType === 'transfer' ? null : accountId,
        fromAccountId: previousType === 'transfer' ? fromAccountId : null,
        toAccountId: previousType === 'transfer' ? toAccountId : null,
        categoryId: previousType === 'expense' || previousType === 'income' ? categoryId : null,
      };
      hasSavedTypeSelectionRef.current[previousType] = true;
      const nextSelection = fieldSelectionsByTypeRef.current[nextType];
      const hasSavedNextSelection = hasSavedTypeSelectionRef.current[nextType];

      setType(nextType);
      // Income keeps the panel too: it has no tick, but it has the details row.
      if (nextType !== 'expense' && nextType !== 'transfer' && nextType !== 'income') {
        setOptionsOpen(false);
      }
      autoNoteFromCategoryRef.current = null;
      setActiveField((current) => mapActiveFieldForType(current, nextType));

      if (nextType === 'transfer') {
        const fallbackFromAccountId = hasSavedNextSelection
          ? nextSelection.fromAccountId
          : previousType === 'transfer'
            ? fromAccountId
            : accountId;
        setAccountId(null);
        setCategoryId(null);
        setFromAccountId(fallbackFromAccountId);
        setToAccountId(hasSavedNextSelection ? nextSelection.toAccountId : null);
      } else {
        const fallbackAccountId = hasSavedNextSelection
          ? nextSelection.accountId
          : previousType === 'transfer'
            ? // An investment on its own takes transfers only.
              fromAccountId === NOT_TRACKED ||
              (fromAccountId && soloAccountIds(investmentHoldings).has(fromAccountId))
              ? null
              : fromAccountId
            : accountId;
        setAccountId(fallbackAccountId);
        setCategoryId(
          nextType === 'expense' || nextType === 'income'
            ? hasSavedNextSelection
              ? nextSelection.categoryId
              : null
            : null,
        );
        setFromAccountId(null);
        setToAccountId(null);
      }

      setFieldErrors((previous) => {
        if (
          !previous.account &&
          !previous.from_account &&
          !previous.to_account &&
          !previous.category
        ) {
          return previous;
        }
        const next = { ...previous };
        delete next.account;
        delete next.from_account;
        delete next.to_account;
        delete next.category;
        return next;
      });
    },
    [
      accountId,
      categoryId,
      fromAccountId,
      investmentHoldings,
      mapActiveFieldForType,
      toAccountId,
      type,
    ],
  );

  useEffect(() => {
    if (availableTypeCards.some((item) => item.value === type)) return;
    const fallbackType = availableTypeCards[0]?.value ?? 'expense';
    handleTypeChange(fallbackType);
  }, [availableTypeCards, handleTypeChange, type]);

  const { topLevelCategories, topLevelCategoryById, childCategoriesByParent } = useMemo(() => {
    const topLevel: Category[] = [];
    const topLevelById = new Map<string, Category>();
    const childrenByParent = new Map<string, Category[]>();

    if (type !== 'expense' && type !== 'income') {
      return {
        topLevelCategories: topLevel,
        topLevelCategoryById: topLevelById,
        childCategoriesByParent: childrenByParent,
      };
    }

    (type === 'expense' && groupCategories ? groupCategories : categories).forEach((category) => {
      if (category.type !== type) return;
      if (!category.parentId) {
        topLevel.push(category);
        topLevelById.set(category.id, category);
        return;
      }
      if (hideSubcategories) return;
      const existing = childrenByParent.get(category.parentId);
      if (existing) {
        existing.push(category);
      } else {
        childrenByParent.set(category.parentId, [category]);
      }
    });

    return {
      topLevelCategories: topLevel,
      topLevelCategoryById: topLevelById,
      childCategoriesByParent: childrenByParent,
    };
  }, [categories, groupCategories, hideSubcategories, type]);

  const categoryPreviewById = useMemo(() => {
    const previews = new Map<string, { icon: string; name: string }>();
    topLevelCategories.forEach((category) => {
      previews.set(category.id, {
        icon: resolveCategoryIcon(category.icon),
        name: category.name,
      });
    });
    childCategoriesByParent.forEach((children, parentId) => {
      const parentNode = topLevelCategoryById.get(parentId);
      children.forEach((child) => {
        previews.set(child.id, {
          icon: resolveCategoryIcon(child.icon, parentNode?.icon ?? null),
          name: parentNode ? `${parentNode.name} / ${child.name}` : child.name,
        });
      });
    });
    return previews;
  }, [childCategoriesByParent, topLevelCategories, topLevelCategoryById]);
  const categoryPreview = useMemo(
    () => (categoryId ? (categoryPreviewById.get(categoryId) ?? null) : null),
    [categoryId, categoryPreviewById],
  );

  // Work-time hint for the entered amount ("that's ~2h of your work time").
  // Shown for every type (expense / income / transfer), not just expense.
  const workTimeNudgeParts = useMemo(() => {
    if (entryCurrency !== settings.currencyCode) return null;
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return null;
    const rate = currentMonthWage?.trueHourlyRate ?? 0;
    if (rate <= 0) return null;
    const hours = amountToHoursByRate(numericAmount, rate);
    const formattedHours = formatHours(hours, settings);
    if (hours < 0.25)
      return splitHoursHighlightText('transactions.editor.nudge.small', formattedHours);
    if (hours < 1)
      return splitHoursHighlightText('transactions.editor.nudge.pause', formattedHours);
    return splitHoursHighlightText('transactions.editor.nudge.large', formattedHours);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- formatHours reads only the workday fields
  }, [
    amount,
    currentMonthWage?.trueHourlyRate,
    entryCurrency,
    settings.currencyCode,
    settings.workdayDisplayEnabled,
    settings.workingHoursPerDay,
  ]);

  const accountById = useMemo(
    () => new Map(accounts.map((account) => [account.id, account])),
    [accounts],
  );
  const soloInvestments = useMemo(() => soloAccountIds(investmentHoldings), [investmentHoldings]);
  const transferSide = (id: string | null) => {
    const account = id ? accountById.get(id) : undefined;
    return account ? { ...account, solo: soloInvestments.has(account.id) } : null;
  };
  const selectedFromAccount = transferSide(fromAccountId);
  const selectedToAccount = transferSide(toAccountId);
  const selectedAccount = accountId ? (accountById.get(accountId) ?? null) : null;

  useEffect(() => {
    Keyboard.dismiss();
  }, []);

  // Track the keyboard so the pinned bottom panel can ride just above it while
  // the note field is being typed. iOS fires *Will* events for a smooth,
  // pre-animation lift; Android only has *Did*.
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
      // A keyboard put away without Done (swiped down, or Android's back)
      // folds the details box back into its preview.
      detailsInputRef.current?.blur();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // The details box lives in the options panel, so it folds away with it.
  useEffect(() => {
    if (!optionsOpen) setDetailsEditing(false);
  }, [optionsOpen]);
  useEffect(() => {
    if (detailsEditing) optionsScrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [detailsEditing]);
  // Focus once the expanded field has mounted. `autoFocus` on an input that
  // mounts conditionally does not always raise the Android keyboard.
  useEffect(() => {
    if (!detailsEditing) return;
    const frame = requestAnimationFrame(() => detailsInputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [detailsEditing]);

  // Drive the panel's vertical offset as a Reanimated timing (signed: negative =
  // up for the keyboard, positive = down to collapse the numpad). The app is
  // edge-to-edge and this screen is a modal, so the keyboard overlays (the
  // window doesn't resize) on BOTH platforms — mirror the other sheets and shift
  // manually everywhere. Keyboard wins over collapse (typing a note always rises
  // above it). The keyboard lift is the *minimum* — the numpad + save row sit
  // below the note, so we only cover whatever the keyboard would still hide
  // beyond them, and the amount card barely moves.
  // Seed with a close estimate of the collapse offset (numpad body + save row,
  // less the peek) so create mode opens already collapsed instead of flashing
  // the pad then sliding it down. The measured value corrects it a frame later.
  const panelTranslate = useSharedValue(
    numpadExpanded
      ? 0
      : Math.max(
          0,
          numpadBodyHeightFor(windowHeight) +
            NUMPAD_SAVE_ROW_HEIGHT +
            numpadFooterPadFor(safeAreaInsets.bottom) -
            COLLAPSE_PEEK,
        ),
  );
  // The first resting position is applied instantly (no timing) so opening the
  // editor shows the pad already settled instead of animating it into place —
  // and so cold-start jank doesn't stack two animations on top of the mount.
  const panelSettledRef = useRef(false);
  useEffect(() => {
    let target = 0;
    if (keyboardHeight > 0) {
      if (reportingFxModalVisible || transferFxModalVisible) {
        // The modal sits above the keyboard on its own. Keep the transaction
        // drawer stationary so the background numpad does not jump with it.
        target = 0;
      } else if (detailsEditing && optionsOpen && detailsBoxBottom > 0) {
        // Like the note: lift only until the details box sits on the keyboard,
        // so whatever is below it (the rest of the panel, Save) tucks behind
        // the keys. As the box grows with the text it pushes the amount up.
        const belowDetails =
          collapsibleHeight - (COLLAPSE_PEEK - OPTIONS_PANEL_PULL_UP + detailsBoxBottom);
        target = -Math.max(0, keyboardHeight - belowDetails + DETAILS_KEYBOARD_GAP);
      } else {
        // FX inputs live inside the collapsible slot, so their panel has to clear
        // the keyboard completely. The note sits above that slot and only needs
        // the smaller lift that lets the numpad tuck behind the keyboard.
        target = optionsOpen ? -keyboardHeight : -Math.max(0, keyboardHeight - collapsibleHeight);
      }
    } else if (!numpadExpanded) {
      // Until the collapsible region is measured we don't know the real resting
      // offset. Animating toward the provisional 0 here would slide the pad up
      // into view and then drop it back down once the measurement lands (the
      // visible "numpad flashes then falls" on first open), so hold the seeded
      // estimate until the measurement arrives.
      if (collapsibleHeight === 0) return;
      target = Math.max(0, collapsibleHeight - COLLAPSE_PEEK);
    }
    if (!panelSettledRef.current) {
      panelSettledRef.current = true;
      panelTranslate.value = target;
      return;
    }
    panelTranslate.value = withTiming(target, {
      duration: Platform.OS === 'ios' ? 250 : 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [
    keyboardHeight,
    numpadExpanded,
    collapsibleHeight,
    optionsOpen,
    reportingFxModalVisible,
    transferFxModalVisible,
    detailsEditing,
    detailsBoxBottom,
    panelTranslate,
  ]);
  const panelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: panelTranslate.value }],
  }));

  // Handle interactions: tap toggles the numpad; dragging pulls the panel up/down
  // live and snaps to expanded/collapsed on release. The handle takes a tap OR a
  // drag from the first pixel; the whole amount card also drags, but only after a
  // deliberate vertical move so taps on the amount / note still reach them.
  // Disabled while the keyboard owns the offset.
  const dragStartTranslate = useSharedValue(0);
  const { handleGesture, cardDragGesture } = useMemo(() => {
    const collapseOffset = Math.max(0, collapsibleHeight - COLLAPSE_PEEK);
    const makePan = () =>
      Gesture.Pan()
        .enabled(!keyboardVisible)
        .onStart(() => {
          dragStartTranslate.value = panelTranslate.value;
        })
        .onUpdate((event) => {
          const next = dragStartTranslate.value + event.translationY;
          panelTranslate.value = next < 0 ? 0 : next > collapseOffset ? collapseOffset : next;
        })
        .onEnd((event) => {
          const collapsed =
            event.velocityY > 400 ||
            (event.velocityY > -400 && panelTranslate.value > collapseOffset / 2);
          panelTranslate.value = withTiming(collapsed ? collapseOffset : 0, {
            duration: 200,
            easing: Easing.out(Easing.cubic),
          });
          runOnJS(setNumpadExpanded)(!collapsed);
        });
    const tap = Gesture.Tap()
      .maxDistance(10)
      .onEnd(() => {
        runOnJS(toggleNumpad)();
      });
    return {
      handleGesture: Gesture.Race(makePan(), tap),
      // Require ~8px of vertical travel before the card starts dragging, so a
      // plain tap on the amount / note field is not swallowed by the drag.
      cardDragGesture: makePan().activeOffsetY([-8, 8]),
    };
  }, [collapsibleHeight, dragStartTranslate, keyboardVisible, panelTranslate, toggleNumpad]);

  // Sync amount field when the parent transaction's amount changes externally
  // (e.g. after a Mark Paid commit reduces it). Only the amount string is mirrored.
  useEffect(() => {
    if (initialValues?.amount === undefined) return;
    setAmount(initialValues.amount);
  }, [initialValues?.amount]);

  // Sticky numpad stays open no matter which field is active — sheets, the date
  // modal, and even the note keyboard just overlay it.

  // When the parent amount changes (user typing in the amount field), keep
  // the split rows in sync so the modal's sum bar doesn't show "unaccounted".
  // - Split-evenly: redistribute the new total across all UNPAID rows.
  // - Manual: Me absorbs the delta (autoBalanceSelf), friends keep their amounts.
  // Paid rows are "settled" in either mode and keep their stored amount.
  useEffect(() => {
    if (!splitMode) return;
    // During an itemized visit the rows ARE the source of truth and the editor
    // amount is stale/empty — never rebalance them from it (a staged Mark Paid
    // adjusting the amount would otherwise clobber the Me row mid-session).
    if (splitRouteOpen && splitItemized) return;
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) return;
    if (splits.length === 0) return;
    const next = splitEvenly
      ? splitsHelpers.distributeEvenlyAcrossUnpaid(splits, numericAmount)
      : splitsHelpers.autoBalanceSelf(splits, numericAmount);
    const isEqual =
      next.length === splits.length && next.every((row, i) => row.amount === splits[i]?.amount);
    if (!isEqual) setSplits(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount, splitMode, splitEvenly, splitRouteOpen, splitItemized]);

  // When type leaves expense, force-disable splitMode so a saved transfer/income doesn't carry splits.
  // Coming back to expense restores it while friend rows are still held, so a
  // stray swipe across the type pager doesn't read as "every friend removed"
  // and clear the persisted splits on save (resolveSplitSaveRoute).
  useEffect(() => {
    if (type !== 'expense') {
      if (splitMode) setSplitMode(false);
    } else if (!splitMode && splits.some((s) => !s.isSelf)) {
      setSplitMode(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  // Sync the editor's splits state with externally-updated initialSplits
  // (happens when user taps Mark Paid / Undo and AppContext refreshes the
  // parent transaction). Preserve any in-flight name/amount edits per row.
  useEffect(() => {
    if (!initialSplits) return;
    setSplits((current) => {
      if (current.length === 0) return initialSplits;
      const currentById = new Map(current.filter((s) => s.id).map((s) => [s.id!, s]));
      return initialSplits.map((incoming) => {
        if (!incoming.id) return incoming;
        const existing = currentById.get(incoming.id);
        if (!existing) return incoming;
        // Keep user's edits to mutable fields; refresh paid state from incoming.
        return {
          ...existing,
          paid: incoming.paid,
          settled: incoming.settled,
          paidBack: incoming.paidBack,
          paybackAccountId: incoming.paid ? incoming.paybackAccountId : existing.paybackAccountId,
        };
      });
    });
  }, [initialSplits]);

  // Set to the latest session publisher so handleOpenSplitBill (defined before
  // the publisher) can push the session synchronously as it navigates.
  const publishSessionRef = useRef<
    (rows: SplitDraft[], evenly: boolean, itemized: boolean) => void
  >(() => {});

  // New split payback rows default to the user's chosen "paid to" account (set
  // on the Settle Up screen), falling back to the first live account so the
  // value is never empty on a brand-new setup or after that account is archived.
  const defaultPaybackAccountId = pickPaybackAccountId(accounts, settings.defaultPaybackAccountId);

  const buildInitialSplitRows = useCallback((): SplitDraft[] => {
    const numericAmount = Number(amount);
    const total = Number.isFinite(numericAmount) ? numericAmount : 0;
    const portions = splitsHelpers.distributeEvenly(total, 2);
    // Pre-assign ids so Mark Paid is available even in create mode (the editor
    // gates the action on `row.id` being present).
    return [
      selfSplitRow(portions[0] ?? 0),
      {
        id: newId(),
        personName: '',
        amount: (portions[1] ?? 0).toFixed(2),
        isSelf: false,
        paybackAccountId: defaultPaybackAccountId,
      },
    ];
  }, [amount, defaultPaybackAccountId]);

  // Splitting no longer needs an amount up front: with a positive amount the
  // flow distributes it (existing behavior); with no amount it opens in
  // itemized mode and the amount is derived from the rows on Done. The
  // account/category can be filled in afterwards, and each split row carries
  // its own payback account.
  // "Pay in instalments" is offered on an expense (a new one, or a saved one
  // the caller allows), and never alongside a split bill: a plan's payments
  // are the user's own.
  const instalmentsOffered =
    !!instalmentOptions && type === 'expense' && !recurringTemplate && !onSubmitConfirmed;
  const instalmentActive = instalmentsOffered && instalmentChoice !== null;
  // Older personal entries in a shared album become group bills only when split.
  // A payment linked to a bill remains a payment.
  const isAlbumBill =
    groupBill &&
    type === 'expense' &&
    !hideSplitMode &&
    (hasFriendSplits ||
      (mode === 'create'
        ? albumCategories !== null
        : initialValues?.albumGroupId === albumGroupId)) &&
    !instalmentActive;
  // Group bills use a calendar day shared across time zones.
  const timeOffered =
    settings.showTransactionTime && !recurringTemplate && !instalmentActive && !isAlbumBill;
  const shownTime = timeOffered ? (pickedTime ?? unpickedTime) : null;
  const shownTimeLabel =
    shownTime === null ? undefined : formatTimeOfDay(Math.floor(shownTime / 60), shownTime % 60);
  // A friend paid this bill (the Split Bill page's Paid by). The amount here is
  // still the whole bill; the expense saved is the user's own share, on no
  // account until they pay that friend back (lib/splitPayer.ts).
  const friendPayer = splitMode && type === 'expense' ? draftPayer(splits) : null;
  const owesFriendPayer = !!friendPayer && !friendPayer.settled;
  // Who paid and the user's share, in one panel under the amount: on a bill a
  // friend paid (the amount is the whole bill, the expense saved only the
  // user's share of it) and on a shared album's bill the user paid.
  const me = useSelfPerson();
  const sharePanel =
    friendPayer || isAlbumBill
      ? {
          share: Number(hasFriendSplits ? splits.find((s) => s.isSelf)?.amount : amount) || 0,
          payerLabel: friendPayer
            ? I18n.t('transactions.editor.split.paid_by_chip', {
                name: friendPayer.personName.trim() || I18n.t('transactions.settleUp.someone'),
              })
            : I18n.t('transactions.editor.split.paid_by_you'),
          avatarName: friendPayer ? friendPayer.personName : me.name,
          avatarKey: friendPayer
            ? debtPartyKey(friendPayer.personName, friendPayer.memberId)
            : null,
          avatarUri: friendPayer ? null : me.avatarUri,
        }
      : null;
  const canOpenSplitBill =
    !hideSplitMode && type === 'expense' && !recurringTemplate && !instalmentActive;
  // "Just for me": a new expense that started split with an album's people
  // assigns the full share to the user. It reads on whenever no one else is on the
  // split (removing everyone on the Split Bill page says the same), and off
  // brings back the rows it took off.
  const offerJustForMe =
    defaultSplitAlbumName !== undefined && defaultSplitRows !== null && canOpenSplitBill;
  const justForMe = !hasFriendSplits;
  const justForMeRowsRef = useRef<{ splits: SplitDraft[]; splitEvenly: boolean } | null>(null);
  const handleJustForMeChange = useCallback(
    (on: boolean) => {
      void triggerHaptic('selection');
      if (on) {
        if (!hasFriendSplits) return;
        justForMeRowsRef.current = { splits, splitEvenly };
        setSplitMode(false);
        setSplits([]);
        return;
      }
      if (hasFriendSplits || !defaultSplitRows) return;
      const kept = justForMeRowsRef.current;
      justForMeRowsRef.current = null;
      setSplits(kept?.splits ?? defaultSplitRows.map((row) => ({ ...row, id: newId() })));
      setSplitEvenly(kept?.splitEvenly ?? true);
      setSplitMode(true);
    },
    [defaultSplitRows, hasFriendSplits, splitEvenly, splits],
  );

  // Snapshot taken when the modal opens so the user can discard everything
  // (edits + Mark Paid + new rows + split-evenly toggle) by tapping back.
  // Only "Done" commits the staged changes back into the editor's state.
  const splitBillSnapshotRef = useRef<{
    splits: SplitDraft[];
    amount: string;
    splitEvenly: boolean;
    splitMode: boolean;
  } | null>(null);

  // Holds a message to show as a toast the next time the split page opens.
  const pendingSplitToastRef = useRef<string | null>(null);

  const handleOpenSplitBill = useCallback(
    (options?: { skipHaptic?: boolean }) => {
      if (!canOpenSplitBill) return;
      // Starting a fresh split bill adds a new unsettled bill to the free-plan
      // total. Gate that case only: a transaction that is already an unsettled
      // split bill (or is mid-edit in split mode) is already counted, so managing
      // it isn't blocked.
      if (
        !groupBill &&
        !startsAsUnsettledSplitBill &&
        !splitMode &&
        !checkLimit('split_bills', getUnpaidSplitBillCount())
      ) {
        return;
      }
      // Skip the haptic when the caller already fired one (e.g. the add-sheet tile
      // that auto-opens this on mount), to avoid a double buzz.
      if (!options?.skipHaptic) void triggerHaptic('selection');
      Keyboard.dismiss();
      // No amount yet → itemized visit: rows are entered free-form and the
      // amount is derived on Done. Decided per open and held for the visit.
      const itemized = !(Number(amount) > 0);
      const hadSplits = splits.length > 0;
      // A group bill opens with its actual participants, including a sole payer.
      // An offline album can restore the friends removed by its switch.
      const albumRows = hadSplits
        ? null
        : isAlbumBill
          ? { splits: [selfSplitRow(Number(amount) || 0)], splitEvenly: true }
          : (justForMeRowsRef.current ??
            (defaultSplitRows
              ? {
                  splits: defaultSplitRows.map((row) => ({ ...row, id: newId() })),
                  splitEvenly: true,
                }
              : null));
      const nextSplits = hadSplits ? splits : (albumRows?.splits ?? buildInitialSplitRows());
      // Fresh itemized rows must NOT start in split-evenly — there is no total
      // to divide, and the toggle is hidden on the itemized page.
      // Rows that were following the amount (an album's default split) are
      // free-form too once there is no amount to divide.
      const nextEvenly = itemized
        ? false
        : hadSplits
          ? splitEvenly
          : (albumRows?.splitEvenly ?? true);
      splitBillSnapshotRef.current = { splits, amount, splitEvenly, splitMode };
      if (!splitMode) setSplitMode(true);
      if (!hadSplits) setSplits(nextSplits);
      if (nextEvenly !== splitEvenly) setSplitEvenly(nextEvenly);
      setSplitItemized(itemized);
      setSplitRouteOpen(true);
      // Publish synchronously (batched with the navigation) so the pushed screen
      // has data on its very first render.
      publishSessionRef.current(nextSplits, nextEvenly, itemized);
      // A one-shot toast to surface a save-time mismatch ON the split page (the
      // editor's own toast would be hidden behind it). Consumed and cleared here.
      const splitToast = pendingSplitToastRef.current;
      pendingSplitToastRef.current = null;
      const params = splitToast ? { toast: splitToast } : undefined;
      if (splitPageCloseRef.current) {
        // A confirmation's page is still up, about to close: open the split
        // again once it has.
        closeSplitPage();
        setTimeout(() => navigation.navigate('SplitBill', params), 0);
      } else {
        navigation.navigate('SplitBill', params);
      }
    },
    [
      amount,
      buildInitialSplitRows,
      canOpenSplitBill,
      checkLimit,
      closeSplitPage,
      defaultSplitRows,
      getUnpaidSplitBillCount,
      groupBill,
      startsAsUnsettledSplitBill,
      isAlbumBill,
      navigation,
      splitEvenly,
      splitMode,
      splits,
    ],
  );

  const handleDoneSplitBill = useCallback((): Promise<void> | undefined => {
    setSplitRouteOpen(false);
    splitBillSnapshotRef.current = null;
    splitSeenRef.current = true;
    if (splitItemized) {
      // Itemized visit: the rows are the source of truth — derive the parent
      // amount from the unpaid rows (matches the save validation and the
      // create flow's original-total reconstruction) and drop to manual mode
      // so later amount edits route their delta to the Me row only.
      const sum =
        Math.round(
          splits.reduce((acc, s) => (s.paid ? acc : acc + (Number(s.amount) || 0)), 0) * 100,
        ) / 100;
      replaceAmountFromSplit(sum > 0 ? sum.toFixed(2) : '');
      setSplitEvenly(false);
      setSplitItemized(false);
    }
    // If user committed an empty configuration, fold split mode back off.
    if (splits.filter((s) => !s.isSelf).length === 0) {
      setSplitMode(false);
      setSplits([]);
    }
    // Confirming an Add: save once these rows are back in the editor, with
    // the page kept up until that has settled.
    const confirming = splitConfirmRef.current;
    splitConfirmRef.current = null;
    if (!confirming) return undefined;
    setSubmitAfterSplitConfirm(confirming);
    return new Promise<void>((resolve) => {
      closeSplitPage();
      splitPageCloseRef.current = resolve;
    });
  }, [closeSplitPage, replaceAmountFromSplit, splitItemized, splits]);

  const handleCancelSplitBill = useCallback(() => {
    // Back from a confirmation keeps the bill open, unsaved, and asks again
    // on the next Add; back from a visit of the user's own has shown it.
    if (!splitConfirmRef.current) splitSeenRef.current = true;
    splitConfirmRef.current = null;
    setSplitRouteOpen(false);
    setSplitItemized(false);
    const snapshot = splitBillSnapshotRef.current;
    splitBillSnapshotRef.current = null;
    if (!snapshot) return;
    setSplits(snapshot.splits);
    replaceAmountFromSplit(snapshot.amount);
    setSplitEvenly(snapshot.splitEvenly);
    setSplitMode(snapshot.splitMode);
  }, [replaceAmountFromSplit]);

  // Read the latest opener from a ref so the auto-open effect below can fire it
  // without listing it as a dep (which would let a mid-frame identity change
  // cancel the scheduled task).
  const handleOpenSplitBillRef = useRef(handleOpenSplitBill);
  handleOpenSplitBillRef.current = handleOpenSplitBill;

  // One-shot auto-open: if the caller (e.g. activity list tap, or the add-sheet
  // Manual-split tile) asked us to jump straight into the Split Bill page AND
  // the gating fields are ready, open it once. Re-fires only if the prop flips
  // back to true.
  //
  // Deferred past the mount commit via runAfterInteractions: opening synchronously
  // on mount publishes the split session in the same commit whose effects also
  // run the session-teardown (which still sees the pre-open splitRouteOpen and
  // nulls it), and pushes SplitBill while this screen (and the add sheet it came
  // from) are still transitioning — both of which drop the split page. Waiting
  // for interactions to settle avoids the race. The haptic is skipped because
  // the entry tap that got us here already fired one.
  const autoOpenedRef = useRef(false);
  useEffect(() => {
    if (!openSplitBillOnMount) {
      autoOpenedRef.current = false;
      return;
    }
    if (autoOpenedRef.current) return;
    if (!canOpenSplitBill) return;
    autoOpenedRef.current = true;
    const task = runAfterInteractions(() => {
      handleOpenSplitBillRef.current({ skipHaptic: true });
    });
    return () => task.cancel();
  }, [openSplitBillOnMount, canOpenSplitBill]);

  // Show a red notification badge on the Split Bills button with the count of
  // friends who still owe. Same affordance as the row tint in the activity list.
  // Suppressed while the Split Bill route is open (and during its opening
  // transition) so the just-created draft row doesn't flash a "(1)" on the button
  // behind the screen before it's actually committed.
  const splitBillsUnpaidCount =
    !splitMode || splitRouteOpen
      ? 0
      : friendPayer
        ? owesFriendPayer
          ? 1
          : 0
        : splits.filter((s) => !s.isSelf && !s.paid).length;

  // Mark Paid / Undo only stage the change locally. They adjust the editor's
  // amount field and flip the row's paid badge. Nothing is persisted until the
  // user taps Save in the editor — the Save flow diffs splits against the
  // persisted state and applies markSplitPaid / markSplitUnpaid then.
  // `newlyPaidIds` tracks splits the user marked paid during this editor
  // session (across modal opens/closes); it resets when the editor unmounts
  // after Save. Drives whether the modal shows an Undo affordance.
  const [newlyPaidIds, setNewlyPaidIds] = useState<Set<string>>(new Set());

  const adjustAmountBy = useCallback((delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return;
    setAmount((current) => {
      const num = Number(current);
      if (!Number.isFinite(num)) return current;
      return (Math.round((num + delta) * 100) / 100).toFixed(2);
    });
  }, []);

  const handleSplitMarkPaidLocal = useCallback(
    (splitId: string) => {
      const target = splits.find((s) => s.id === splitId);
      if (!target || target.isSelf || target.paid) return;
      const splitAmount = Number(target.amount);
      setSplits((current) =>
        current.map((s) =>
          s.id === splitId
            ? { ...s, paid: { paidAt: new Date().toISOString(), paidTransactionId: null } }
            : s,
        ),
      );
      setNewlyPaidIds((s) => {
        if (s.has(splitId)) return s;
        const next = new Set(s);
        next.add(splitId);
        return next;
      });
      adjustAmountBy(-splitAmount);
    },
    [adjustAmountBy, splits],
  );

  const handleSplitMarkUnpaidLocal = useCallback(
    (splitId: string) => {
      const target = splits.find((s) => s.id === splitId);
      if (!target || !target.paid) return;
      const splitAmount = Number(target.amount);
      setSplits((current) =>
        current.map((s) => (s.id === splitId ? { ...s, paid: undefined } : s)),
      );
      adjustAmountBy(splitAmount);
    },
    [adjustAmountBy, splits],
  );

  const entryCurrencySymbol = useMemo(
    () => currencySymbolForCode(effectiveEntryCurrency),
    [effectiveEntryCurrency],
  );

  const handleSplitChange = useCallback(
    (rows: SplitDraft[], adjustedTotal?: number) => {
      setSplits(rows);
      if (adjustedTotal !== undefined) replaceAmountFromSplit(adjustedTotal.toFixed(2));
    },
    [replaceAmountFromSplit],
  );

  // Publish the editor's live split draft + callbacks for the pushed Split Bill
  // route to consume. The editor only ever writes the session (never reads it),
  // so republishing on every edit can't re-render this screen into a loop.
  const publishSplitSession = useCallback(
    (rows: SplitDraft[], evenly: boolean, itemized: boolean) => {
      setSplitSession({
        total: Number(amount) || 0,
        itemized,
        defaultAccountId: defaultPaybackAccountId,
        splits: rows,
        onChange: handleSplitChange,
        splitEvenly: evenly,
        onSplitEvenlyChange: setSplitEvenly,
        accounts,
        accountGroups,
        currencySymbol: entryCurrencySymbol,
        formatSettings: { ...settings, currencySymbol: entryCurrencySymbol },
        // Mark paid is an "update existing transaction" action — settling a
        // friend adjusts the saved amount and stages a payback. It makes no
        // sense while creating a brand-new bill, so it's edit-mode only.
        // Nor on a shared album's bill, where a payment is the group's and is
        // recorded on the bill's page in Balances.
        onMarkPaid: mode === 'edit' && !groupBill ? handleSplitMarkPaidLocal : undefined,
        onMarkUnpaid: groupBill ? undefined : handleSplitMarkUnpaidLocal,
        newlyPaidIds,
        onDone: handleDoneSplitBill,
        // Read from the ref, so the publish made as the page opens has it.
        doneLabel: splitConfirmRef.current ? I18n.t('transactions.editor.title_create') : undefined,
        groupMembers,
        onCancel: handleCancelSplitBill,
      });
    },
    [
      defaultPaybackAccountId,
      accounts,
      accountGroups,
      amount,
      entryCurrencySymbol,
      handleCancelSplitBill,
      handleDoneSplitBill,
      handleSplitMarkPaidLocal,
      handleSplitMarkUnpaidLocal,
      handleSplitChange,
      groupBill,
      mode,
      newlyPaidIds,
      groupMembers,
      setSplitSession,
      settings,
    ],
  );

  // Assign during render (not in an effect) so an auto-open-on-mount flow, whose
  // effect runs before any post-render effect, still finds the real publisher.
  publishSessionRef.current = publishSplitSession;

  // Keep the pushed screen in sync with edits made here (amount, splits, etc.).
  useEffect(() => {
    if (splitRouteOpen) publishSplitSession(splits, splitEvenly, splitItemized);
  }, [splitRouteOpen, splits, splitEvenly, splitItemized, publishSplitSession]);

  // Tear the session down once the route closes (and on unmount).
  useEffect(() => {
    if (!splitRouteOpen) setSplitSession(null);
  }, [splitRouteOpen, setSplitSession]);

  useEffect(() => () => setSplitSession(null), [setSplitSession]);

  // Currencies offered on the numpad: the selected account's currency first,
  // then the reporting currency, the user's added currencies, and any other
  // account currencies — de-duplicated.
  const enabledCurrencies = useMemo(() => {
    const acct = accountCurrency(accountId);
    const set = new Set<string>([acct, settings.currencyCode, ...fxCurrencies]);
    for (const account of accounts) {
      if (account.currency) set.add(account.currency);
    }
    return [acct, ...Array.from(set).filter((code) => code !== acct)];
  }, [accountCurrency, accountId, accounts, fxCurrencies, settings.currencyCode]);

  // The pad always owns the amount, so the raw typed value (e.g. "656") shows
  // the whole time: it does not flip to a formatted "656.00" just because the
  // note keyboard came up.
  const amountDisplay = useMemo(() => {
    if (amountExpression) {
      return `${entryCurrencySymbol}${amountExpression}`;
    }
    const num = Number(amount);
    if (!amount || !Number.isFinite(num)) return `${entryCurrencySymbol}${formatMoney(0)}`;
    return `${entryCurrencySymbol}${formatMoney(num)}`;
  }, [amount, amountExpression, entryCurrencySymbol]);

  // For a cross-currency transfer, the credited amount in the destination
  // currency — shown next to the main amount and editable via TransferFxModal.
  const transferReceivedLabel = useMemo(() => {
    if (
      !isTransferType ||
      !selectedFromAccount ||
      !selectedToAccount ||
      selectedFromAccount.currency === selectedToAccount.currency
    ) {
      return null;
    }
    const fromCur = selectedFromAccount.currency;
    const toCur = selectedToAccount.currency;
    const fromAmount = Number(amount) || 0;
    const received = transferToAmount.trim()
      ? Number(transferToAmount)
      : convert(fromAmount, fromCur, toCur, rateTable).value;
    return `→ ${currencySymbolForCode(toCur)}${Number.isFinite(received) ? received.toFixed(2) : '0.00'}`;
  }, [amount, isTransferType, rateTable, selectedFromAccount, selectedToAccount, transferToAmount]);

  // Where a new fee is filed: the last fee's category, else one named for
  // fees, else the user's Bills category.
  const transferFeeDefaultCategoryId = useMemo(
    () =>
      defaultTransferFeeCategoryId({
        categories,
        latestCategoryId: transferFeeIndex.latestCategoryId,
        fallbackCategoryId:
          resolveBucketCategoryIds(
            categories.filter((category) => category.type === 'expense'),
            quickEntryPrefs.categoryMap,
          ).get('bills') ?? null,
      }),
    [categories, quickEntryPrefs.categoryMap, transferFeeIndex.latestCategoryId],
  );

  // The main-currency snapshot for this entry. A transaction-specific override
  // wins over the cached rate without mutating the user's global FX settings.
  const albumFxRates = isAlbumBill
    ? albums.find((album) => album.id === albumGroupId)?.fxRates
    : null;
  const fixedAlbumRate = albumRatesInto(albumFxRates, settings.currencyCode)[
    effectiveEntryCurrency
  ];
  // A group projection keeps its saved rate while currency and account match.
  // An explicit album rate takes precedence on both new and existing bills.
  const savedBillRate =
    mode === 'edit' &&
    initialValues?.currency === effectiveEntryCurrency &&
    initialValues.accountId === accountId
      ? initialCustomFxRate
      : null;
  const reportingRate = isAlbumBill
    ? fixedAlbumRate
      ? 1 / fixedAlbumRate
      : savedBillRate
    : customFxRate;
  const reportingConversion = useMemo(() => {
    const num = Number(amount);
    if (!num || !Number.isFinite(num)) return null;
    const automatic = convert(num, effectiveEntryCurrency, settings.currencyCode, rateTable);
    if (reportingRate === null) return automatic;
    return {
      value: reportingAmountFromRate(num, reportingRate) ?? automatic.value,
      rateUsed: reportingRate,
    };
  }, [amount, reportingRate, effectiveEntryCurrency, rateTable, settings.currencyCode]);

  const showReportingFxEditor =
    !isAlbumBill &&
    !recurringTemplate &&
    !isBalanceAdjustmentType &&
    !isTransferType &&
    effectiveEntryCurrency !== settings.currencyCode;

  const openReportingFxEditor = useCallback(() => {
    if (!reportingConversion) return;
    void triggerHaptic('selection');
    setReportingFxModalVisible(true);
  }, [reportingConversion]);

  const handleReportingFxApply = useCallback(
    (text: string, rate?: number) => {
      if (rate != null && Number.isFinite(rate) && rate > 0) {
        setCustomFxRate(rate);
        return;
      }
      const nextReportingAmount = Number(text);
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount)) return;
      const nextRate = rateFromReportingAmount(numericAmount, nextReportingAmount);
      if (nextRate !== null) setCustomFxRate(nextRate);
    },
    [amount],
  );

  // The main-currency equivalent of the entered amount, shown as a suffix under
  // the amount for any subcurrency entry. For transfers the received amount
  // already covers the destination currency, so only add this when neither side
  // is the main currency (e.g. a same-subcurrency transfer).
  const reportingEquivLabel = useMemo(() => {
    if (isBalanceAdjustmentType) return null;
    if (effectiveEntryCurrency === settings.currencyCode) return null;
    if (isTransferType && selectedToAccount?.currency === settings.currencyCode) return null;
    if (!reportingConversion) return null;
    return `≈ ${currencySymbolForCode(settings.currencyCode)}${formatMoney(reportingConversion.value)}`;
  }, [
    effectiveEntryCurrency,
    isBalanceAdjustmentType,
    isTransferType,
    reportingConversion,
    selectedToAccount,
    settings.currencyCode,
  ]);

  const amountTone = useMemo(() => {
    if (isBalanceAdjustmentType) {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount === 0) return 'default' as const;
      return numericAmount > 0 ? ('success' as const) : ('error' as const);
    }
    if (type === 'expense') return 'error' as const;
    if (type === 'income') return 'success' as const;
    return 'default' as const;
  }, [amount, isBalanceAdjustmentType, type]);

  // The location fields a save writes: all of them on a new entry (or none),
  // and on an edit only once the user changed the place. The automatic tag of
  // a new expense goes only while it is still an expense dated today
  // (`autoTagApplies`): one backdated or switched to income was not bought here.
  // How the place this save writes was chosen, for `Transaction Location Set`,
  // which is sent only once the save goes through.
  const locationEventRef = useRef<PlaceSource | 'auto' | null>(null);
  const locationPayload = () => {
    locationEventRef.current = null;
    let saved = location;
    // The effect above drops it on screen; this holds at save time too.
    if (locationSource === 'auto' && !autoTagApplies) saved = null;
    if (mode === 'edit' && locationSource === null) return {};
    if (!saved) return mode === 'edit' ? NO_TRANSACTION_LOCATION : {};
    if (locationSource && locationSource !== 'removed') locationEventRef.current = locationSource;
    return saved;
  };

  const handleSubmit = async (bulkOverride?: boolean) => {
    if (confirmedSubmitRef.current) return;
    // A save that never reaches the payload (a transfer, an early check) sends no location event.
    locationEventRef.current = null;
    // Whether this save is the one a split confirmation just let through.
    const splitConfirmed = splitConfirmedRef.current;
    splitConfirmedRef.current = false;
    // Two explicit save actions drive this: "Add" (bulk = false, closes) and
    // "Add" + bulk icon (bulk = true, stays open). Falls back to the persisted
    // pref when neither was pressed.
    // A plan is one save: the form closes after it, whatever bulk mode says.
    const bulk = !instalmentActive && (bulkOverride ?? bulkCreateEnabled);
    const purchaseAmount = onSubmitConfirmed
      ? Number(amount)
      : normalizeMoneyAmount(Number(amount));
    const amountDraft = amount.trim();
    const normalizedNote = note.trim();
    const fallbackDefaultNote =
      autoNoteFromCategoryRef.current?.trim() || categoryPreview?.name?.trim() || '';
    const resolvedNote = normalizedNote.length > 0 ? normalizedNote : fallbackDefaultNote || null;
    const resolvedDetails = details.trim() || null;
    if (!amountDraft || !Number.isFinite(purchaseAmount)) {
      // The inline field error can sit hidden behind the numpad, so also surface
      // a toast instead of the tap appearing to fail silently.
      setFieldErrors({ amount: I18n.t('transactions.editor.error.amount_required') });
      showToast(I18n.t('transactions.editor.error.amount_required'));
      activateField('amount');
      return;
    }
    if (isUntracked && purchaseAmount <= 0) {
      const message = I18n.t('form_errors.amount_positive');
      setFieldErrors({ amount: message });
      showToast(message);
      activateField('amount');
      return;
    }
    const numericAmount =
      instalmentActive && instalmentChoice?.fee
        ? computeInstalmentFee(purchaseAmount, instalmentChoice.count, instalmentChoice.fee).total
        : purchaseAmount;

    // Both send just the picked day. Adding, today becomes the current time
    // and another day stays a day (see `dateForNewTransaction`); editing keeps
    // the row's own time on it (see `dateKeepingTimeOfDay`), so saving never
    // moves it within its day.
    const pickedDay = storedDateFromDateInput(date);
    const txDate =
      // The time it already had, opened and left as it was, is no pick: the
      // date keeps its own seconds (and a dragged row its place).
      pickedDay && timeOffered && pickedTime !== null && pickedTime !== unpickedTime
        ? storedDateAtMinutes(pickedDay, pickedTime)
        : (pickedDay ?? storedDateNow());

    try {
      // Build the submission payload; validate per type.
      let submitPayload: CreateTransactionInput | null = null;
      let preparedSubmitPayload: CreateTransactionInput | null = null;
      let planSubmit: (() => void) | null = null;

      if (isBalanceAdjustmentType) {
        if (!accountId) {
          setFieldErrors({ account: I18n.t('transactions.editor.error.required') });
          showToast(I18n.t('transactions.editor.error.complete_required'));
          activateField('account');
          return;
        }
        submitPayload = {
          type,
          amount: numericAmount,
          currency: accountCurrency(accountId),
          date: txDate,
          accountId,
          categoryId: null,
          fromAccountId: null,
          toAccountId: null,
          note: resolvedNote,
          tags,
          // An adjustment has no options panel, so there is no details row to
          // show what was typed before switching to it. Keep what the row
          // already had rather than saving text nobody can see.
          details:
            initialValues?.type === 'balance_adjustment'
              ? initialValues.details?.trim() || null
              : null,
          sentiment: 'neutral',
          reimbursable: false,
        };
        preparedSubmitPayload = submitPayload;
      } else if (isTransferType) {
        const transferErrors: typeof fieldErrors = {};
        if (!fromAccountId)
          transferErrors.from_account = I18n.t('transactions.editor.error.required');
        if (!toAccountId) transferErrors.to_account = I18n.t('transactions.editor.error.required');
        if (fromAccountId && toAccountId && fromAccountId === toAccountId) {
          transferErrors.to_account = I18n.t('transactions.editor.error.must_be_different_account');
        }
        // An investment tracked by its worth cannot give more than it has, as
        // its own Take out says. A rule's runs are later, when it may have more.
        const most =
          fromAccountId && !recurringTemplate
            ? mostToTransferOut(fromAccountId, txDate, initialValues?.id ?? null)
            : null;
        if (most !== null && numericAmount > most + 0.005) {
          const message = I18n.t('investments.only_have', {
            quantity: formatAmount(most, settings, {
              currencyCode: accountCurrency(fromAccountId),
            }),
          });
          setFieldErrors({ amount: message });
          showToast(message);
          activateField('amount');
          return;
        }
        if (Object.keys(transferErrors).length > 0) {
          setFieldErrors(transferErrors);
          showToast(I18n.t('transactions.editor.error.complete_required'));
          if (transferErrors.from_account) activateField('fromAccount');
          else if (transferErrors.to_account) activateField('toAccount');
          return;
        }
        // The fee's account may have changed since the sheet checked it (a
        // loan picked as the from account, say): back to the sheet to charge it
        // to an account that can pay it, or remove it.
        if (
          transferFee &&
          !canChargeTransferFee(transferFee.side === 'to' ? selectedToAccount : selectedFromAccount)
        ) {
          void triggerHaptic('warning');
          setTransferFeeSheetVisible(true);
          return;
        }
        const fromCurrency = accountCurrency(isUntracked ? toAccountId : fromAccountId);
        const toCurrency = accountCurrency(toAccountId);
        // Cross-currency transfer: credit the destination in its own currency.
        // Prefer the user-entered received amount; otherwise convert at the
        // latest cached rate (manual rates configurable in Exchange Rates).
        const crossCurrency = fromCurrency !== toCurrency;
        const enteredToAmount = transferToAmount.trim() ? Number(transferToAmount) : null;
        const computedToAmount =
          enteredToAmount !== null && Number.isFinite(enteredToAmount) && enteredToAmount > 0
            ? enteredToAmount
            : convert(numericAmount, fromCurrency, toCurrency, rateTable).value;
        submitPayload = {
          type,
          amount: numericAmount,
          currency: fromCurrency,
          toAmount: crossCurrency ? computedToAmount : null,
          date: txDate,
          fromAccountId: isUntracked ? null : fromAccountId,
          toAccountId,
          accountId: null,
          // Only a counted transfer has a reporting category.
          categoryId: transferCounted && !isUntracked ? transferCategoryId : null,
          countsAsExpense: !isUntracked && transferReporting === 'expense',
          countsAsIncome: !isUntracked && transferReporting === 'income',
          note: resolvedNote,
          tags,
          details: resolvedDetails,
          sentiment: 'neutral',
          reimbursable: false,
        };
        preparedSubmitPayload = submitPayload;
      } else {
        const baseErrors: typeof fieldErrors = {};
        // A bill a friend paid has not left any of the user's accounts yet,
        // and a shared album's bill can wait on no account until the user
        // picks one.
        if (!accountId && !owesFriendPayer && !groupBill) {
          baseErrors.account = I18n.t('transactions.editor.error.required');
        }
        if (!categoryId) baseErrors.category = I18n.t('transactions.editor.error.required');
        if (Object.keys(baseErrors).length > 0) {
          setFieldErrors(baseErrors);
          showToast(I18n.t('transactions.editor.error.complete_required'));
          if (baseErrors.account) activateField('account');
          else if (baseErrors.category) activateField('category');
          return;
        }
        const customReportingAmount =
          showReportingFxEditor && customFxRate !== null
            ? reportingAmountFromRate(numericAmount, customFxRate)
            : null;
        // When the amount is entered in a currency other than the account's,
        // freeze the converted account-currency value so balances stay correct.
        const acctCurrency = accountCurrency(accountId);
        const accountAmount =
          entryCurrency !== acctCurrency
            ? acctCurrency === settings.currencyCode && customReportingAmount !== null
              ? customReportingAmount
              : convert(numericAmount, entryCurrency, acctCurrency, rateTable).value
            : null;
        submitPayload = {
          type,
          amount: numericAmount,
          currency: entryCurrency,
          ...(customReportingAmount !== null && customFxRate !== null
            ? {
                reportingCurrency: settings.currencyCode,
                reportingAmount: customReportingAmount,
                fxRate: customFxRate,
              }
            : {}),
          accountAmount,
          date: txDate,
          accountId,
          categoryId,
          fromAccountId: null,
          toAccountId: null,
          note: resolvedNote,
          tags,
          details: resolvedDetails,
          ...splitReceipts(receipts),
          sentiment,
          // Only an expense can be reimbursed; income keeps the column false so
          // switching type does not leave a stale flag behind.
          reimbursable: type === 'expense' ? reimbursable : false,
          ...locationPayload(),
        };
        preparedSubmitPayload = submitPayload;
      }

      // Whose entry it is goes with the save only when someone was picked;
      // otherwise a new entry is stamped at the insert and an edit leaves it.
      if (ledgerPeople && submitPayload && pickedMemberId !== undefined) {
        submitPayload = { ...submitPayload, memberId: pickedMemberId };
        preparedSubmitPayload = submitPayload;
      }

      if (recurringTemplate) {
        if (!submitPayload) return;
        settlePagerNow();
        recurringTemplate.onReady(
          submitPayload,
          submitPayload.type === 'transfer' ? transferFee : null,
        );
        return;
      }

      // An expense paid in instalments is saved as a plan: the amount is its
      // total and the date its first payment.
      if (
        instalmentActive &&
        instalmentChoice &&
        instalmentOptions &&
        submitPayload &&
        submitPayload.type === 'expense'
      ) {
        const capturedPayload = submitPayload;
        const capturedChoice = instalmentChoice;
        // The bank's amount set in the sheet must still fit the total, which
        // may have changed since.
        if (
          capturedChoice.amount != null &&
          canSplitInstalments(capturedPayload.amount, capturedChoice.count) &&
          !isRegularAmountValid(capturedPayload.amount, capturedChoice.count, capturedChoice.amount)
        ) {
          showToast(I18n.t('instalments.amount_too_large'));
          setInstalmentSheetVisible(true);
          return;
        }
        if (!canSplitInstalments(capturedPayload.amount, capturedChoice.count)) {
          const message =
            capturedPayload.amount > 0
              ? I18n.t('instalments.total_too_small', { count: capturedChoice.count })
              : I18n.t('instalments.enter_total_first');
          setFieldErrors({ amount: message });
          showToast(message);
          activateField('amount');
          return;
        }
        // A receipt, the longer note and the reimbursement tick belong to one
        // real payment: the first, made at once. A new plan that starts later
        // has nowhere to keep them. The mood and a picked place are not kept
        // either, but neither is worth stopping the save for (and the place
        // is not reported as set). A saved expense keeps them all, since it
        // is the first payment itself.
        const firstPaymentLater =
          mode === 'create' &&
          dayKeyFromIsoLocal(capturedPayload.date) > dayKeyFromDateLocal(new Date());
        if (
          firstPaymentLater &&
          (capturedPayload.receiptUri ||
            capturedPayload.reimbursable ||
            capturedPayload.tags ||
            capturedPayload.details?.trim())
        ) {
          showToast(I18n.t('instalments.extras_need_today'));
          return;
        }
        if (firstPaymentLater) locationEventRef.current = null;
        // Jump the list to the first payment only when it exists.
        preparedSubmitPayload = firstPaymentLater ? null : capturedPayload;
        planSubmit = () => {
          instalmentOptions.onSubmitPlan({ transaction: capturedPayload, choice: capturedChoice });
        };
        submitPayload = null;
      }

      // A new bill split with an album's people: show the split for a last
      // look (or a change) before it is saved; its Done adds the bill. Not
      // when the split has been seen already (`splitSeenRef`), and before
      // anything reacts to the save (`onSubmitReady`), since Back keeps the
      // bill unsaved.
      if (
        submitPayload &&
        confirmsSplitBeforeAdd({
          confirmSplitBeforeAdd,
          mode,
          confirmed: splitConfirmed,
          seen: splitSeenRef.current,
          canOpenSplitBill,
          splitMode,
          type: submitPayload.type,
          rows: splits,
        })
      ) {
        splitConfirmRef.current = { bulk: bulkOverride };
        handleOpenSplitBill();
        return;
      }

      const splitSaveRoute = resolveSplitSaveRoute({
        splitMode,
        type,
        isRecurring: !!recurringTemplate,
        albumBill: isAlbumBill,
        rows: splits,
        hadPersistedSplits: hasInitialSplits,
      });
      // With no other participant the payer owns the whole bill, including
      // when the switch cleared the draft rows or the album has one member.
      const billSplits: SplitDraft[] =
        isAlbumBill && !hasFriendSplits && submitPayload
          ? [selfSplitRow(submitPayload.amount, splits.find((row) => row.isSelf)?.personName)]
          : splits;
      const useSplitsPath = splitSaveRoute === 'splits';
      // Whether this save adds an unsettled split bill. A bulk save lands after
      // a short delay, so the next entry's free-limit check counts it here.
      let addsUnsettledBill = false;

      if (useSplitsPath && submitPayload) {
        // Sum only UNPAID splits (Me + outstanding friends). Paid splits are
        // settled — their amounts have already been deducted from the parent
        // expense via Mark Paid, so they should not be counted here.
        const sumOfUnpaidSplits = billSplits.reduce(
          (acc, s) => (s.paid ? acc : acc + (Number(s.amount) || 0)),
          0,
        );
        // The user's own share of a bill a friend paid cannot go below what
        // they have already paid that friend back.
        const paidBack = friendPayer?.paidBack ?? 0;
        if (
          paidBack > 0 &&
          (Number(splits.find((s) => s.isSelf)?.amount) || 0) + 0.005 < paidBack
        ) {
          pendingSplitToastRef.current = I18n.t('transactions.editor.split.paid_floor', {
            amount: formatAmount(paidBack, settings, { currencyCode: entryCurrency }),
          });
          handleOpenSplitBill();
          return;
        }
        if (Math.abs(sumOfUnpaidSplits - submitPayload.amount) > 0.005) {
          // Don't fail silently: reducing the amount below the friends' total
          // floors the user's own share at 0, so the split no longer balances.
          // Surface a toast and move the user to the split page to fix it —
          // its sum bar shows the exact mismatch. Covers create and update.
          const overBy = sumOfUnpaidSplits > submitPayload.amount;
          pendingSplitToastRef.current = overBy
            ? I18n.t('transactions.editor.split.negative_self')
            : I18n.t('transactions.editor.split.sum_mismatch', {
                diff: formatAmount(submitPayload.amount - sumOfUnpaidSplits, settings, {
                  currencyCode: entryCurrency,
                }),
              });
          handleOpenSplitBill();
          return;
        }

        // Offline album defaults put the editor in split mode before the usual
        // Split Bill opening gate runs. Check before writing the unsettled bill.
        addsUnsettledBill = friendPayer
          ? owesFriendPayer && (Number(splits.find((s) => s.isSelf)?.amount) || 0) > paidBack
          : splits.some((s) => !s.isSelf && !s.paid && Number(s.amount) > 0);
        if (
          defaultSplitRows &&
          !groupBill &&
          addsUnsettledBill &&
          !checkLimit('split_bills', getUnpaidSplitBillCount())
        ) {
          return;
        }
      }

      const finishSave = () => {
        for (const path of receiptsToDeleteOnSave(receipts, persistedReceiptsRef.current)) {
          deleteReceiptImage(path);
        }
        if (preparedSubmitPayload) onSubmitReady?.(preparedSubmitPayload);
        void triggerHaptic('success');
        if (locationEventRef.current) {
          void trackEvent(AnalyticsEvents.TRANSACTION_LOCATION_SET, {
            source: locationEventRef.current,
          });
          locationEventRef.current = null;
        }
        if (ledgerPeople && pickedMemberId !== undefined && pickedMemberId !== defaultMemberId) {
          void trackEvent(AnalyticsEvents.SHARED_LEDGER_ENTRY_ASSIGNED, { mode });
        }
      };
      perfInteraction(
        mode === 'edit' ? 'editor_update' : bulk ? 'editor_bulk_save' : 'editor_save',
      );
      // Committed before any wait, so the unmount cleanup keeps the receipt of
      // a save still landing; a refused one takes it back.
      receiptCommittedRef.current = true;

      if (onSubmitConfirmed && submitPayload) {
        confirmedSubmitRef.current = true;
        setConfirmedSaving(true);
        try {
          await onSubmitConfirmed(submitPayload);
          finishSave();
          settlePagerNow();
          // Closed once the remove guard is down (`closeAfterSave`).
          if (editorMountedRef.current) requestCloseAfterSave();
        } finally {
          confirmedSubmitRef.current = false;
          if (editorMountedRef.current) setConfirmedSaving(false);
        }
        return;
      }

      let deferredSubmit: (() => void) | null = null;
      // An expense re-typed as a transfer clears its splits through the split
      // path, and still saves the fee it was given.
      const capturedExtras: TransactionEditorSubmitExtras = {
        transferFee: submitPayload?.type === 'transfer' ? transferFee : null,
      };
      if (splitSaveRoute !== 'plain' && submitPayload && onSubmitWithSplits) {
        const capturedPayload = submitPayload;
        const capturedSplits = useSplitsPath ? billSplits : [];
        if (confirmSplitSubmit && !(await confirmSplitSubmit(capturedSplits))) return;
        if (groupBill) {
          // Waited for, adding several too: a refused save keeps this draft.
          confirmedSubmitRef.current = true;
          setConfirmedSaving(true);
          let saved: boolean | void;
          try {
            saved = await onSubmitWithSplits(capturedPayload, capturedSplits, capturedExtras);
          } finally {
            confirmedSubmitRef.current = false;
            if (editorMountedRef.current) setConfirmedSaving(false);
          }
          if (saved === false) {
            receiptCommittedRef.current = false;
            return;
          }
          if (!bulk) {
            finishSave();
            settlePagerNow();
            if (editorMountedRef.current) requestCloseAfterSave();
            return;
          }
          // Saved: the bulk reset below clears the form, with nothing left to submit.
          if (!editorMountedRef.current) return;
        } else {
          deferredSubmit = () => {
            void onSubmitWithSplits(capturedPayload, capturedSplits, capturedExtras);
          };
        }
      } else if (submitPayload) {
        const capturedPayload = submitPayload;
        deferredSubmit = () => onSubmit(capturedPayload, capturedExtras);
      } else {
        deferredSubmit = planSubmit;
      }
      finishSave();

      // Bulk create mode: keep the editor open and make the reset feel instant.
      // Reset the per-transaction fields (amount / note / receipt / splits) on
      // THIS frame so the numpad clears and refocuses immediately, then hand
      // the create off on a short timer (see BULK_CREATE_SUBMIT_DELAY_MS). The
      // create is itself optimistic (the transaction lands in state
      // synchronously and the SQLite write is deferred), so nothing here waits
      // on the DB. Type / account / category / date / sentiment are kept for
      // the next entry.
      if (bulk) {
        // The captured payload already owns the receipt — detach it from the
        // editor without deleting the file, and reset the commit flag so the
        // next (not-yet-saved) entry starts clean.
        receiptsRef.current = [];
        persistedReceiptsRef.current = [];
        receiptCommittedRef.current = false;
        setReceipts([]);
        setReceiptTrayOpen(false);
        setAmount('');
        setAmountExpression('');
        setNote('');
        setDetails('');
        setTags(null);
        setNoteSuggestions([]);
        setFieldErrors({});
        // The next entry starts split with the album's people again, as the
        // first did (a shared album's bill counts toward no free limit),
        // unless "Just for me" is on: it stays on for the next entry.
        justForMeRowsRef.current = null;
        const albumSplitRows =
          type === 'expense' &&
          defaultSplitRows &&
          !(offerJustForMe && justForMe) &&
          (groupBill ||
            isPro ||
            getUnpaidSplitBillCount() + (addsUnsettledBill ? 1 : 0) <
              PRO_LIMITS.FREE_MAX_UNSETTLED_SPLIT_BILLS)
            ? defaultSplitRows.map((row) => ({ ...row, id: newId() }))
            : null;
        if (splitMode || albumSplitRows) {
          setSplitMode(albumSplitRows !== null);
          setSplits(albumSplitRows ?? []);
          setNewlyPaidIds(new Set());
        }
        if (albumSplitRows) setSplitEvenly(true);
        // The next entry's split has not been seen yet.
        splitSeenRef.current = false;
        // The reimbursement tick belongs to the entry that was just saved, not
        // to the next one, and the panel has to give the keypad back. The
        // transfer's spending tick stays: someone logging several repayments in
        // a row wants each one counted the same way.
        setReimbursable(false);
        // A fee is charged on one transfer; the next one starts without.
        setTransferFee(null);
        resetCustomFx();
        setOptionsOpen(false);
        setBulkEntryNonce((n) => n + 1);
        activateField('amount');
        if (deferredSubmit) {
          setTimeout(deferredSubmit, BULK_CREATE_SUBMIT_DELAY_MS);
        }
        return;
      }

      // Normal path: close modal immediately, then submit after the dismiss
      // animation. Settle the type pager first: closing while it is still
      // dragging or settling tears down its native view mid-transition,
      // which crashes on both platforms (Sentry MONEY2TIME-S on iOS,
      // MONEY2TIME-1Y on Android).
      settlePagerNow();
      onClose();

      if (deferredSubmit) {
        // Prefer landing the create behind the dismiss animation, but cap the
        // wait: `runAfterInteractions` alone is unbounded, and downstream
        // consumers (the calendar's scroll-to-day waits ~1.5s for the new
        // transaction to appear before giving up) rely on the create arriving
        // promptly even on a busy device.
        runAfterInteractionsCapped(deferredSubmit, SUBMIT_MAX_DELAY_MS);
      }
    } catch (submitError) {
      showToast(getErrorMessage(submitError, I18n.t('errors.generic_operation_failed')));
    }
  };

  // A confirmed split: the Add it was opened from goes ahead, now that the
  // page has closed and its rows are the editor's.
  const handleSubmitRef = useRef(handleSubmit);
  handleSubmitRef.current = handleSubmit;
  useEffect(() => {
    if (!submitAfterSplitConfirm || splitRouteOpen) return;
    const { bulk } = submitAfterSplitConfirm;
    setSubmitAfterSplitConfirm(null);
    // A frame first, so the page's Add shows it is busy before the save
    // holds the thread.
    requestAnimationFrame(() => {
      splitConfirmedRef.current = true;
      void handleSubmitRef.current(bulk).finally(() => {
        // A save that ends the form closes the page after it (`closeAfterSave`).
        if (!closeAfterSaveRef.current) closeSplitPage();
      });
    });
  }, [closeSplitPage, splitRouteOpen, submitAfterSplitConfirm]);

  const title =
    mode === 'create'
      ? I18n.t('transactions.editor.title_create')
      : I18n.t('transactions.editor.title_edit');
  // Label for the below-the-numpad action(s): "Add" on a new entry, "Update"
  // when editing (honours an explicit override either way).
  const saveLabel =
    submitLabelOverride ??
    (instalmentActive && instalmentChoice
      ? I18n.t(mode === 'edit' ? 'instalments.convert_payments' : 'instalments.add_payments', {
          count: instalmentChoice.count,
        })
      : mode === 'create'
        ? I18n.t('transactions.editor.title_create')
        : I18n.t('transactions.editor.title_edit'));
  // The plan in a line under the purchase amount: "RM200.00/mo · until Oct 2, 2027".
  const instalmentPurchaseAmount = Number(amount);
  const instalmentFeeSummary =
    instalmentActive && instalmentChoice?.fee
      ? computeInstalmentFee(instalmentPurchaseAmount, instalmentChoice.count, instalmentChoice.fee)
      : null;
  const instalmentTotal = instalmentFeeSummary?.total ?? instalmentPurchaseAmount;
  const instalmentFirstIso = storedDateFromDateInput(date) ?? dayKeyFromDateLocal(new Date());
  const instalmentSummary =
    instalmentActive && instalmentChoice && Number.isFinite(instalmentTotal) && instalmentTotal > 0
      ? (() => {
          const plan = describeInstalmentChoice(
            instalmentChoice,
            instalmentTotal,
            instalmentFirstIso,
          );
          const schedule = I18n.t(`instalments.summary_line.${instalmentChoice.frequency}`, {
            amount: formatAmount(plan.regular, settings, { currencyCode: entryCurrency }),
            end: formatPlanDay(plan.lastDate),
          });
          if (!instalmentFeeSummary?.feeAmount) return schedule;
          const total = I18n.t('instalments.fee_total', {
            total: formatAmount(instalmentTotal, settings, { currencyCode: entryCurrency }),
          });
          return `${total} · ${schedule}`;
        })()
      : null;
  // The fee's amount, in the currency of the account that pays it, for the chip.
  const transferFeePayingAccount =
    isTransferType && transferFee
      ? transferFee.side === 'to'
        ? selectedToAccount
        : selectedFromAccount
      : null;
  const transferFeeLabel =
    transferFee && transferFeePayingAccount
      ? formatAmount(transferFee.amount, settings, {
          currencyCode: transferFeePayingAccount.currency,
        })
      : null;
  const openTransferFeeSheet = () => {
    void triggerHaptic('selection');
    setTransferFeeSheetVisible(true);
  };
  // Back to the sheet when its "First payment" row opened the date picker.
  const reopenInstalmentSheet = () => {
    if (!instalmentDraft) return;
    setTimeout(() => setInstalmentSheetVisible(true), MODAL_HANDOFF_MS);
  };
  const openInstalmentSheet = () => {
    if (!instalmentChoice && instalmentOptions?.canStart && !instalmentOptions.canStart()) return;
    void triggerHaptic('selection');
    Keyboard.dismiss();
    setInstalmentSheetVisible(true);
  };
  // The type selector lives in the header as swipeable tabs (create/edit).
  const useTypeTabs = showTypeSelector;
  const typeTint = useCallback(
    (value: TransactionType) =>
      value === 'expense'
        ? themeColors.error
        : value === 'income'
          ? themeColors.success
          : themeColors.primary,
    [themeColors.error, themeColors.primary, themeColors.success],
  );
  // Type pager: one real page per available type, so a swipe peeks the next
  // type's form (the active page is interactive; the rest are read-only mirrors).
  const activeTypeIndex = Math.max(
    0,
    availableTypeCards.findIndex((c) => c.value === type),
  );
  const pagerRef = useRef<PagerView>(null);
  const initialTypeIndexRef = useRef(activeTypeIndex);
  // useTypeTabs can be false (only one type allowed), in which case the pager
  // never mounts and pagerRef stays null; syncing against activeTypeIndex is
  // then a harmless no-op.
  const {
    positionRef: pagerPositionRef,
    scrollEnabled: pagerScrollEnabled,
    onPageScrollStateChanged,
    transitioningRef: pagerTransitioningRef,
    settleNow: settlePagerNow,
  } = usePagerTabSync(pagerRef, useTypeTabs ? activeTypeIndex : initialTypeIndexRef.current);

  // The Save button and the header back button above both settle the pager
  // before calling `onClose`, but the screen can also be dismissed by the
  // native edge-swipe-back gesture or the Android hardware back button,
  // neither of which goes through `onClose` at all. Both still fire
  // `beforeRemove` first, so intercept it the same way an unsaved-changes
  // prompt would: hold the removal, settle the pager, then replay the
  // original action once it is safe (Sentry MONEY2TIME-S / MONEY2TIME-1Y).
  useEffect(() => {
    return navigation.addListener('beforeRemove', (e) => {
      if (!pagerTransitioningRef.current) return;
      e.preventDefault();
      settlePagerNow();
      requestAnimationFrame(() => navigation.dispatch(e.data.action));
    });
  }, [navigation, pagerTransitioningRef, settlePagerNow]);

  const handlePagerSelected = useCallback(
    (event: PagerViewOnPageSelectedEvent) => {
      const position = event.nativeEvent.position;
      pagerPositionRef.current = position;
      const nextType = availableTypeCards[position]?.value;
      if (nextType && nextType !== type) handleTypeChange(nextType);
    },
    [availableTypeCards, handleTypeChange, type, pagerPositionRef],
  );

  // Per-type field selection: live values for the active type, the stashed
  // selection for the others (mirrors what handleTypeChange would restore).
  // Category name/icon lookup across ALL categories (preview pages may show a
  // different type's category than the one currently in `categoryPreviewById`).
  const allCategoryPreviewById = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c]));
    const previews = new Map<string, { icon: string; name: string }>();
    [...categories, ...(groupCategories ?? [])].forEach((category) => {
      const parent = category.parentId ? byId.get(category.parentId) : null;
      previews.set(category.id, {
        icon: resolveCategoryIcon(category.icon, parent?.icon ?? null),
        name: parent ? `${parent.name} / ${category.name}` : category.name,
      });
    });
    return previews;
  }, [categories, groupCategories]);
  const transferCategoryPreview = useMemo(
    () =>
      transferCounted && transferCategoryId
        ? (allCategoryPreviewById.get(transferCategoryId) ?? null)
        : null,
    [allCategoryPreviewById, transferCategoryId, transferCounted],
  );
  const noteSuggestionsVisible = noteSuggestions.length > 0 && activeField === 'note';
  // Pinned bottom panel action row. A compact button row (account / split /
  // currency / sentiment / receipt) rides above the amount; buttons appear only
  // when relevant to the active type.
  const showAccountChip = !isTransferType && !isBalanceAdjustmentType;
  const showSplitButton = !hideSplitMode && type === 'expense' && !recurringTemplate;
  const showCurrencyButton =
    !isTransferType && !isBalanceAdjustmentType && enabledCurrencies.length > 1;
  const showSentimentButton = !recurringTemplate && type === 'expense';
  // Gear opens the options panel: the reimbursement tick on an expense, the
  // count-as-spending tick on a transfer, and the details note on all three.
  // Where it happened, a row of the options panel: offered with Locations on,
  // and always shown on an entry that already has a place, so it can be seen
  // and removed.
  const showLocationRow =
    !recurringTemplate &&
    (type === 'expense' || type === 'income') &&
    (settings.transactionLocationsEnabled || location !== null);
  const showOptionsButton =
    // A rule keeps only a transfer's reporting, and one into a loan takes the loan's own.
    recurringTemplate
      ? type === 'transfer' && !isUntracked && selectedToAccount?.type !== 'loan'
      : type === 'expense' || type === 'income' || type === 'transfer';
  // Another type, or a loan to pay into, can take the panel's rows away.
  useEffect(() => {
    if (!showOptionsButton) setOptionsOpen(false);
  }, [showOptionsButton]);
  // Lit when the panel is open or holds a tick, a note or a place worth noticing.
  const optionsActive =
    hasDetails ||
    (showLocationRow && location !== null) ||
    (type === 'transfer' ? transferCounted : type === 'expense' && reimbursable);
  // Receipt attach rides at the right end of the action row (money-in/out).
  const showReceiptButton = !recurringTemplate && (type === 'expense' || type === 'income');
  const receiptTrayVisible = receiptTrayOpen && showReceiptButton && receipts.length > 0;
  const showTransferFeeButton = isTransferType && !isUntracked;
  // Currency now lives on the amount card, not the action row.
  const showActionRow =
    showAccountChip ||
    showSplitButton ||
    showSentimentButton ||
    showReceiptButton ||
    showTransferFeeButton ||
    showOptionsButton;
  // Compact 4-row pad with flat, short keys; save row owns the bottom inset.
  const numpadBodyHeight = numpadBodyHeightFor(windowHeight);
  const viewfinderHeight = editorViewfinderHeight(windowHeight, numpadBodyHeight + 12);
  const numpadFooterBottomPad = numpadFooterPadFor(safeAreaInsets.bottom);
  // Bottom padding for the sticky background so its last row clears the pinned
  // panel. Keyed only on the measured panel height (NOT the collapse state) so
  // toggling the numpad doesn't change this style — which would bust CategoryGrid's
  // memo and re-render every category tile mid-animation (a visible jank).
  const backgroundContentStyle = useMemo(
    () => ({ paddingHorizontal: 16, paddingTop: 14, paddingBottom: panelHeight + 24 }),
    [panelHeight],
  );

  const handleNoteFocus = useCallback(() => {
    pickedNoteRef.current = null;
    if (noteBlurFrameRef.current !== null) {
      cancelAnimationFrame(noteBlurFrameRef.current);
      noteBlurFrameRef.current = null;
    }
    // Focusing the note pulls the numpad up to its spot (if collapsed) so the
    // keyboard overlays it in place rather than opening onto empty space.
    setNumpadExpanded(true);
    setActiveField('note');
  }, []);

  const handleNoteBlur = useCallback(() => {
    if (noteBlurFrameRef.current !== null) {
      cancelAnimationFrame(noteBlurFrameRef.current);
    }
    noteBlurFrameRef.current = requestAnimationFrame(() => {
      noteBlurFrameRef.current = null;
      if (noteInputRef.current?.isFocused()) return;
      setActiveField((prev) => (prev === 'note' ? null : prev));
    });
  }, []);

  const handleDateSelect = useCallback(
    (nextDate: string) => {
      setDate(nextDate);
      activateField('amount');
    },
    [activateField],
  );

  const handleAmountValueChange = useCallback((expr: string) => {
    setAmountExpression(expr);
    if (!expr) {
      setAmount('');
    } else {
      const evaluated = evaluateExpression(expr);
      setAmount(Number.isFinite(evaluated) ? formatMoney(evaluated) : '');
    }
  }, []);

  // Tapping the amount display dismisses the note keyboard (bringing the numpad
  // back). Whatever was borrowing the pad's slot steps aside.
  const handleAmountRowPress = useCallback(() => {
    void triggerHaptic('selection');
    noteInputRef.current?.blur();
    setNumpadExpanded(true);
    setOptionsOpen(false);
    setReceiptTrayOpen(false);
    activateField(null);
  }, [activateField]);

  // Toolbar sentiment: neutral -> happy -> sad -> neutral.
  const cycleSentiment = useCallback(() => {
    void triggerHaptic('selection');
    setSentiment((current) =>
      current === 'neutral' ? 'happy' : current === 'happy' ? 'sad' : 'neutral',
    );
  }, []);

  const handleAccountSelect = useCallback(
    (nextAccountId: string) => {
      setAccountId(nextAccountId);
      // Default the entry currency to the newly chosen account's currency,
      // except on a shared album's bill being edited: its currency is the
      // group's, and the account only says where the user's money moved. An
      // entry of the user's own in a shared album, split with nobody, is not
      // the group's yet and follows its account like any other.
      if (!(isAlbumBill && mode === 'edit')) {
        setEntryCurrency(accountCurrency(nextAccountId));
        resetCustomFx();
      }
      // The category is picked from the grid behind, which is always there.
      clearActiveField();
    },
    [accountCurrency, clearActiveField, isAlbumBill, mode, resetCustomFx],
  );

  /** What a new rule can give money to from no account, such as an employer's into EPF. */
  const startsRule = !!recurringTemplate && mode === 'create';
  const untrackedInto = useMemo(
    () => (startsRule ? untrackedTargets(accounts, investmentHoldings, rateTable) : NO_TARGETS),
    [accounts, investmentHoldings, rateTable, startsRule],
  );
  const fromChoices = useMemo(
    () => (untrackedInto.size > 0 ? [notTrackedChoice()] : undefined),
    [untrackedInto],
  );
  const toAccounts = useMemo(
    () => (isUntracked ? accounts.filter(({ id }) => untrackedInto.has(id)) : accounts),
    [accounts, isUntracked, untrackedInto],
  );

  const handleFromAccountSelect = useCallback(
    (nextAccountId: string) => {
      setFromAccountId(nextAccountId);
      let to = toAccountId;
      if (nextAccountId === NOT_TRACKED) {
        // No account pays a fee, and only some investments can be given it.
        setTransferFee(null);
        if (to && !untrackedInto.has(to)) to = null;
        setToAccountId(to);
      }
      activateField(to ? null : 'toAccount');
    },
    [activateField, toAccountId, untrackedInto],
  );

  const handleToAccountSelect = useCallback(
    (nextAccountId: string) => {
      setToAccountId(nextAccountId);
      // Note is optional — don't auto-jump into it after the last required
      // transfer field is set; just dismiss the picker's active state.
      clearActiveField();
    },
    [clearActiveField],
  );

  const handleSwapTransferAccounts = useCallback(() => {
    void triggerHaptic('selection');
    setFromAccountId(toAccountId);
    setToAccountId(fromAccountId);
    setFieldErrors((previous) => {
      if (!previous.from_account && !previous.to_account) return previous;
      const next = { ...previous };
      delete next.from_account;
      delete next.to_account;
      return next;
    });
  }, [fromAccountId, toAccountId]);

  const categoryNoteLabel = useCallback(
    (targetCategoryId: string) => categoryPreviewById.get(targetCategoryId)?.name ?? null,
    [categoryPreviewById],
  );

  const handleNoteChange = useCallback((nextNote: string) => {
    // A composing keyboard (Pinyin, Japanese, Korean) still has the half-typed
    // text marked in the field when a suggestion is picked, and the blur in
    // handleSelectNoteSuggestion commits it — firing onChangeText with that text
    // a beat *after* the pick and silently undoing it. The pick is latched and
    // the one change that walks back on it is dropped, so the pick stands.
    const resolution = resolveNoteChange(nextNote, pickedNoteRef.current);
    pickedNoteRef.current = null;
    if (resolution.kind === 'keepPick') {
      setNote(resolution.note);
      return;
    }
    setNote(nextNote);
    if (autoAlbumCategoryRef.current && !categoryPickedRef.current) {
      const key = albumCategoryForText(nextNote, albumCategoriesRef.current ?? undefined);
      if (key) setCategoryId(albumCategoryId(key));
    }
    if (noteSuggestionsTimerRef.current) clearTimeout(noteSuggestionsTimerRef.current);
    if (!nextNote.trim()) {
      setNoteSuggestions([]);
      return;
    }
    noteSuggestionsTimerRef.current = setTimeout(() => {
      setNoteSuggestions(getDistinctNotesSuggestions(nextNote.trim()));
    }, 150);
  }, []);

  // Picking a note suggestion: set it directly (no lookup timer), close the
  // list, and in create mode prefill the category/account from the last matching
  // txn. The account is set unconditionally (create mode always starts on the
  // default account, so an `!accountId` guard would never let the note's account
  // win) and its currency follows. The amount is intentionally left alone — the
  // user still enters the amount for this transaction.
  const handleSelectNoteSuggestion = useCallback(
    (suggestion: string) => {
      if (noteSuggestionsTimerRef.current) clearTimeout(noteSuggestionsTimerRef.current);
      pickedNoteRef.current = suggestion;
      setNote(suggestion);
      setNoteSuggestions([]);
      noteInputRef.current?.blur();
      if (mode !== 'create') return;
      const fields = getLatestTransactionFieldsByNote(suggestion);
      if (!fields) return;
      if (!categoryId && fields.categoryId) setCategoryId(fields.categoryId);
      // The note's last transaction may reference an account that has since been
      // deleted (the lookup filters the transaction, not the account). Only adopt
      // it when it still exists so the default account isn't cleared to a dead id.
      if (fields.accountId && accounts.some((account) => account.id === fields.accountId)) {
        setAccountId(fields.accountId);
        setEntryCurrency(accountCurrency(fields.accountId));
        resetCustomFx();
      }
    },
    [accountCurrency, accounts, categoryId, mode, resetCustomFx],
  );

  useEffect(
    () => () => {
      if (noteSuggestionsTimerRef.current) clearTimeout(noteSuggestionsTimerRef.current);
      if (noteBlurFrameRef.current !== null) cancelAnimationFrame(noteBlurFrameRef.current);
    },
    [],
  );

  const handleCategorySelect = useCallback(
    (nextCategoryId: string) => {
      setCategoryId(nextCategoryId);
      categoryPickedRef.current = true;
      if (mode === 'create') {
        autoNoteFromCategoryRef.current = categoryNoteLabel(nextCategoryId);
      }
      // Picking a category is the cue to bring the amount pad up for entry.
      setNumpadExpanded(true);
      // Note is optional, so just close the picker instead of jumping into it.
      clearActiveField();
    },
    [categoryNoteLabel, clearActiveField, mode],
  );

  const categoryPanelParents = useMemo(
    () =>
      topLevelCategories.map((item) => ({
        id: item.id,
        name: item.name,
        icon: resolveCategoryIcon(item.icon),
      })),
    [topLevelCategories],
  );
  const categoryPanelChildren = useMemo(() => {
    const panelChildrenByParent = new Map<string, { id: string; name: string; icon: string }[]>();
    childCategoriesByParent.forEach((items, parentId) => {
      const parentNode = topLevelCategoryById.get(parentId);
      const panelChildren = items.map((item) => ({
        id: item.id,
        name: item.name,
        icon: resolveCategoryIcon(item.icon, parentNode?.icon ?? null),
      }));
      panelChildrenByParent.set(parentId, panelChildren);
    });
    return panelChildrenByParent;
  }, [childCategoriesByParent, topLevelCategoryById]);

  // Category grids for BOTH expense and income, built regardless of the active
  // type so each swipeable pager page can render its own inline grid (the active
  // type alone wouldn't populate the peeked page). Shape matches CategoryGrid.
  const categoryDataByType = useMemo(() => {
    const build = (targetType: 'expense' | 'income') => {
      const parents: { id: string; name: string; icon: string }[] = [];
      const parentRawIconById = new Map<string, string | null>();
      const childByParent = new Map<string, { id: string; name: string; icon: string }[]>();
      categories.forEach((category) => {
        if (category.type !== targetType || category.parentId) return;
        parents.push({
          id: category.id,
          name: category.name,
          icon: resolveCategoryIcon(category.icon),
        });
        parentRawIconById.set(category.id, category.icon ?? null);
      });
      if (!hideSubcategories) {
        categories.forEach((category) => {
          if (category.type !== targetType || !category.parentId) return;
          const parentIcon = parentRawIconById.get(category.parentId) ?? null;
          const child = {
            id: category.id,
            name: category.name,
            icon: resolveCategoryIcon(category.icon, parentIcon),
          };
          const existing = childByParent.get(category.parentId);
          if (existing) existing.push(child);
          else childByParent.set(category.parentId, [child]);
        });
      }
      return { parents, childByParent };
    };
    return { expense: build('expense'), income: build('income') };
  }, [categories, hideSubcategories]);
  const groupCategoryData = useMemo(
    () =>
      groupCategories
        ? {
            parents: groupCategories.map((category) => ({
              id: category.id,
              name: category.name,
              icon: resolveCategoryIcon(category.icon),
            })),
            childByParent: new Map<string, { id: string; name: string; icon: string }[]>(),
          }
        : null,
    [groupCategories],
  );

  // A large tappable account card used on the transfer (From / To) and
  // balance-adjustment backgrounds. Inactive pager pages render it read-only.
  const renderAccountCard = (
    label: string,
    account: ReturnType<typeof accountById.get> | null,
    field: 'account' | 'fromAccount' | 'toAccount',
    isActive: boolean,
    hasError: boolean,
    /** Picked instead of an account. */
    choice?: AccountPickerChoice,
  ) => (
    <Pressable
      disabled={!isActive}
      onPress={() => activateField(field)}
      className={cn(
        'flex-row items-center gap-3 rounded-3xl border bg-card/60 px-4 py-4',
        hasError ? 'border-destructive/60' : 'border-border/40',
      )}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-secondary/60">
        {account ? (
          <AccountLogo
            logoId={account.logoId}
            type={account.type}
            goalEmoji={account.goalEmoji}
            size={28}
          />
        ) : choice ? (
          choice.icon
        ) : (
          <CreditCard size={20} color={themeColors.textMuted} />
        )}
      </View>
      <View className="flex-1">
        <Text variant="caption" tone="muted">
          {label}
        </Text>
        <Text
          variant="subheading"
          numberOfLines={1}
          className={cn(account || choice ? '' : 'text-muted-foreground/60')}
        >
          {account?.name ?? choice?.label ?? I18n.t('transactions.editor.choose_account')}
        </Text>
      </View>
    </Pressable>
  );

  // Sticky-mode background: the category grid fills the screen behind the pinned
  // numpad for expense/income; transfers show From -> To; balance adjustments
  // show the single account. Reserves bottom padding for the pinned panel.
  const renderStickyBackground = (pageType: TransactionType, isActive: boolean) => {
    const pageSel = isActive
      ? { accountId, fromAccountId, toAccountId, categoryId }
      : fieldSelectionsByTypeRef.current[pageType];

    if (pageType === 'expense' || pageType === 'income') {
      const data =
        pageType === 'expense' && groupCategoryData
          ? groupCategoryData
          : categoryDataByType[pageType];
      return (
        <CategoryGrid
          className="flex-1"
          contentContainerStyle={backgroundContentStyle}
          parents={data.parents}
          childByParent={data.childByParent}
          allowParentSelection
          selectedCategoryId={pageSel.categoryId}
          onSelect={isActive ? handleCategorySelect : noopCategorySelect}
        />
      );
    }

    if (pageType === 'transfer') {
      const pageFromAccount = pageSel.fromAccountId
        ? (accountById.get(pageSel.fromAccountId) ?? null)
        : null;
      const pageToAccount = pageSel.toAccountId
        ? (accountById.get(pageSel.toAccountId) ?? null)
        : null;
      return (
        <ScrollView
          className="flex-1"
          contentContainerStyle={backgroundContentStyle}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderAccountCard(
            I18n.t('transactions.editor.from'),
            pageFromAccount,
            'fromAccount',
            isActive,
            isActive && !!fieldErrors.from_account,
            pageSel.fromAccountId === NOT_TRACKED ? fromChoices?.[0] : undefined,
          )}
          <View className="my-2 flex-row items-center">
            <View className="h-[1px] flex-1 bg-border/15" />
            <Pressable
              // Money only comes from no account, never goes to it.
              disabled={!isActive || isUntracked}
              onPress={handleSwapTransferAccounts}
              accessibilityRole="button"
              accessibilityLabel={I18n.t('transactions.editor.swap_accounts')}
              style={{ opacity: isActive && isUntracked ? 0.35 : 1 }}
              className="mx-2.5 h-9 w-9 items-center justify-center rounded-full border border-primary/35 bg-primary/10 active:opacity-85"
            >
              <ArrowLeftRight size={16} color={themeColors.primary} />
            </Pressable>
            <View className="h-[1px] flex-1 bg-border/15" />
          </View>
          {renderAccountCard(
            I18n.t('transactions.editor.to'),
            pageToAccount,
            'toAccount',
            isActive,
            isActive && !!fieldErrors.to_account,
          )}
        </ScrollView>
      );
    }

    // Balance adjustment: single account.
    const pageAccount = pageSel.accountId ? (accountById.get(pageSel.accountId) ?? null) : null;
    return (
      <ScrollView
        className="flex-1"
        contentContainerStyle={backgroundContentStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderAccountCard(
          I18n.t('transactions.editor.account'),
          pageAccount,
          'account',
          isActive,
          isActive && !!fieldErrors.account,
        )}
      </ScrollView>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={[]}>
      <View
        style={styles.screenContainer}
        onStartShouldSetResponder={shouldHandleBackgroundPress}
        onResponderRelease={clearActiveField}
      >
        <TabletContentContainer style={{ flex: 1 }}>
          <View
            className="px-5 pb-2 flex-row items-center"
            style={{ paddingTop: topInset + (windowHeight < 700 ? 8 : 16) }}
            onStartShouldSetResponder={shouldHandleBackgroundPress}
            onResponderRelease={clearActiveField}
          >
            {/* Left slot: back button, plus the title when not in tab mode.
                Equal flex with the right slot keeps the centered tabs truly
                centered regardless of how wide the actions are. */}
            <View className="flex-1 flex-row items-center gap-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={I18n.t('common.back')}
                onPress={() => {
                  void triggerHaptic('selection');
                  // Same PagerView-unmount hazard as the submit path above:
                  // this button sits beside the pager and never went through
                  // its swipe handler (Sentry MONEY2TIME-S / MONEY2TIME-1Y).
                  settlePagerNow();
                  onClose();
                }}
                className="w-8 h-8 rounded-full bg-secondary items-center justify-center"
              >
                <ChevronLeft size={14} color={themeColors.textSoft} />
              </Pressable>
              {!useTypeTabs ? <Text variant="subheading">{title}</Text> : null}
            </View>

            {useTypeTabs ? (
              <View className="flex-row items-center justify-center gap-4">
                {availableTypeCards.map((item) => {
                  const active = type === item.value;
                  return (
                    <Pressable
                      key={item.value}
                      onPress={() => handleTypeChange(item.value)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      className="relative pb-1"
                    >
                      <View className="flex-row items-center gap-1">
                        <TransactionTypeGlyph
                          type={item.value}
                          size={13}
                          color={active ? typeTint(item.value) : themeColors.textMuted}
                        />
                        <Text
                          variant="caption"
                          className={cn(
                            'font-semibold',
                            active ? 'text-foreground' : 'text-muted-foreground',
                          )}
                        >
                          {item.label}
                        </Text>
                      </View>
                      <View
                        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                        style={{ backgroundColor: active ? typeTint(item.value) : 'transparent' }}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            {/* Right slot: the save action lives below the numpad,
                so here we keep only Delete (edit). */}
            <View className="flex-1 flex-row items-center justify-end gap-2">
              {mode === 'edit' && onDelete ? (
                // Match the back button exactly (size + secondary circle) so the
                // header reads symmetric — back left / delete right — with the
                // centered tabs between. The coral glyph keeps the delete intent.
                <Pressable
                  onPress={onDelete}
                  accessibilityRole="button"
                  accessibilityLabel={deleteLabel}
                  className="h-8 w-8 items-center justify-center rounded-full bg-secondary"
                >
                  <Trash2 size={14} color={themeColors.coral} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {headerNotice ? (
            <View className="px-4 pb-2">
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  headerNotice.onPress();
                }}
                accessibilityRole="button"
                className="flex-row items-center gap-2 rounded-2xl border border-primary/25 bg-primary/10 px-3.5 py-2.5 active:opacity-70"
              >
                <ClayIcon
                  name="settings/instalments"
                  size={18}
                  flatSize={15}
                  flatColor={themeColors.primary}
                />
                <Text variant="caption" tone="primary" numberOfLines={1} className="flex-1">
                  {headerNotice.label}
                </Text>
                <Text variant="caption" tone="primary" className="font-bold">
                  {headerNotice.actionLabel}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {useTypeTabs ? (
            <View style={styles.pager}>
              <PagerView
                ref={pagerRef}
                style={styles.pager}
                initialPage={initialTypeIndexRef.current}
                offscreenPageLimit={offscreenPageLimitFor(availableTypeCards.length)}
                scrollEnabled={pagerScrollEnabled}
                onPageSelected={handlePagerSelected}
                onPageScrollStateChanged={onPageScrollStateChanged}
              >
                {availableTypeCards.map((card) => (
                  <View key={card.value} style={styles.pager}>
                    {renderStickyBackground(card.value, card.value === type)}
                  </View>
                ))}
              </PagerView>
            </View>
          ) : (
            <View style={styles.pager}>{renderStickyBackground(type, true)}</View>
          )}
        </TabletContentContainer>
      </View>
      <Animated.View
        style={[
          styles.panel,
          { backgroundColor: themeColors.card, borderColor: themeColors.border },
          panelAnimatedStyle,
        ]}
        onLayout={(event) => {
          // Reserve the background's bottom padding for the full panel; only
          // capture height while the numpad shows so a keyboard-driven collapse
          // (numpad hidden) doesn't shrink it.
          if (keyboardVisible) return;
          const measured = event.nativeEvent.layout.height;
          setPanelHeight((prev) => (Math.abs(prev - measured) < 1 ? prev : measured));
        }}
      >
        {/* Floating collapse chevron — sits above the whole panel at the top
              right (above the handle), so it's reachable in both states. */}
        <Pressable
          onPress={toggleNumpad}
          accessibilityRole="button"
          accessibilityLabel={numpadExpanded ? 'Hide keypad' : 'Show keypad'}
          hitSlop={10}
          style={[
            styles.collapseChevron,
            { backgroundColor: themeColors.card, borderColor: themeColors.border },
          ]}
          className="h-9 w-9 items-center justify-center rounded-full border active:opacity-70"
        >
          {numpadExpanded ? (
            <ChevronDown size={18} color={themeColors.textMuted} />
          ) : (
            <ChevronUp size={18} color={themeColors.textMuted} />
          )}
        </Pressable>

        {/* Grab handle at the very top of the panel — tap to toggle, or drag
              up/down to pull the numpad open / closed. */}
        <GestureDetector gesture={handleGesture}>
          <View
            accessibilityRole="button"
            accessibilityLabel={numpadExpanded ? 'Hide keypad' : 'Show keypad'}
            className="items-center pb-0.5 pt-2.5"
          >
            <View className="h-1 w-10 rounded-full bg-border/70" />
          </View>
        </GestureDetector>

        {/* Action row: account chip + split + currency + sentiment + receipt.
              Scrolls horizontally when the chips (e.g. a long account name) run
              past the edge instead of wrapping. */}
        {showActionRow ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.actionRow}
            contentContainerStyle={styles.actionRowContent}
          >
            {/* A friend paid: no account to pick until the user pays them
                  back, and the panel under the amount says who paid. */}
            {showAccountChip && !owesFriendPayer ? (
              <Pressable
                onPress={() => {
                  void triggerHaptic('selection');
                  activateField('account');
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.account')}
                // A long account name is cut short; "Choose account" never is.
                style={selectedAccount ? styles.accountChip : undefined}
                className={cn(
                  'h-9 flex-row items-center gap-1.5 rounded-full border px-3 active:opacity-70',
                  fieldErrors.account
                    ? 'border-destructive/50 bg-destructive/5'
                    : 'border-border/30 bg-secondary/60',
                )}
              >
                {selectedAccount ? (
                  <AccountLogo
                    logoId={selectedAccount.logoId}
                    type={selectedAccount.type}
                    goalEmoji={selectedAccount.goalEmoji}
                    size={16}
                  />
                ) : (
                  <CreditCard size={14} color={themeColors.textMuted} />
                )}
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className={cn('shrink', selectedAccount ? '' : 'text-muted-foreground')}
                >
                  {selectedAccount?.name ?? I18n.t('transactions.editor.choose_account')}
                </Text>
                <ChevronDown size={12} color={themeColors.textMuted} />
              </Pressable>
            ) : null}
            {instalmentsOffered ? (
              <Pressable
                onPress={openInstalmentSheet}
                disabled={hasFriendSplits}
                accessibilityRole="button"
                accessibilityState={{ selected: instalmentActive, disabled: hasFriendSplits }}
                accessibilityLabel={
                  instalmentActive && instalmentChoice
                    ? I18n.t(`instalments.chip_active.${instalmentChoice.frequency}`, {
                        count: instalmentChoice.count,
                      })
                    : I18n.t('instalments.chip_label')
                }
                className={cn(
                  'h-9 flex-row items-center gap-1.5 rounded-full border px-3 active:opacity-70',
                  instalmentActive
                    ? 'border-primary/40 bg-primary/15'
                    : 'border-border/30 bg-secondary/60',
                )}
                style={{ opacity: hasFriendSplits ? 0.4 : 1 }}
              >
                <ClayIcon
                  name="settings/instalments"
                  size={18}
                  flatSize={15}
                  flatColor={instalmentActive ? themeColors.primary : themeColors.textMuted}
                />
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className={instalmentActive ? 'text-primary' : ''}
                >
                  {instalmentActive && instalmentChoice
                    ? I18n.t(`instalments.chip_active.${instalmentChoice.frequency}`, {
                        count: instalmentChoice.count,
                      })
                    : I18n.t('instalments.chip_label')}
                </Text>
              </Pressable>
            ) : null}
            {showSplitButton ? (
              <Pressable
                onPress={() => handleOpenSplitBill()}
                disabled={!canOpenSplitBill}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.split.button_label')}
                className={cn(
                  'h-9 flex-row items-center gap-1.5 rounded-full border px-3 active:opacity-70',
                  splitMode && splits.some((s) => !s.isSelf)
                    ? 'bg-primary/15 border-primary/40'
                    : 'bg-secondary/60 border-border/30',
                )}
                style={{ opacity: canOpenSplitBill ? 1 : 0.4 }}
              >
                {/* Category art reads as clay; flat mode gets the line glyph
                      the other chips in this row use. */}
                {isFlatIcons ? (
                  <SplitSquareHorizontal
                    size={15}
                    color={
                      splitMode && splits.some((s) => !s.isSelf)
                        ? themeColors.primary
                        : themeColors.textMuted
                    }
                  />
                ) : (
                  <CategoryEmoji icon="coins-checkmark" size={16} />
                )}
                <Text variant="caption" numberOfLines={1}>
                  {I18n.t('transactions.editor.split.button_short')}
                </Text>
                {splitBillsUnpaidCount > 0 ? (
                  <View className="h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1">
                    <Text className="text-white text-[10px] font-bold leading-[13px]">
                      {splitBillsUnpaidCount}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            ) : null}
            {showSentimentButton ? (
              <Pressable
                onPress={cycleSentiment}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.sentiment_label')}
                className="h-9 w-9 items-center justify-center rounded-full border border-border/30 bg-secondary/60 active:opacity-70"
              >
                <SentimentIcon sentiment={sentiment} size={22} />
              </Pressable>
            ) : null}
            {showReceiptButton ? (
              // Once a receipt is attached the camera turns into a receipts
              // button: it opens the strip of them in the keypad's slot, where
              // each opens in the full-screen preview (replace / crop / remove)
              // and Add takes more.
              <Pressable
                onPress={() => {
                  if (receipts.length === 0) {
                    handleAddReceipt();
                    return;
                  }
                  void triggerHaptic('selection');
                  toggleReceiptTray();
                }}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.receipt.label')}
                accessibilityValue={
                  receipts.length > 1
                    ? { text: I18n.t('receipts.count_label', { count: receipts.length }) }
                    : undefined
                }
                accessibilityState={
                  receipts.length > 0 ? { expanded: receiptTrayVisible } : undefined
                }
                className={cn(
                  'h-9 flex-row items-center justify-center gap-1.5 rounded-full border active:opacity-70',
                  receipts.length > 0
                    ? 'border-primary/40 bg-primary/15 px-3.5'
                    : 'w-9 border-border/30 bg-secondary/60',
                )}
              >
                {receipts.length > 0 ? (
                  <>
                    {isFlatIcons ? (
                      <ReceiptText size={15} color={themeColors.primary} />
                    ) : (
                      <CategoryEmoji icon="invoice" size={15} />
                    )}
                    <Text variant="caption" className="font-medium text-primary">
                      {I18n.t('transactions.editor.receipt.label')}
                    </Text>
                    {receipts.length > 1 ? (
                      <View className="h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1">
                        <Text
                          variant="label"
                          className="font-semibold text-primary-foreground"
                          style={{ fontVariant: ['tabular-nums'] }}
                        >
                          {receipts.length}
                        </Text>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <Camera size={16} color={themeColors.textMuted} />
                )}
              </Pressable>
            ) : null}
            {showTransferFeeButton ? (
              <Pressable
                onPress={openTransferFeeSheet}
                accessibilityRole="button"
                accessibilityLabel={I18n.t('transactions.editor.transfer_fee.title')}
                accessibilityValue={transferFeeLabel ? { text: transferFeeLabel } : undefined}
                className={cn(
                  'h-9 flex-row items-center gap-1.5 rounded-full border px-3 active:opacity-70',
                  transferFeeLabel
                    ? 'border-primary/40 bg-primary/15'
                    : 'border-border/30 bg-secondary/60',
                )}
              >
                <Receipt
                  size={15}
                  color={transferFeeLabel ? themeColors.primary : themeColors.textMuted}
                />
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className={transferFeeLabel ? 'text-primary' : ''}
                >
                  {transferFeeLabel
                    ? I18n.t('transactions.editor.transfer_fee.chip_active', {
                        amount: transferFeeLabel,
                      })
                    : I18n.t('transactions.editor.transfer_fee.chip_label')}
                </Text>
              </Pressable>
            ) : null}
            {showOptionsButton ? (
              <Pressable
                onPress={toggleOptionsPanel}
                accessibilityRole="button"
                accessibilityState={{ expanded: optionsOpen }}
                accessibilityLabel={I18n.t('reimbursements.options_title')}
                className={cn(
                  'h-9 w-9 items-center justify-center rounded-full border active:opacity-70',
                  optionsOpen || optionsActive
                    ? 'border-primary/40 bg-primary/15'
                    : 'border-border/30 bg-secondary/60',
                )}
              >
                <Settings2
                  size={16}
                  color={optionsOpen || optionsActive ? themeColors.primary : themeColors.textMuted}
                />
              </Pressable>
            ) : null}
          </ScrollView>
        ) : null}

        {/* Amount + Note — one card split by a divider. Amount sits on the
              left (no label); tapping it brings the pad back. The bottom margin
              doubles as the clean gap above the keyboard when the note is typed.
              The whole card is a drag target for expand/collapse (see
              cardDragGesture); taps on the amount / note still pass through. */}
        <GestureDetector gesture={cardDragGesture}>
          <View className="mx-4 mb-3 mt-2 rounded-2xl border border-border/25 bg-secondary/30">
            <Pressable
              onPress={handleAmountRowPress}
              accessibilityRole="button"
              className="flex-row items-center justify-between px-4 pb-2 pt-3"
            >
              <View className="shrink">
                <Text
                  numberOfLines={1}
                  style={[
                    styles.panelAmount,
                    amountDisplay.length > 12
                      ? { fontSize: 24, lineHeight: 30 }
                      : amountDisplay.length > 9
                        ? { fontSize: 30, lineHeight: 37 }
                        : { fontSize: 34, lineHeight: 42 },
                  ]}
                  className={cn(
                    amountTone === 'error'
                      ? 'text-destructive'
                      : amountTone === 'success'
                        ? 'text-success'
                        : 'text-foreground',
                  )}
                >
                  {amountDisplay}
                </Text>
                {workTimeNudgeParts ? (
                  <Text variant="caption" tone="muted" style={styles.nudgeLabel}>
                    {workTimeNudgeParts.before}
                    <Text variant="caption" tone="primary" style={styles.nudgeLabel}>
                      {workTimeNudgeParts.hours}
                    </Text>
                    {workTimeNudgeParts.after}
                  </Text>
                ) : null}
                {instalmentSummary ? (
                  <Pressable
                    onPress={openInstalmentSheet}
                    hitSlop={6}
                    accessibilityRole="button"
                    className="active:opacity-70"
                  >
                    <Text variant="caption" tone="primary" numberOfLines={2}>
                      {instalmentSummary}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {showCurrencyButton || transferReceivedLabel || reportingEquivLabel ? (
                <View className="items-end gap-1 pl-2">
                  {/* Currency selector lives here now — the amount row has room on
                      its right, so it reads as "amount, in this currency". */}
                  {showCurrencyButton ? (
                    <Pressable
                      onPress={() => {
                        void triggerHaptic('selection');
                        setCurrencyPickerVisible(true);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={entryCurrency}
                      className="h-8 flex-row items-center gap-1 rounded-full border border-border/40 bg-card px-2.5 active:opacity-70"
                    >
                      <Coins size={13} color={themeColors.textMuted} />
                      <Text variant="caption" className="font-medium">
                        {entryCurrency}
                      </Text>
                      <ChevronDown size={11} color={themeColors.textMuted} />
                    </Pressable>
                  ) : null}
                  {transferReceivedLabel ? (
                    <Pressable
                      // A rule converts at the rate of each run: it keeps no amount of its own.
                      disabled={!!recurringTemplate}
                      onPress={() => setTransferFxModalVisible(true)}
                      hitSlop={6}
                      className="flex-row items-center gap-1"
                    >
                      <Text
                        variant="caption"
                        numberOfLines={1}
                        style={{ color: themeColors.primary }}
                      >
                        {transferReceivedLabel}
                      </Text>
                      {recurringTemplate ? null : <Pencil size={11} color={themeColors.primary} />}
                    </Pressable>
                  ) : null}
                  {reportingEquivLabel ? (
                    <Pressable
                      disabled={!showReportingFxEditor}
                      onPress={openReportingFxEditor}
                      hitSlop={6}
                      accessibilityRole={showReportingFxEditor ? 'button' : 'text'}
                      accessibilityLabel={
                        showReportingFxEditor
                          ? I18n.t('transactions.editor.fx_edit')
                          : reportingEquivLabel
                      }
                      className="flex-row items-center gap-1 active:opacity-70"
                    >
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {reportingEquivLabel}
                      </Text>
                      {showReportingFxEditor ? (
                        <Pencil size={11} color={themeColors.primary} />
                      ) : null}
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </Pressable>

            {sharePanel || offerJustForMe ? (
              // The split in one card under the amount: who paid and the
              // user's share, and "Just for me", which assigns the full share to the user.
              <View className="mx-3 mb-3 overflow-hidden rounded-xl bg-secondary/60">
                {sharePanel ? (
                  // Opens the split, as the account chip it stands in for did.
                  <Pressable
                    onPress={() => handleOpenSplitBill()}
                    accessibilityRole="button"
                    accessibilityLabel={`${I18n.t('transactions.editor.split.your_share_label')} ${formatAmount(
                      sharePanel.share,
                      settings,
                      { currencyCode: entryCurrency },
                    )}, ${sharePanel.payerLabel}`}
                    className="flex-row items-center px-3 py-2 active:opacity-70"
                  >
                    <View className="shrink flex-row items-center gap-1.5">
                      <UsersRound size={14} color={themeColors.textMuted} />
                      <Text variant="caption" tone="muted" numberOfLines={1}>
                        {I18n.t('transactions.editor.split.your_share_label')}
                      </Text>
                      <Text variant="bodyStrong" numberOfLines={1} className="shrink">
                        {formatAmount(sharePanel.share, settings, {
                          currencyCode: entryCurrency,
                        })}
                      </Text>
                    </View>
                    <View className="mx-2.5 h-5 w-[1px] bg-border/40" />
                    <View className="flex-1 flex-row items-center gap-1.5">
                      <PersonAvatar
                        name={sharePanel.avatarName}
                        partyKey={sharePanel.avatarKey}
                        size={20}
                        imageUri={sharePanel.avatarUri}
                      />
                      <Text variant="caption" numberOfLines={1} className="shrink">
                        {sharePanel.payerLabel}
                      </Text>
                    </View>
                  </Pressable>
                ) : null}
                {sharePanel && offerJustForMe ? (
                  <View className="mx-3 h-[1px] bg-border/40" />
                ) : null}
                {offerJustForMe ? (
                  <Pressable
                    onPress={() => handleJustForMeChange(!justForMe)}
                    hitSlop={{ top: 4, bottom: 4 }}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: justForMe }}
                    accessibilityLabel={I18n.t('transactions.editor.split.just_for_me')}
                    accessibilityHint={I18n.t('transactions.editor.split.just_for_me_hint', {
                      album: defaultSplitAlbumName,
                    })}
                    className="flex-row items-center justify-between py-1 pl-3 pr-1.5 active:opacity-70"
                  >
                    <Text
                      variant="caption"
                      className="min-w-0 flex-1 font-medium"
                      numberOfLines={1}
                    >
                      {I18n.t('transactions.editor.split.just_for_me')}
                    </Text>
                    <Switch
                      value={justForMe}
                      onValueChange={handleJustForMeChange}
                      style={styles.justForMeSwitch}
                      trackColor={{
                        false: `${themeColors.mutedForeground}40`,
                        true: themeColors.primary,
                      }}
                      ios_backgroundColor={`${themeColors.mutedForeground}40`}
                      thumbColor="#FFFFFF"
                      importantForAccessibility="no"
                      accessibilityElementsHidden
                    />
                  </Pressable>
                ) : null}
              </View>
            ) : null}

            <View className="h-[1px] bg-border/20" />

            {/* Note — focusing it raises the keyboard. Measured with the
                  album row under it, so the suggestions float above both. */}
            <View
              onLayout={(event) => {
                const measured = event.nativeEvent.layout.height;
                setNoteRowHeight((prev) => (Math.abs(prev - measured) < 1 ? prev : measured));
              }}
            >
              <View className="flex-row items-center gap-2.5 px-4 py-2.5">
                <FileText size={16} color={themeColors.textMuted} />
                <TextInput
                  ref={noteInputRef}
                  value={note}
                  onChangeText={handleNoteChange}
                  placeholder={I18n.t('transactions.editor.optional')}
                  placeholderTextColor={`${themeColors.mutedForeground}99`}
                  returnKeyType="done"
                  onFocus={handleNoteFocus}
                  onBlur={handleNoteBlur}
                  onSubmitEditing={() => noteInputRef.current?.blur()}
                  autoCorrect={false}
                  autoComplete="off"
                  spellCheck={false}
                  style={[
                    SINGLE_LINE_TEXT_INPUT_STYLE,
                    styles.noteInput,
                    { color: themeColors.text },
                  ]}
                />
                {recurringTemplate ? null : (
                  <TagPicker
                    value={tags}
                    onChange={setTags}
                    type={type}
                    note={note}
                    categoryId={
                      isTransferType
                        ? transferCounted
                          ? transferCategoryId
                          : null
                        : isBalanceAdjustmentType
                          ? null
                          : categoryId
                    }
                    editingId={initialValues?.id}
                  />
                )}
              </View>
              {albumNote ? (
                <>
                  <View className="h-[1px] bg-border/20" />
                  <Pressable
                    onPress={() => {
                      void triggerHaptic('selection');
                      albumNote.onOpenAlbum();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={albumNote.albumName}
                    className="flex-row items-center gap-2.5 px-4 py-3 active:opacity-70"
                  >
                    <Images size={16} color={themeColors.textMuted} />
                    <Text variant="body" numberOfLines={1} className="flex-1">
                      {albumNote.albumName}
                    </Text>
                    <ChevronRight size={16} color={themeColors.textMuted} />
                  </Pressable>
                </>
              ) : null}
            </View>
          </View>
        </GestureDetector>

        {/* Collapsible region (numpad + save). Always mounted — collapsing
              slides it off-screen via the panel translate rather than unmounting,
              so the amount card smoothly pulls down. The peek padding is the
              margin left below the card when collapsed. */}
        <View
          style={styles.collapsible}
          onLayout={(event) => {
            const measured = event.nativeEvent.layout.height;
            setCollapsibleHeight((prev) => (Math.abs(prev - measured) < 1 ? prev : measured));
          }}
        >
          {receiptCameraOpen ? (
            /* The viewfinder takes the numpad's slot, so framing a receipt
                 never leaves the entry you are part-way through filling in. */
            <View style={{ paddingBottom: numpadFooterBottomPad }}>
              <AppErrorBoundary fallback={<CameraUnavailable onDismiss={closeReceiptCamera} />}>
                <Suspense
                  fallback={
                    <View
                      className="mx-4 items-center justify-center rounded-[22px] bg-black"
                      style={{ height: viewfinderHeight }}
                    >
                      <ActivityIndicator color="#fff" />
                    </View>
                  }
                >
                  <InlineReceiptCamera
                    viewfinderHeight={viewfinderHeight}
                    onCaptured={handleReceiptCaptured}
                    albumPickLimit={receiptPickMax}
                    onSavedMany={handleReceiptsSaved}
                    onClose={closeReceiptCamera}
                  />
                </Suspense>
              </AppErrorBoundary>
            </View>
          ) : (
            <>
              <View style={{ height: numpadBodyHeight }}>
                {optionsOpen ? (
                  /* Options take the keypad's place, not the whole drawer:
                       Save stays put underneath, so switching an option on and
                       saving is two taps rather than three. The negative margin
                       claws back the COLLAPSE_PEEK the drawer reserves above
                       the keypad, which is more air than the card needs. It
                       scrolls only on a phone too short for every row. */
                  <ScrollView
                    ref={optionsScrollRef}
                    className="flex-1"
                    style={{ marginTop: -OPTIONS_PANEL_PULL_UP }}
                    contentContainerClassName="px-5 pb-2"
                    keyboardShouldPersistTaps="handled"
                    scrollEnabled={!detailsEditing}
                    showsVerticalScrollIndicator={false}
                    alwaysBounceVertical={false}
                  >
                    {detailsEditing ? (
                      <>
                        {/* Typing the longer note: the box expands in place,
                              the drawer rides the keyboard so the box sits right
                              on it, and the other options step aside until Done. */}
                        <View className="mb-1.5 flex-row items-center justify-between px-1">
                          <Text variant="caption" tone="muted" className="uppercase">
                            {I18n.t('transactions.editor.details.title')}
                          </Text>
                          <Pressable
                            onPress={() => {
                              void triggerHaptic('selection');
                              detailsInputRef.current?.blur();
                            }}
                            accessibilityRole="button"
                            hitSlop={8}
                            className="active:opacity-70"
                          >
                            <Text variant="caption" tone="primary" className="font-semibold">
                              {I18n.t('common.done')}
                            </Text>
                          </Pressable>
                        </View>
                        <View
                          onLayout={(event) => {
                            const { y, height } = event.nativeEvent.layout;
                            const bottom = y + height;
                            setDetailsBoxBottom((prev) =>
                              Math.abs(prev - bottom) < 1 ? prev : bottom,
                            );
                          }}
                          className="rounded-2xl border border-primary/30 bg-secondary/40 px-4 py-3"
                        >
                          <TextInput
                            ref={detailsInputRef}
                            value={details}
                            onChangeText={setDetails}
                            multiline
                            maxLength={DETAILS_MAX_LENGTH}
                            textAlignVertical="top"
                            onBlur={() => setDetailsEditing(false)}
                            accessibilityLabel={I18n.t('transactions.editor.details.title')}
                            placeholder={I18n.t('transactions.editor.details.empty')}
                            placeholderTextColor={`${themeColors.mutedForeground}99`}
                            selectionColor={themeColors.primary}
                            style={[
                              styles.detailsInput,
                              {
                                color: themeColors.text,
                                minHeight: DETAILS_EXPANDED_MIN_HEIGHT,
                                // Grows with the text until it fills the
                                // slot, then scrolls inside.
                                maxHeight: Math.max(
                                  DETAILS_EXPANDED_MIN_HEIGHT,
                                  numpadBodyHeight - DETAILS_SLOT_CHROME,
                                ),
                              },
                            ]}
                          />
                          {/* Only near the cap, so a long paste is not cut
                                off without a word. */}
                          {details.length >= DETAILS_MAX_LENGTH - DETAILS_COUNTER_THRESHOLD ? (
                            <Text variant="caption" tone="muted" className="mt-1 self-end">
                              {`${details.length}/${DETAILS_MAX_LENGTH}`}
                            </Text>
                          ) : null}
                        </View>
                      </>
                    ) : (
                      <TransactionOptionsCard
                        type={type}
                        details={details}
                        onEditDetails={
                          recurringTemplate ? undefined : () => setDetailsEditing(true)
                        }
                        people={recurringTemplate ? null : ledgerPeople}
                        memberId={memberId}
                        createdBy={initialValues?.createdBy}
                        onSelectMember={handleSelectMember}
                        reimbursable={reimbursable}
                        isReimbursed={isReimbursed}
                        partReimbursed={partReimbursed}
                        onToggleReimbursable={handleToggleReimbursable}
                        reporting={transferReporting}
                        onPickReporting={() => setTransferPicker('reporting')}
                        category={transferCategoryPreview}
                        onPickCategory={() => setTransferPicker('category')}
                        location={
                          showLocationRow
                            ? {
                                placeName: location?.placeName ?? null,
                                onPress: () => setPlacePickerVisible(true),
                              }
                            : undefined
                        }
                        album={
                          albumOption?.expenseOnly && type !== 'expense' ? undefined : albumOption
                        }
                      />
                    )}
                  </ScrollView>
                ) : receiptTrayVisible ? (
                  /* The entry's receipts take the keypad's place, as the
                       options do: tap one to see, replace, crop or remove it,
                       or Add for more. Save stays underneath. */
                  <View
                    className="flex-1 px-5"
                    style={{ marginTop: -OPTIONS_PANEL_PULL_UP }}
                    testID="editor-receipt-tray"
                  >
                    <View className="mb-2 flex-row items-center justify-between px-1">
                      <Text variant="caption" tone="muted" className="uppercase">
                        {`${I18n.t('receipts.title')} · ${receipts.length}`}
                      </Text>
                      <Pressable
                        onPress={closeReceiptTray}
                        accessibilityRole="button"
                        hitSlop={8}
                        className="active:opacity-70"
                      >
                        <Text variant="caption" tone="primary" className="font-semibold">
                          {I18n.t('common.done')}
                        </Text>
                      </Pressable>
                    </View>
                    <ReceiptThumbnailStrip
                      receipts={receiptThumbnails}
                      onPressReceipt={setReceiptViewerIndex}
                      onAdd={handleAddReceipt}
                      size={RECEIPT_TRAY_THUMB_SIZE}
                      testID="editor-receipt-strip"
                    />
                  </View>
                ) : (
                  <NumpadPanel
                    onScreen={numpadExpanded}
                    resetNonce={bulkEntryNonce}
                    key={splitAmountRevision}
                    initialExpression={amount}
                    onValueChange={handleAmountValueChange}
                    onDatePress={() => activateField('date')}
                    dateLabel={formatDateDisplay(date, activeLocale)}
                    timeLabel={shownTimeLabel}
                  />
                )}
              </View>
              <View
                className="flex-row gap-2.5 px-4 pt-2"
                style={{ paddingBottom: numpadFooterBottomPad }}
              >
                {showBulkToggle && !instalmentActive ? (
                  <Pressable
                    onPress={() => {
                      void handleSubmit(true);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${saveLabel} · ${I18n.t('transactions.editor.bulk_mode')}`}
                    className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-primary/50 bg-primary/12 active:opacity-80"
                  >
                    <Layers size={16} color={themeColors.primary} />
                    <Text variant="bodyStrong" className="text-primary">
                      {saveLabel}
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  disabled={confirmedSaving}
                  onPress={() => {
                    void handleSubmit(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ busy: confirmedSaving }}
                  className="h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-primary active:opacity-90"
                >
                  {confirmedSaving ? <ActivityIndicator size="small" color="#fff" /> : null}
                  <Text variant="bodyStrong" className="text-primary-foreground">
                    {saveLabel}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </Animated.View>

      {/* Note suggestions. A sibling of the bottom panel rather than a child of
          the amount card, because the list is taller than that card *and* than
          the gap above the panel's own top edge: inside either it drew outside
          its parent's bounds, and a tap in the overflowing part fell straight
          through to the category grid behind it, which dismissed the keyboard
          instead of picking the suggestion (the "first tap does nothing" bug).
          Anchored to the screen it is always within its parent's bounds and
          always the topmost view, so the first tap lands. It carries the panel's
          translate so it stays glued to the note row as the keyboard opens. */}
      {noteSuggestionsVisible && collapsibleHeight > 0 && noteRowHeight > 0 ? (
        <Animated.View
          style={[
            styles.floatingSuggestions,
            {
              bottom:
                collapsibleHeight + CARD_TO_COLLAPSIBLE_GAP + noteRowHeight + NOTE_SUGGESTIONS_GAP,
              backgroundColor: themeColors.card,
              borderColor: themeColors.border,
            },
            panelAnimatedStyle,
          ]}
        >
          {noteSuggestions.map((suggestion, index) => (
            <React.Fragment key={suggestion}>
              {index > 0 ? <View className="mx-4 h-[1px] bg-border/15" /> : null}
              <Pressable
                style={styles.noteSuggestionRow}
                onPress={() => handleSelectNoteSuggestion(suggestion)}
              >
                <Text variant="body" numberOfLines={1} style={{ color: themeColors.text }}>
                  {suggestion}
                </Text>
              </Pressable>
            </React.Fragment>
          ))}
        </Animated.View>
      ) : null}
      {isTransferType && selectedFromAccount && selectedToAccount ? (
        <TransferFxModal
          visible={transferFxModalVisible}
          fromCurrency={selectedFromAccount.currency}
          toCurrency={selectedToAccount.currency}
          fromAmount={Number(amount) || 0}
          rateTable={rateTable}
          toAmount={transferToAmount}
          onClose={() => setTransferFxModalVisible(false)}
          onApply={setTransferToAmount}
        />
      ) : null}
      {showReportingFxEditor && reportingConversion ? (
        <TransferFxModal
          visible={reportingFxModalVisible}
          fromCurrency={effectiveEntryCurrency}
          toCurrency={settings.currencyCode}
          fromAmount={Number(amount) || 0}
          rateTable={rateTable}
          toAmount={formatEditableFxValue(reportingConversion.value, 2)}
          initialRate={reportingConversion.rateUsed}
          targetAmountLabel={I18n.t('transactions.editor.fx_converted')}
          onClose={() => setReportingFxModalVisible(false)}
          onApply={handleReportingFxApply}
        />
      ) : null}
      <AccountPickerSheet
        visible={activeField === 'account'}
        onClose={clearActiveField}
        accounts={accounts}
        accountGroups={accountGroups}
        selectedAccountId={accountId}
        onSelect={handleAccountSelect}
      />
      <AccountPickerSheet
        visible={activeField === 'fromAccount'}
        forTransfer
        choices={fromChoices}
        onClose={clearActiveField}
        accounts={accounts}
        accountGroups={accountGroups}
        selectedAccountId={fromAccountId}
        disabledId={toAccountId}
        onSelect={handleFromAccountSelect}
      />
      <AccountPickerSheet
        visible={activeField === 'toAccount'}
        forTransfer
        onClose={clearActiveField}
        accounts={toAccounts}
        accountGroups={accountGroups}
        selectedAccountId={toAccountId}
        disabledId={fromAccountId}
        onSelect={handleToAccountSelect}
      />
      <CategoryPickerSheet
        visible={activeField === 'category'}
        onClose={clearActiveField}
        parents={categoryPanelParents}
        childByParent={categoryPanelChildren}
        allowParentSelection
        selectedCategoryId={categoryId}
        onSelect={handleCategorySelect}
      />
      {isTransferType ? (
        <TransferFeeSheet
          visible={transferFeeSheetVisible}
          fromAccount={selectedFromAccount}
          toAccount={selectedToAccount}
          fee={transferFee}
          defaultCategoryId={transferFeeDefaultCategoryId}
          categoryParents={categoryDataByType.expense.parents}
          categoryChildByParent={categoryDataByType.expense.childByParent}
          categoryPreviewById={allCategoryPreviewById}
          onClose={() => setTransferFeeSheetVisible(false)}
          onApply={(next) => {
            setTransferFee(next);
            setTransferFeeSheetVisible(false);
          }}
        />
      ) : null}
      {/* Keep both steps in one native modal so the category picker can open immediately. */}
      <ThemeModal
        visible={transferPicker !== null}
        transparent
        animationType="fade"
        onRequestClose={closeTransferPicker}
      >
        {transferPicker === 'reporting' ? (
          <TransferReportingChoices
            value={transferReporting}
            onChange={handleTransferReporting}
            onClose={closeTransferPicker}
          />
        ) : (
          <CategoryPickerSheet
            overlay
            visible={transferPicker === 'category'}
            onClose={closeTransferPicker}
            parents={
              categoryDataByType[transferReporting === 'income' ? 'income' : 'expense'].parents
            }
            childByParent={
              categoryDataByType[transferReporting === 'income' ? 'income' : 'expense']
                .childByParent
            }
            allowParentSelection
            selectedCategoryId={transferCategoryId}
            onSelect={handleTransferCategorySelect}
          />
        )}
      </ThemeModal>
      <CurrencyPickerSheet
        visible={currencyPickerVisible}
        onClose={() => setCurrencyPickerVisible(false)}
        selectedCode={entryCurrency}
        restrictToCodes={enabledCurrencies}
        title={I18n.t('transactions.editor.amount')}
        onSelect={(code) => {
          void triggerHaptic('selection');
          setEntryCurrency(code);
          resetCustomFx();
          setOptionsOpen(false);
          setCurrencyPickerVisible(false);
        }}
      />
      {showLocationRow || placePickerVisible ? (
        <PlacePickerSheet
          visible={placePickerVisible}
          current={location}
          onClose={() => setPlacePickerVisible(false)}
          onSelect={(next, source) => {
            setLocation(next);
            setLocationSource(source);
          }}
          onRemove={() => {
            setLocation(null);
            // A removal is a choice: an edit clears the saved place, and the
            // automatic tag never comes back over it.
            setLocationSource('removed');
          }}
        />
      ) : null}
      <ReceiptViewerModal
        visible={viewedReceipt !== null}
        fileUri={getReceiptUri(viewedReceipt)}
        onClose={() => setReceiptViewerIndex(null)}
        onReplace={() => {
          const index = receiptViewerIndex;
          setReceiptViewerIndex(null);
          if (index !== null) handleReplaceReceipt(index);
        }}
        onCrop={handleCropReceipt}
        onRemove={handleRemoveReceipt}
        index={receiptViewerIndex ?? 0}
        count={receipts.length}
        onChangeIndex={setReceiptViewerIndex}
      />
      {instalmentsOffered ? (
        <InstalmentSheet
          visible={instalmentSheetVisible}
          value={instalmentChoice}
          total={Number.isFinite(instalmentPurchaseAmount) ? instalmentPurchaseAmount : 0}
          currency={entryCurrency}
          firstPaymentIso={instalmentFirstIso}
          draft={instalmentDraft}
          fromSavedExpense={mode === 'edit'}
          onApply={(choice) => {
            setInstalmentChoice(choice);
            setInstalmentDraft(null);
            setInstalmentSheetVisible(false);
          }}
          onRemove={() => {
            void triggerHaptic('selection');
            setInstalmentChoice(null);
            setInstalmentDraft(null);
            setInstalmentSheetVisible(false);
          }}
          onClose={() => {
            setInstalmentDraft(null);
            setInstalmentSheetVisible(false);
          }}
          onSetTotal={(nextTotal) => {
            setAmount(formatMoney(nextTotal));
            setAmountExpression('');
          }}
          onPickFirstPayment={(choice) => {
            setInstalmentDraft(choice);
            setInstalmentSheetVisible(false);
            // After the sheet has faded out: iOS will not present a second
            // modal while the first is still dismissing.
            setTimeout(() => activateField('date'), MODAL_HANDOFF_MS);
          }}
        />
      ) : null}
      <DatePickerModal
        visible={activeField === 'date'}
        value={date}
        time={shownTime}
        onTimeChange={timeOffered ? setPickedTime : undefined}
        canClearTime={unpickedTime === null}
        onSelect={(selected) => {
          handleDateSelect(selected);
          reopenInstalmentSheet();
        }}
        onClose={() => {
          clearActiveField();
          reopenInstalmentSheet();
        }}
      />
      {toast ? (
        <Animated.View
          entering={FadeIn.duration(140)}
          exiting={FadeOut.duration(160)}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            top: topInset + 56,
            alignItems: 'center',
            zIndex: 50,
          }}
        >
          <View className="max-w-full rounded-2xl bg-destructive px-4 py-2.5 shadow-lg">
            <Text variant="bodyStrong" numberOfLines={2} className="text-center text-white">
              {toast}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}
