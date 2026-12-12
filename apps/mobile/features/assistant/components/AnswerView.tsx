import {
  ChartColumn,
  Images,
  type LucideIcon,
  PiggyBank,
  Repeat,
  Square,
  SquareCheck,
  Users,
  Wallet,
} from 'lucide-react-native';
import { type ReactNode, useMemo } from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text as RNText,
  type TextStyle,
  View,
} from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { TransactionWithRelations } from '~/types';
import { withColorAlpha } from '~/utils/color';
import { FONT } from '~/utils/fonts';

import { inlineText, type MdBlock, type MdInline, parseMarkdown } from '../answer/markdown';
import {
  type ChartSpec,
  datasetNumbers,
  groundStat,
  type ParsedAnswer,
  resolveChart,
  type StatItem,
} from '../answer/parse';
import type { Dataset, OpenTarget } from '../engine/types';
import { ChartCard } from './ChartCard';
import { BarRows } from './charts/BarRows';
import { ColumnChart } from './charts/ColumnChart';
import { DataTable } from './charts/DataTable';
import { DonutChart } from './charts/DonutChart';
import { Heatmap } from './charts/Heatmap';
import { LineChart } from './charts/LineChart';
import { AccountsList, BudgetBars, RecurringList, TransactionRows } from './charts/ListCharts';
import { StatTiles } from './charts/StatTiles';
import { splitFigures } from './format';

export interface AnswerActions {
  onOpenTarget: (target: OpenTarget, chartType: string) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenRecurringRule: (ruleId: string) => void;
}

/** How answer text is drawn: the theme's colours and the figure styles. */
interface MdStyle {
  colors: ReturnType<typeof useThemeColors>;
  symbol: string;
  /** Amounts, percentages and `**bold**` in this line. */
  emphasis: TextStyle;
}

const CODE_FONT = Platform.select({ ios: 'Menlo', default: 'monospace' });

/**
 * A line's inline Markdown, with its figures standing out: `**bold**` the
 * model marked, and every amount and percentage, drawn in `emphasis` over the
 * line's words. Plain RN text inherits the line's size; the app's Text would
 * reset it to body.
 */
function Inline({ nodes, style }: { nodes: MdInline[]; style: MdStyle }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.kind) {
          case 'text':
            return splitFigures(node.text, style.symbol).map((piece, j) =>
              piece.figure ? (
                <RNText key={`${i}.${j}`} style={style.emphasis}>
                  {piece.text}
                </RNText>
              ) : (
                piece.text
              ),
            );
          case 'strong':
            return (
              <RNText key={i} style={style.emphasis}>
                {node.children.every((child) => child.kind === 'text') ? (
                  inlineText(node.children)
                ) : (
                  // A link or code inside the bold keeps working as one.
                  <Inline nodes={node.children} style={style} />
                )}
              </RNText>
            );
          case 'em':
            return (
              <RNText key={i} style={{ fontStyle: 'italic' }}>
                <Inline nodes={node.children} style={style} />
              </RNText>
            );
          case 'del':
            return (
              <RNText key={i} style={{ textDecorationLine: 'line-through' }}>
                <Inline nodes={node.children} style={style} />
              </RNText>
            );
          case 'code':
            return (
              <RNText
                key={i}
                style={{
                  fontFamily: CODE_FONT,
                  fontSize: 14,
                  color: style.colors.text,
                  backgroundColor: withColorAlpha(style.colors.text, 0.06),
                }}
              >
                {node.text}
              </RNText>
            );
          case 'link':
            return (
              <RNText
                key={i}
                accessibilityRole="link"
                onPress={() => void Linking.openURL(node.href).catch(() => undefined)}
                style={{ color: style.colors.primary, textDecorationLine: 'underline' }}
              >
                <Inline nodes={node.children} style={style} />
              </RNText>
            );
          default:
            return '\n';
        }
      })}
    </>
  );
}

/**
 * A table the model wrote, like a data table: numbers right-aligned, one line
 * per cell, scrolling sideways when wider than the screen. Laid out column by
 * column, so every cell of a column shares its width.
 */
function MdTable({ block, style }: { block: Extract<MdBlock, { kind: 'table' }>; style: MdStyle }) {
  const { colors } = style;
  const last = block.rows.length - 1;
  return (
    <View className="overflow-hidden rounded-3xl border border-border/45 bg-card py-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16 }}
      >
        <View className="flex-1 flex-row">
          {block.header.map((header, c) => {
            const align = columnAlign(block, c);
            // The gap sits inside the cells, so the row lines run unbroken.
            const pad = c < block.header.length - 1 ? 16 : 0;
            return (
              <View key={c} style={{ flexGrow: c === 0 ? 1.4 : 1 }}>
                <Text
                  variant="caption"
                  numberOfLines={1}
                  className="border-b border-border/40 pb-1.5"
                  style={{
                    color: colors.textMuted,
                    fontFamily: FONT.semibold,
                    textAlign: align,
                    paddingRight: pad,
                  }}
                >
                  {inlineText(header) || ' '}
                </Text>
                {block.rows.map((row, r) => (
                  <Text
                    key={r}
                    variant="caption"
                    numberOfLines={1}
                    className="py-1.5"
                    style={{
                      color: colors.text,
                      textAlign: align,
                      paddingRight: pad,
                      borderBottomWidth: r < last ? StyleSheet.hairlineWidth : 0,
                      borderColor: colors.border,
                    }}
                  >
                    {row[c]?.length ? <Inline nodes={row[c]} style={style} /> : ' '}
                  </Text>
                ))}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/** A column's stated alignment, else right when every cell is a figure. */
function columnAlign(
  block: Extract<MdBlock, { kind: 'table' }>,
  column: number,
): 'left' | 'center' | 'right' {
  const stated = block.align[column];
  if (stated) return stated;
  const cells = block.rows.map((row) => inlineText(row[column] ?? []).trim()).filter(Boolean);
  return cells.length && cells.every((cell) => FIGURE_CELL.test(cell)) ? 'right' : 'left';
}

/** A cell that is one figure: an amount, a percentage, hours or a count. */
const FIGURE_CELL = /^[+−-]?[^\d\s]{0,3}\s?[\d.,]+\s?(?:%|[kKM]|h|hrs?|hours?)?$/;

function MdBlocks({ blocks, style }: { blocks: MdBlock[]; style: MdStyle }) {
  return (
    <>
      {blocks.map((block, i) => (
        <MdBlockView key={i} block={block} style={style} />
      ))}
    </>
  );
}

function MdBlockView({ block, style }: { block: MdBlock; style: MdStyle }) {
  const { colors } = style;
  switch (block.kind) {
    case 'paragraph':
      return (
        <Text variant="body" style={{ color: colors.textSoft }}>
          <Inline nodes={block.inline} style={style} />
        </Text>
      );
    case 'heading':
      return (
        <Text
          variant={block.level <= 2 ? 'friendly' : 'body'}
          className="pt-1"
          style={{ color: colors.text, fontFamily: FONT.semibold, fontWeight: '600' }}
          accessibilityRole="header"
        >
          <Inline nodes={block.inline} style={style} />
        </Text>
      );
    case 'list':
      return (
        <View className="gap-1.5">
          {block.items.map((item, i) => (
            <View key={i} className="flex-row gap-2 pr-1">
              {item.checked !== null ? (
                <View className="pt-1">
                  {item.checked ? (
                    <SquareCheck size={17} color={colors.primary} />
                  ) : (
                    <Square size={17} color={colors.textMuted} />
                  )}
                </View>
              ) : (
                <Text
                  variant="body"
                  style={{
                    color: colors.primary,
                    minWidth: block.ordered ? 20 : undefined,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {block.ordered ? `${block.start + i}.` : '•'}
                </Text>
              )}
              <View className="min-w-0 flex-1 gap-1">
                <MdBlocks blocks={item.blocks} style={style} />
              </View>
            </View>
          ))}
        </View>
      );
    case 'table':
      return <MdTable block={block} style={style} />;
    case 'quote':
      return (
        <View
          className="gap-1.5 py-0.5 pl-3"
          style={{ borderLeftWidth: 3, borderLeftColor: withColorAlpha(colors.primary, 0.45) }}
        >
          <MdBlocks blocks={block.blocks} style={style} />
        </View>
      );
    case 'code':
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="rounded-2xl"
          style={{ backgroundColor: withColorAlpha(colors.text, 0.05) }}
          contentContainerStyle={{ padding: 12 }}
        >
          <RNText
            style={{ fontFamily: CODE_FONT, fontSize: 13, lineHeight: 19, color: colors.text }}
          >
            {block.text}
          </RNText>
        </ScrollView>
      );
    default:
      return (
        <View
          className="my-1"
          style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }}
        />
      );
  }
}

/**
 * An answer's prose, as Markdown. The first line of the answer is its
 * headline: larger, with its key figure in the theme colour.
 */
function Prose({ text, headline, symbol }: { text: string; headline: boolean; symbol: string }) {
  const colors = useThemeColors();
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const style: MdStyle = {
    colors,
    symbol,
    emphasis: {
      color: colors.text,
      fontFamily: FONT.semibold,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  };
  const first = blocks[0];
  const lead =
    headline && first && (first.kind === 'paragraph' || first.kind === 'heading')
      ? first.inline
      : null;
  return (
    // Drawn afresh on a theme change: Android drops a nested text's strike
    // and underline when only its colours change.
    <View key={colors.text} className="gap-1.5" {...REPLAY_PRIVATE}>
      {lead ? (
        <View className="pb-0.5">
          <Text
            variant="friendly"
            style={{ fontFamily: FONT.semibold, fontWeight: '600', color: colors.text }}
          >
            <Inline
              nodes={unboldWhole(lead)}
              style={{
                ...style,
                emphasis: {
                  color: colors.primary,
                  fontFamily: FONT.bold,
                  fontWeight: '700',
                  fontVariant: ['tabular-nums'],
                },
              }}
            />
          </Text>
        </View>
      ) : null}
      <MdBlocks blocks={lead ? blocks.slice(1) : blocks} style={style} />
    </View>
  );
}

/** A headline bolded whole: only its figure stands out, not every word. */
function unboldWhole(nodes: MdInline[]): MdInline[] {
  const [only, rest] = nodes;
  const tail = nodes.length === 2 && rest.kind === 'text' && /^[.!?]$/.test(rest.text.trim());
  if (only?.kind === 'strong' && (nodes.length === 1 || tail)) {
    return [...only.children, ...nodes.slice(1)];
  }
  return nodes;
}

/** Where a chart's data lives in the app: the footer's label and icon. */
function openLink(target: OpenTarget | undefined): { label: string; icon: LucideIcon } | undefined {
  if (!target) return undefined;
  switch (target.screen) {
    case 'insights':
      return { label: I18n.t('assistant.open_insights'), icon: ChartColumn };
    case 'budget':
      return { label: I18n.t('assistant.open_budget'), icon: PiggyBank };
    case 'recurring':
      return { label: I18n.t('assistant.open_recurring'), icon: Repeat };
    case 'accounts':
      return { label: I18n.t('assistant.open_accounts'), icon: Wallet };
    case 'albums':
      return { label: I18n.t('assistant.open_albums'), icon: Images };
    case 'album':
      return { label: I18n.t('assistant.open_group'), icon: Users };
    default:
      return undefined;
  }
}

function Chart({
  spec,
  datasets,
  symbol,
  actions,
}: {
  spec: ChartSpec;
  datasets: ReadonlyMap<string, Dataset>;
  symbol: string;
  actions: AnswerActions;
}) {
  if (spec.type === 'stats') {
    // Only figures found in this chat's tool results are drawn.
    const numbers = datasetNumbers(datasets.values());
    const items = (spec.items ?? [])
      .map((item) => groundStat(item, numbers))
      .filter((item): item is StatItem => !!item);
    return items.length ? <StatTiles items={items} symbol={symbol} /> : null;
  }
  const dataset = spec.ref ? datasets.get(spec.ref) : undefined;
  if (!dataset || dataset.rows.length === 0) return null;
  const type = resolveChart(spec, dataset);
  const open = dataset.open;
  const link = openLink(open);
  const card = (body: ReactNode, flush = false) => (
    <ChartCard
      title={spec.title}
      openLabel={link?.label}
      openIcon={link?.icon}
      onOpen={open ? () => actions.onOpenTarget(open, type) : undefined}
      flush={flush}
    >
      {body}
    </ChartCard>
  );
  switch (type) {
    case 'bar':
      return card(<BarRows dataset={dataset} limit={spec.limit} symbol={symbol} />);
    case 'donut':
      return card(<DonutChart dataset={dataset} limit={spec.limit} symbol={symbol} />);
    case 'line':
      return card(<LineChart dataset={dataset} average={spec.average} symbol={symbol} />);
    case 'columns':
    case 'stacked':
      return card(
        <ColumnChart
          dataset={dataset}
          average={spec.average}
          symbol={symbol}
          stacked={type === 'stacked'}
        />,
      );
    case 'heatmap':
      return card(<Heatmap dataset={dataset} symbol={symbol} />);
    case 'transactions':
      return card(
        <TransactionRows
          dataset={dataset}
          limit={spec.limit}
          onOpenTransaction={actions.onOpenTransaction}
        />,
        true,
      );
    case 'budget':
      return card(<BudgetBars dataset={dataset} symbol={symbol} limit={spec.limit} />);
    case 'accounts':
      return card(<AccountsList dataset={dataset} symbol={symbol} limit={spec.limit} />);
    case 'recurring':
      return card(
        <RecurringList
          dataset={dataset}
          symbol={symbol}
          limit={spec.limit}
          onOpenRule={actions.onOpenRecurringRule}
        />,
      );
    default:
      return card(
        <DataTable dataset={dataset} columns={spec.columns} limit={spec.limit} symbol={symbol} />,
      );
  }
}

/** An answer: its headline, the charts drawn from this phone's data, and the notes after. */
export function AnswerView({
  answer,
  datasets,
  symbol,
  actions,
}: {
  answer: ParsedAnswer;
  datasets: ReadonlyMap<string, Dataset>;
  symbol: string;
  actions: AnswerActions;
}) {
  let firstText = true;
  return (
    <View className="gap-3">
      {answer.parts.map((part, index) => {
        if (part.kind === 'text') {
          const headline = firstText;
          firstText = false;
          return <Prose key={index} text={part.text} headline={headline} symbol={symbol} />;
        }
        if (part.kind === 'chart') {
          return (
            <Chart
              key={index}
              spec={part.spec}
              datasets={datasets}
              symbol={symbol}
              actions={actions}
            />
          );
        }
        return null;
      })}
    </View>
  );
}
