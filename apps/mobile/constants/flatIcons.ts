import {
  AlarmClock,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BanknoteArrowDown,
  BarChart3,
  Bell,
  BellOff,
  BellRing,
  Calendar,
  CalendarClock,
  CalendarRange,
  Camera,
  CircleCheck,
  CirclePlay,
  CircleX,
  Clock3,
  CloudSync,
  CloudUpload,
  Coins,
  createLucideIcon,
  CreditCard,
  Crown,
  DatabaseBackup,
  Eye,
  EyeOff,
  FileText,
  Fingerprint,
  FolderTree,
  Frown,
  Gift,
  HandCoins,
  Heart,
  Home,
  ImagePlus,
  Images,
  Inbox,
  Landmark,
  LayoutGrid,
  LineChart,
  ListChecks,
  type LucideIcon,
  MapPinned,
  Meh,
  MessageCircle,
  MessageCircleQuestionMark,
  Mic,
  MonitorSmartphone,
  MousePointerClick,
  Newspaper,
  Nfc,
  Package,
  Palette,
  Pencil,
  Percent,
  PieChart,
  PiggyBank,
  Plus,
  ReceiptText,
  Repeat2,
  Scale,
  ScanLine,
  Search,
  Settings,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Smile,
  Sparkles,
  SplitSquareHorizontal,
  SquarePlus,
  Target,
  TrendingUp,
  UserRound,
  UsersRound,
  Wallet,
  Zap,
} from 'lucide-react-native';

import type { ClayIconName } from './clayIcons.generated';

/**
 * Which theme colour a flat icon is drawn in. Clay carries its own colour, so
 * these tones only exist on the flat side.
 */
export type FlatIconTone = 'primary' | 'text' | 'muted' | 'success' | 'destructive' | 'white';

export interface FlatIconSpec {
  icon: LucideIcon;
  tone?: FlatIconTone;
  strokeWidth?: number;
  /** Draw the glyph solid as well as stroked (an active tab, a Pro crown). */
  filled?: boolean;
}

// The same interlocking strokes as the clay MCP mark, in the current theme.
const Mcp = createLucideIcon('Mcp', [
  ['path', { d: 'M2 11.3 11.3 2a3.32 3.32 0 0 1 4.7 4.7l-7 7', key: 'outer' }],
  [
    'path',
    { d: 'M16 6.7a3.32 3.32 0 0 1 4.7 4.7l-8.1 8.1a1.2 1.2 0 0 0 0 1.7l1.5 1.5', key: 'tail' },
  ],
  ['path', { d: 'M13.65 4.35l-7 7a3.32 3.32 0 0 0 4.7 4.7l7-7', key: 'inner' }],
]);

/**
 * The flat line icon each clay illustration stands in for, used when the user
 * sets `iconStyle: 'flat'` (see `~/components/ui/ClayIcon`).
 *
 * Where the clay adoption replaced a specific Lucide icon, this map names that
 * exact icon so flat mode restores what was there before, not an approximation.
 * The handful of clay names that had no flat predecessor get the closest
 * Lucide equivalent. A call site whose old icon differed from the entry here
 * (the same clay art is reused in more than one place) passes its own `flat`
 * override rather than bending this map.
 *
 * `tone` is the *default* colour; every site can override it, and the sizes
 * stay at the call sites since flat line art reads at roughly 60-75% of the
 * clay size and the exact ratio differed per surface.
 */
export const FLAT_ICON_FOR_CLAY: Record<ClayIconName, FlatIconSpec> = {
  // entry/ — transaction-editor and quick-add affordances
  'entry/add-square': { icon: SquarePlus, tone: 'primary' },
  'entry/close-round': { icon: CircleX, tone: 'muted' },
  'entry/image-plus': { icon: ImagePlus, tone: 'primary' },
  'entry/keypad': { icon: Zap, tone: 'primary' },
  'entry/mic': { icon: Mic, tone: 'primary' },
  'entry/pencil-edit': { icon: Pencil, tone: 'primary' },
  'entry/press-button': { icon: MousePointerClick, tone: 'primary' },
  'entry/scan-receipt': { icon: ScanLine, tone: 'primary' },
  'entry/settings-sliders': { icon: SlidersHorizontal, tone: 'primary' },
  'entry/split-notes': { icon: SplitSquareHorizontal, tone: 'primary' },

  // insights/ — the insight-type art. The Insights screen passes its own glyph
  // per insight type (`INSIGHT_TYPE_FLAT_ICON`), since several types share one
  // illustration; these are the defaults for anywhere else.
  'insights/calendar-clock': { icon: CalendarClock, tone: 'primary' },
  'insights/growth-analysis': { icon: TrendingUp, tone: 'primary' },
  'insights/home-savings': { icon: PiggyBank, tone: 'primary' },
  'insights/market-analysis': { icon: LineChart, tone: 'primary' },
  'insights/money-bags': { icon: Wallet, tone: 'primary' },
  'insights/mood-faces': { icon: Smile, tone: 'primary' },
  'insights/pie-chart': { icon: PieChart, tone: 'primary' },
  'insights/piggy-bank-coins': { icon: PiggyBank, tone: 'primary' },
  'insights/profit-analysis': { icon: BarChart3, tone: 'primary' },
  'insights/property-listing': { icon: Home, tone: 'primary' },
  'insights/receipt-scan': { icon: Camera, tone: 'primary' },
  'insights/revenue-growth': { icon: TrendingUp, tone: 'primary' },
  'insights/time-money': { icon: Clock3, tone: 'primary' },
  'insights/wallet-cash-blue': { icon: Wallet, tone: 'primary' },
  'insights/wallet-cash': { icon: Wallet, tone: 'primary' },

  // money-time/
  'money-time/alarm-clock-coin': { icon: AlarmClock, tone: 'primary' },
  'money-time/balance-scale': { icon: Scale, tone: 'primary' },
  'money-time/calendar-clock': { icon: CalendarClock, tone: 'primary' },
  'money-time/card': { icon: CreditCard, tone: 'primary' },
  'money-time/chart-up': { icon: TrendingUp, tone: 'success' },
  'money-time/donut-chart': { icon: PieChart, tone: 'primary' },
  'money-time/invoice': { icon: FileText, tone: 'primary' },
  'money-time/receipt': { icon: ReceiptText, tone: 'primary' },
  'money-time/split-bill': { icon: SplitSquareHorizontal, tone: 'primary' },
  'money-time/transfer': { icon: ArrowLeftRight, tone: 'primary' },
  'money-time/wallet-in': { icon: ArrowDownLeft, tone: 'success' },
  'money-time/wallet-out': { icon: ArrowUpRight, tone: 'destructive' },

  // nav/ — the bottom bar draws its own flat SVGs (components/icons/NavIcons)
  // so the tint-and-fill active state comes back with them; these entries
  // cover the other places nav art is reused.
  'nav/add-active': { icon: Plus, tone: 'white', strokeWidth: 2.8 },
  // Not a tab glyph any more: Settings (Widgets) and the tutorial list draw it
  // as a tile, so it takes the tile colour rather than a resting tab's grey.
  'nav/grid': { icon: LayoutGrid, tone: 'primary' },
  'nav/home-active': { icon: Home, tone: 'primary', filled: true },
  'nav/home': { icon: Home, tone: 'muted' },
  'nav/insights-active': { icon: PieChart, tone: 'primary', filled: true },
  'nav/insights': { icon: PieChart, tone: 'muted' },
  'nav/settings-active': { icon: Settings, tone: 'primary', filled: true },
  'nav/settings': { icon: Settings, tone: 'muted' },
  'nav/wallet-active': { icon: Wallet, tone: 'primary', filled: true },
  'nav/wallet': { icon: Wallet, tone: 'muted' },

  // sentiment/ — SentimentIcons redraws its own flat faces, so these are the
  // fallback for anywhere else a sentiment glyph is asked for by name.
  'sentiment/happy': { icon: Smile, tone: 'success' },
  'sentiment/neutral': { icon: Meh, tone: 'muted' },
  'sentiment/regret': { icon: Frown, tone: 'destructive' },

  // settings/ — one per SettingsGridTile, restoring the exact pre-clay icons
  'settings/account-settings': { icon: SlidersHorizontal, tone: 'primary' },
  'settings/accounts': { icon: Landmark, tone: 'primary' },
  'settings/albums': { icon: Images, tone: 'primary' },
  'settings/groups': { icon: UsersRound, tone: 'primary' },
  'settings/app-lock': { icon: Fingerprint, tone: 'primary' },
  'settings/auto-log': { icon: Nfc, tone: 'primary' },
  'settings/budget': { icon: PiggyBank, tone: 'primary' },
  'settings/categories': { icon: FolderTree, tone: 'primary' },
  'settings/contact': { icon: MessageCircle, tone: 'primary' },
  'settings/cloud-sync': { icon: CloudSync, tone: 'primary' },
  'settings/data-management': { icon: DatabaseBackup, tone: 'primary' },
  'settings/display': { icon: Palette, tone: 'primary' },
  'settings/exchange-rates': { icon: Coins, tone: 'primary' },
  'settings/hourly-value': { icon: Clock3, tone: 'primary' },
  'settings/items': { icon: Package, tone: 'primary' },
  'settings/mcp': { icon: Mcp, tone: 'primary', strokeWidth: 1.8 },
  'settings/news': { icon: Newspaper, tone: 'primary' },
  'settings/instalments': { icon: CalendarRange, tone: 'primary' },
  'settings/notifications': { icon: Bell, tone: 'primary' },
  'settings/assistant': { icon: MessageCircleQuestionMark, tone: 'primary' },
  'settings/pro': { icon: Crown, tone: 'primary' },
  'settings/profile': { icon: UserRound, tone: 'primary' },
  'settings/quick-entry': { icon: Zap, tone: 'primary' },
  'settings/rate': { icon: Heart, tone: 'primary' },
  'settings/receipts': { icon: ReceiptText, tone: 'primary' },
  'settings/tax-relief': { icon: Percent, tone: 'primary' },
  'settings/recurring': { icon: Repeat2, tone: 'primary' },
  // Not RefreshCcw: that read as the same tile as Cloud Sync beside it.
  'settings/replay': { icon: CirclePlay, tone: 'primary' },
  'settings/settle-up': { icon: HandCoins, tone: 'primary' },
  'settings/share-earn': { icon: Gift, tone: 'primary' },
  'settings/statement-import': { icon: FileText, tone: 'primary' },

  // status/ — empty-state and warning art
  'status/auto-review': { icon: BellRing, tone: 'primary' },
  'status/cloud-upload': { icon: CloudUpload, tone: 'primary' },
  'status/goal-target': { icon: Target, tone: 'primary' },
  'status/ignored': { icon: BellOff, tone: 'muted' },
  'status/not-allowed': { icon: CircleX, tone: 'destructive' },
  'status/sorted': { icon: Inbox, tone: 'success' },
  'status/success': { icon: CircleCheck, tone: 'success' },

  // ui/ — generic interface chrome
  'ui/ask': { icon: MessageCircleQuestionMark, tone: 'primary' },
  'ui/calendar': { icon: Calendar, tone: 'primary' },
  'ui/checklist': { icon: ListChecks, tone: 'primary' },
  'ui/eye-off': { icon: EyeOff, tone: 'muted' },
  'ui/eye': { icon: Eye, tone: 'muted' },
  'ui/filter-sliders': { icon: SlidersHorizontal, tone: 'primary' },
  'ui/map': { icon: MapPinned, tone: 'primary' },
  'ui/phone': { icon: Smartphone, tone: 'primary' },
  'ui/search': { icon: Search, tone: 'primary' },
  'ui/settings': { icon: Settings, tone: 'muted' },
  'ui/share': { icon: Share2, tone: 'primary' },
  'ui/sparkle': { icon: Sparkles, tone: 'primary' },
};

/**
 * Flat line art reads noticeably smaller than the clay illustration it stands
 * in for, because clay art is padded inside its own square while a Lucide glyph
 * fills its box. Sites that had a documented pre-clay size pass `flatSize`;
 * everything else lands here.
 */
export const DEFAULT_FLAT_SIZE_RATIO = 0.72;

/**
 * Flat glyphs for Settings tiles (and their tutorials) that reuse clay art drawn
 * for something else: the "money in" wallet stands for Claim back, and an
 * Insights chart for the Web Dashboard. The shared map entry is right where the
 * art was made for, so these sites pass the override instead.
 */
export const FLAT_CLAIM_BACK: Partial<FlatIconSpec> = {
  icon: BanknoteArrowDown,
  tone: 'primary',
};
export const FLAT_WEB_DASHBOARD: Partial<FlatIconSpec> = { icon: MonitorSmartphone };
