import {
  ArrowDown,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronRight,
  FileArchive,
  FileImage,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  Receipt,
  Share,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { AccountLogo, CategoryEmoji, Text } from '~/components/ui';
import { ClayIcon } from '~/components/ui/ClayIcon';
import { useApp } from '~/context/AppContext';
import { AlbumTile } from '~/features/albums/components/AutoAddAlbumPicker';
import { AI_LINKS } from '~/features/settings/lib/assistantLinks';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import {
  monthNamesFor,
  receiptExportFileName,
  safeFileNamePart,
} from '~/services/receiptExportService';
import { withColorAlpha } from '~/utils/color';

import { homeMoney } from './GroupsTimesReceiptsShowcases';

interface ShowcaseProps {
  width: number;
}

// The showcases draw the real screens in miniature, with the app's own copy.

function hairlineTop(color: string) {
  return { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: withColorAlpha(color, 0.3) };
}

/**
 * A chat with an assistant connected over MCP: the three it works with, a
 * question about spending, the answer read from Money2Time, and a change it
 * proposes waiting for the user's approval.
 */
export function McpAssistantsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const lunch = I18n.t('news.showcase.time_lunch');

  return (
    <View className="gap-2" style={{ width }}>
      {/* The assistants it connects to, with their own marks. */}
      <View className="flex-row justify-center gap-1.5">
        {AI_LINKS.map((link) => (
          <View
            key={link.label}
            className="flex-row items-center gap-1 rounded-full bg-card px-2.5 py-1"
            style={styles.lifted}
          >
            <SvgXml xml={link.svg} width={13} height={13} color={link.color ?? colors.text} />
            <Text className="text-[12px] font-semibold leading-[16px] text-foreground">
              {link.label}
            </Text>
          </View>
        ))}
      </View>

      <View
        className="gap-2 overflow-hidden rounded-[20px] border border-border/30 bg-card p-3"
        style={styles.lifted}
      >
        {/* The user's question, on the right like any chat. */}
        <View
          className="self-end rounded-2xl rounded-br-md bg-primary px-3 py-2"
          style={{ maxWidth: width * 0.8 }}
        >
          <Text variant="caption" style={{ color: '#fff' }} numberOfLines={3}>
            {I18n.t('news.showcase.mcp_question')}
          </Text>
        </View>

        {/* The tool call, then the answer it read from the app. */}
        <View className="flex-row items-center gap-1.5 self-start rounded-full bg-secondary/70 px-2 py-0.5">
          <ClayIcon name="settings/mcp" size={14} flatSize={12} />
          <Text className="text-[11px] font-semibold leading-[15px] text-muted-foreground">
            Money2Time
          </Text>
        </View>
        <Text variant="caption" className="text-foreground" numberOfLines={3}>
          {I18n.t('news.showcase.mcp_answer', { amount: homeMoney(842.3, settings), count: 37 })}
        </Text>

        {/* A change it wants to make, held until the user approves it. */}
        <View
          className="flex-row items-center gap-2 rounded-2xl px-2.5 py-2"
          style={{ backgroundColor: withColorAlpha(colors.primary, 0.08) }}
        >
          <View className="h-7 w-7 items-center justify-center rounded-full bg-card">
            <CategoryEmoji icon="🍜" size={15} />
          </View>
          <Text
            variant="caption"
            className="min-w-0 flex-1 font-semibold text-foreground"
            numberOfLines={3}
          >
            {I18n.t('news.showcase.mcp_proposal', {
              title: lunch,
              amount: homeMoney(18.9, settings),
            })}
          </Text>
          <View className="flex-row items-center gap-1 rounded-full bg-primary px-2.5 py-1">
            <Check size={12} color="#fff" strokeWidth={3} />
            <Text className="text-[12px] font-bold leading-[16px]" style={{ color: '#fff' }}>
              {I18n.t('news.showcase.mcp_approve')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/** The two bank alerts and the single transfer Auto-review records for them. */
export function NotificationTransfersShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const amount = homeMoney(50, settings);

  return (
    <View className="items-center gap-1.5" style={{ width }}>
      {[
        { bank: 'Maybank', logo: 'malaysia/maybank', outgoing: true },
        { bank: 'CIMB', logo: 'malaysia/cimb', outgoing: false },
      ].map(({ bank, logo, outgoing }) => (
        <View
          key={bank}
          className="w-full flex-row items-center gap-2.5 rounded-2xl bg-card px-3 py-2"
          style={styles.lifted}
        >
          <AccountLogo logoId={logo} type="debit" size={28} />
          <Text variant="bodyStrong" className="min-w-0 flex-1" numberOfLines={1}>
            {bank}
          </Text>
          <Text variant="bodyStrong" tone={outgoing ? 'error' : 'success'}>
            {`${outgoing ? '−' : '+'}${amount}`}
          </Text>
        </View>
      ))}
      <ArrowDown size={18} color={colors.success} />
      <View
        className="w-full flex-row items-center gap-2.5 rounded-[20px] border border-success/30 bg-card p-3"
        style={styles.lifted}
      >
        <View className="h-9 w-9 items-center justify-center rounded-full bg-success/10">
          <ArrowLeftRight size={19} color={colors.success} />
        </View>
        <View className="min-w-0 flex-1">
          <Text variant="bodyStrong">{I18n.t('payment_alerts.ai_transfer')}</Text>
          <Text variant="caption" tone="muted">
            Maybank → CIMB
          </Text>
        </View>
        <Text variant="bodyStrong">{amount}</Text>
      </View>
    </View>
  );
}

/**
 * Last month and this month, as the export's folders name them. The sample
 * receipts are dated last month, so none is ever later than the ZIP's date.
 */
function sampleMonths(now: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const last = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  return {
    year: String(year),
    month: pad(month),
    lastYear: String(last.year),
    lastMonth: pad(last.month),
    day: (value: number) => `${last.year}-${pad(last.month)}-${pad(value)}`,
  };
}

/**
 * The ZIP the Receipts page's Export builds, opened: a folder for each year,
 * one for each month inside it, and every receipt named after its day and
 * note, the way the export names them.
 */
export function ReceiptsExportShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const now = new Date();
  const months = sampleMonths(now);
  const monthNames = monthNamesFor(I18n.locale ?? 'en');
  const folder = (month: string) =>
    safeFileNamePart(`${month} ${monthNames[Number(month) - 1] ?? ''}`, month);
  const fileName = (day: number, title: string, extension: string) =>
    `${months.day(day)} ${safeFileNamePart(title, title)}.${extension}`;
  const files = [
    { key: 'lunch', name: fileName(3, I18n.t('news.showcase.time_lunch'), 'jpg'), pdf: false },
    { key: 'clinic', name: fileName(5, I18n.t('news.showcase.clinic_visit'), 'pdf'), pdf: true },
    {
      key: 'groceries',
      name: fileName(8, I18n.t('news.showcase.time_groceries'), 'jpg'),
      pdf: false,
    },
  ];

  return (
    <View
      className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
      style={[styles.lifted, { width }]}
    >
      {/* The file itself, as the share sheet shows it. */}
      <View className="flex-row items-center gap-2.5 px-3 pt-3 pb-2.5">
        <View
          className="h-9 w-9 items-center justify-center rounded-xl"
          style={{ backgroundColor: withColorAlpha(colors.sky, 0.16) }}
        >
          <FileArchive size={19} color={colors.sky} />
        </View>
        <View className="min-w-0 flex-1">
          {/* Cut in the middle, so the date and .zip stay in view. */}
          <Text
            variant="caption"
            className="font-bold text-foreground"
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            {receiptExportFileName(now)}
          </Text>
          <Text className="text-[11px] leading-[15px] text-muted-foreground" numberOfLines={1}>
            {I18n.t('receipts.count_label', { count: 12 })}
          </Text>
        </View>
        <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary/70">
          <Share size={14} color={colors.textMuted} />
        </View>
      </View>

      <View style={[styles.tree, hairlineTop(colors.border)]}>
        <TreeRow depth={0} open label={months.lastYear} />
        <TreeRow depth={1} open label={folder(months.lastMonth)} />
        {files.map((file) => (
          <View key={file.key} style={[styles.treeRow, { paddingLeft: 2 * INDENT }]}>
            {file.pdf ? (
              <FileText size={14} color={colors.error} />
            ) : (
              <FileImage size={14} color={colors.success} />
            )}
            <Text
              className="min-w-0 flex-1 text-[12px] leading-[16px] text-foreground"
              numberOfLines={1}
            >
              {file.name}
            </Text>
          </View>
        ))}
        {/* In January, this month starts a new year's folder, as in the export. */}
        {months.lastYear !== months.year ? <TreeRow depth={0} open label={months.year} /> : null}
        <TreeRow depth={1} label={folder(months.month)} />
      </View>
    </View>
  );
}

const INDENT = 14;

function TreeRow({ depth, open = false, label }: { depth: number; open?: boolean; label: string }) {
  const colors = useThemeColors();
  const Chevron = open ? ChevronDown : ChevronRight;
  const FolderIcon = open ? FolderOpen : Folder;
  return (
    <View style={[styles.treeRow, { paddingLeft: depth * INDENT }]}>
      <Chevron size={12} color={colors.textMuted} />
      <FolderIcon size={14} color={colors.sky} />
      <Text
        className="min-w-0 flex-1 text-[12px] font-semibold leading-[16px] text-foreground"
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * Three selected transactions, and over them the Update sheet's new Albums
 * field set to a trip: the one step that moves them all.
 */
export function BulkAlbumShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const tripName = I18n.t('news.showcase.album_trip');
  const rows = [
    { key: 'hotel', icon: '🏨', title: I18n.t('news.showcase.group_hotel'), amount: 420 },
    { key: 'train', icon: '🚄', title: I18n.t('news.showcase.bulk_train'), amount: 210 },
    { key: 'ramen', icon: '🍜', title: I18n.t('news.showcase.group_ramen'), amount: 32 },
  ];

  return (
    <View style={{ width, paddingBottom: 84 }}>
      <View
        className="overflow-hidden rounded-[20px] border border-border/30 bg-card pt-2.5"
        style={styles.lifted}
      >
        <Text variant="caption" className="px-3 pb-1 font-bold text-foreground" numberOfLines={1}>
          {I18n.t('transactions.selection.selected_count', { count: rows.length })}
        </Text>
        {rows.map((row, index) => (
          <View
            key={row.key}
            style={[
              styles.row,
              index > 0 ? hairlineTop(colors.border) : null,
              { backgroundColor: withColorAlpha(colors.primary, 0.06) },
            ]}
          >
            <View className="h-5 w-5 items-center justify-center rounded-full bg-primary">
              <Check size={12} color="#fff" strokeWidth={3} />
            </View>
            <View className="h-8 w-8 items-center justify-center rounded-full bg-secondary/60">
              <CategoryEmoji icon={row.icon} size={17} />
            </View>
            <Text
              variant="caption"
              className="min-w-0 flex-1 font-semibold text-foreground"
              numberOfLines={1}
            >
              {row.title}
            </Text>
            <Text variant="caption" className="font-bold text-foreground" numberOfLines={1}>
              {homeMoney(row.amount, settings)}
            </Text>
          </View>
        ))}
      </View>

      {/* The Update sheet's Albums field, picked, floating over the list. */}
      <View
        className="absolute bottom-0 right-2 gap-1.5 rounded-2xl bg-card p-2.5"
        style={[styles.lifted, { width: width * 0.78 }]}
      >
        <View className="flex-row items-center gap-2">
          <Text
            variant="caption"
            className="min-w-0 flex-1 font-bold text-foreground"
            numberOfLines={2}
          >
            {I18n.t('transactions.selection.update_title', { count: rows.length })}
          </Text>
          <View className="rounded-full bg-primary px-2.5 py-1">
            <Text className="text-[12px] font-bold leading-[16px]" style={{ color: '#fff' }}>
              {I18n.t('common.save')}
            </Text>
          </View>
        </View>
        <Text className="text-[11px] leading-[15px] text-muted-foreground" numberOfLines={1}>
          {I18n.t('albums.title')}
        </Text>
        <View
          className="flex-row items-center gap-2 rounded-xl px-2.5 py-2"
          style={{
            backgroundColor: withColorAlpha(colors.lavender, 0.14),
            borderWidth: 1,
            borderColor: withColorAlpha(colors.lavender, 0.5),
          }}
        >
          <AlbumTile album={{ name: tripName, icon: 'plane', coverPhotoUri: null }} size={20} />
          <Text
            variant="caption"
            className="min-w-0 flex-1 font-semibold text-foreground"
            numberOfLines={1}
          >
            {tripName}
          </Text>
          <ChevronRight size={13} color={colors.textMuted} />
        </View>
      </View>
    </View>
  );
}

/**
 * An entry with three receipts: its receipt chip counts them, and the tray
 * shows two photos and a PDF's first page, with the Add tile after them.
 */
export function MultiReceiptsShowcase({ width }: ShowcaseProps) {
  const colors = useThemeColors();
  const { settings } = useApp();
  const tile = Math.floor((width - 24 - 3 * 8) / 4);

  return (
    <View
      className="overflow-hidden rounded-[20px] border border-border/30 bg-card"
      style={[styles.lifted, { width }]}
    >
      <View style={[styles.row, { paddingTop: 12 }]}>
        <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary/60">
          <CategoryEmoji icon="🩺" size={19} />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="body" className="font-semibold text-foreground" numberOfLines={1}>
            {I18n.t('news.showcase.clinic_visit')}
          </Text>
          <View
            className="self-start rounded-md px-1.5"
            style={{ backgroundColor: withColorAlpha(colors.success, 0.12) }}
          >
            <Text
              className="text-[11px] font-semibold leading-[16px]"
              style={{ color: colors.success }}
              numberOfLines={1}
            >
              {I18n.t('tax_relief.title')}
            </Text>
          </View>
        </View>
        <View className="items-end gap-1">
          <Text variant="body" className="font-bold text-foreground" numberOfLines={1}>
            {homeMoney(180, settings)}
          </Text>
          {/* The editor's receipt chip, with its count. */}
          <View className="flex-row items-center gap-1 rounded-full bg-secondary/70 px-2 py-0.5">
            <Receipt size={11} color={colors.textMuted} />
            <Text className="text-[11px] font-bold leading-[15px] text-foreground">3</Text>
          </View>
        </View>
      </View>

      <View className="flex-row gap-2 px-3 pt-1 pb-3">
        <PaperThumb size={tile} lines={[0.7, 0.5, 0.6, 0.4]} />
        <PdfThumb size={tile} />
        <PaperThumb size={tile} lines={[0.55, 0.75, 0.45]} tilt />
        <View
          className="items-center justify-center gap-0.5 rounded-xl border border-dashed border-border/70 bg-card"
          style={{ width: tile, height: tile }}
        >
          <Plus size={16} color={colors.primary} />
          <Text
            variant="label"
            tone="primary"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            className="px-1"
          >
            {I18n.t('transactions.editor.receipt.add')}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** A photo of a till slip: warm paper with a few printed lines. */
function PaperThumb({
  size,
  lines,
  tilt = false,
}: {
  size: number;
  lines: number[];
  tilt?: boolean;
}) {
  return (
    <View
      className="overflow-hidden rounded-xl border border-border/40"
      style={{ width: size, height: size, backgroundColor: '#5C5A55' }}
    >
      <View
        style={[
          styles.slip,
          { transform: [{ rotate: tilt ? '-5deg' : '3deg' }], marginHorizontal: size * 0.16 },
        ]}
      >
        {lines.map((line, index) => (
          <View key={index} style={[styles.ink, { width: `${line * 100}%` }]} />
        ))}
      </View>
    </View>
  );
}

/** A PDF's first page, its top showing, marked PDF as the real tray marks it. */
function PdfThumb({ size }: { size: number }) {
  return (
    <View
      className="overflow-hidden rounded-xl border border-border/40 bg-white"
      style={{ width: size, height: size, padding: size * 0.12, gap: 4 }}
    >
      <View style={[styles.ink, { width: '45%', height: 5, backgroundColor: '#3E7CB1' }]} />
      <View style={[styles.ink, { width: '80%' }]} />
      <View style={[styles.ink, { width: '65%' }]} />
      <View style={[styles.ink, { width: '72%' }]} />
      <View className="absolute bottom-1 left-1 rounded-md bg-black/55 px-1 py-px">
        <Text variant="label" className="text-[9px] font-bold text-white">
          PDF
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lifted: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tree: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  treeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  slip: {
    flex: 1,
    marginTop: 6,
    marginBottom: -6,
    backgroundColor: '#F7F5F0',
    paddingHorizontal: 5,
    paddingTop: 7,
    gap: 4,
  },
  ink: {
    height: 3,
    borderRadius: 2,
    backgroundColor: '#B9B4A8',
  },
});
