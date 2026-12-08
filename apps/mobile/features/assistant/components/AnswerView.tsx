import { ChartColumn, type LucideIcon, PiggyBank, Repeat, Wallet } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Text as RNText, type TextStyle, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { TransactionWithRelations } from '~/types';
import { FONT } from '~/utils/fonts';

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

/**
 * A line of an answer, with its figures standing out: `**bold**` the model marked,
 * and every amount and percentage, drawn in `emphasis` over the line's words.
 */
function Rich({ text, symbol, emphasis }: { text: string; symbol: string; emphasis: TextStyle }) {
  const pieces = text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .flatMap((piece) =>
      piece.startsWith('**') && piece.endsWith('**') && piece.length > 4
        ? [{ text: piece.slice(2, -2), figure: true }]
        : splitFigures(piece.replace(/\*\*/g, ''), symbol),
    );
  return (
    <>
      {pieces.map((piece, i) =>
        piece.figure ? (
          // Plain RN text inherits the line's size; the app's Text would reset it to body.
          <RNText key={i} style={emphasis}>
            {piece.text}
          </RNText>
        ) : (
          piece.text
        ),
      )}
    </>
  );
}

function Prose({ text, headline, symbol }: { text: string; headline: boolean; symbol: string }) {
  const colors = useThemeColors();
  const noteFigure: TextStyle = {
    color: colors.text,
    fontFamily: FONT.semibold,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  };
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  return (
    <View className="gap-1.5" {...REPLAY_PRIVATE}>
      {lines.map((line, index) => {
        const bullet = line.match(/^[-*•]\s+(.*)$/);
        if (bullet) {
          return (
            <View key={index} className="flex-row gap-2 pr-1">
              <Text variant="body" style={{ color: colors.primary }}>
                •
              </Text>
              <Text variant="body" className="min-w-0 flex-1" style={{ color: colors.textSoft }}>
                <Rich text={bullet[1]} symbol={symbol} emphasis={noteFigure} />
              </Text>
            </View>
          );
        }
        // A heading's marks, and a headline bolded whole (only its figure stands out).
        let heading = line.replace(/^#+\s*/, '');
        if (headline && index === 0 && /^\*\*[^*]+\*\*[.!?]?$/.test(heading))
          heading = heading.replace(/\*\*/g, '');
        if (headline && index === 0) {
          return (
            <View key={index} className="pb-0.5">
              <Text
                variant="friendly"
                style={{ fontFamily: FONT.semibold, fontWeight: '600', color: colors.text }}
              >
                <Rich
                  text={heading}
                  symbol={symbol}
                  emphasis={{
                    color: colors.primary,
                    fontFamily: FONT.bold,
                    fontWeight: '700',
                    fontVariant: ['tabular-nums'],
                  }}
                />
              </Text>
            </View>
          );
        }
        return (
          <Text key={index} variant="body" style={{ color: colors.textSoft }}>
            <Rich text={heading} symbol={symbol} emphasis={noteFigure} />
          </Text>
        );
      })}
    </View>
  );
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
