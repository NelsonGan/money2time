import type { ReactNode } from 'react';
import { Text as RNText, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { TransactionWithRelations } from '~/types';
import { FONT } from '~/utils/fonts';

import { type ChartSpec, type ParsedAnswer, resolveChart } from '../answer/parse';
import type { Dataset, OpenTarget } from '../engine/types';
import { ChartCard } from './ChartCard';
import { BarRows } from './charts/BarRows';
import { DataTable } from './charts/DataTable';
import { DonutChart } from './charts/DonutChart';
import { Heatmap } from './charts/Heatmap';
import { AccountsList, BudgetBars, RecurringList, TransactionRows } from './charts/ListCharts';
import { StatTiles } from './charts/StatTiles';
import { TimeChart } from './charts/TimeChart';

export interface AnswerActions {
  onOpenTarget: (target: OpenTarget, chartType: string) => void;
  onOpenTransaction: (transaction: TransactionWithRelations) => void;
  onOpenRecurringRule: (ruleId: string) => void;
}

/** `**bold**` inside a line, as nested text. */
function Rich({ text, bold }: { text: string; bold: string }) {
  const pieces = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {pieces.map((piece, i) =>
        piece.startsWith('**') && piece.endsWith('**') ? (
          // Plain RN text inherits the line's size; the app's Text would reset it to body.
          <RNText key={i} style={{ fontFamily: bold, fontWeight: '700' }}>
            {piece.slice(2, -2)}
          </RNText>
        ) : (
          piece.replace(/\*\*/g, '')
        ),
      )}
    </>
  );
}

function Prose({
  text,
  headline,
  avatar,
}: {
  text: string;
  headline: boolean;
  /** Beside the headline: who is answering. */
  avatar?: ReactNode;
}) {
  const colors = useThemeColors();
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
                <Rich text={bullet[1]} bold={FONT.bold} />
              </Text>
            </View>
          );
        }
        // A heading's marks, and a headline bolded whole (it is already large).
        let heading = line.replace(/^#+\s*/, '');
        if (headline && index === 0 && /^\*\*[^*]+\*\*[.!?]?$/.test(heading))
          heading = heading.replace(/\*\*/g, '');
        if (headline && index === 0) {
          return (
            <View key={index} className="flex-row items-start gap-2.5 pb-0.5">
              {avatar ? <View className="pt-0.5">{avatar}</View> : null}
              <Text
                variant="subheading"
                className="min-w-0 flex-1"
                style={{ fontFamily: FONT.semibold, fontWeight: '600' }}
              >
                <Rich text={heading} bold={FONT.extrabold} />
              </Text>
            </View>
          );
        }
        return (
          <Text key={index} variant="body" style={{ color: colors.textSoft }}>
            <Rich text={heading} bold={FONT.bold} />
          </Text>
        );
      })}
    </View>
  );
}

function openLabel(target: OpenTarget | undefined): string | undefined {
  if (!target) return undefined;
  switch (target.screen) {
    case 'insights':
      return I18n.t('assistant.open_insights');
    case 'budget':
      return I18n.t('assistant.open_budget');
    case 'recurring':
      return I18n.t('assistant.open_recurring');
    case 'accounts':
      return I18n.t('assistant.open_accounts');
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
    return spec.items?.length ? <StatTiles items={spec.items} symbol={symbol} /> : null;
  }
  const dataset = spec.ref ? datasets.get(spec.ref) : undefined;
  if (!dataset || dataset.rows.length === 0) return null;
  const type = resolveChart(spec, dataset);
  const open = dataset.open;
  const card = (body: ReactNode, flush = false) => (
    <ChartCard
      title={spec.title}
      openLabel={openLabel(open)}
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
    case 'columns':
      return card(
        <TimeChart dataset={dataset} mode={type} average={spec.average} symbol={symbol} />,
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
  avatar,
}: {
  answer: ParsedAnswer;
  datasets: ReadonlyMap<string, Dataset>;
  symbol: string;
  actions: AnswerActions;
  avatar?: ReactNode;
}) {
  let firstText = true;
  return (
    <View className="gap-3">
      {answer.parts.map((part, index) => {
        if (part.kind === 'text') {
          const headline = firstText;
          firstText = false;
          return (
            <Prose
              key={index}
              text={part.text}
              headline={headline}
              avatar={headline ? avatar : undefined}
            />
          );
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
