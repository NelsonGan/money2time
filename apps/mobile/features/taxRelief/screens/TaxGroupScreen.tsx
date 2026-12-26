import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabletContentContainer } from '~/components/layout/TabletContentContainer';
import { CategoryEmoji, SettingsHeader, Text } from '~/components/ui';
import { I18n } from '~/lib/i18n';
import type { RootStackParamList } from '~/navigation/rootStack';

import { TaxLineRow } from '../components/TaxLineRow';
import { TaxRuleGuideCard } from '../components/TaxRuleGuideCard';
import { TaxProgressBar } from '../components/TaxUi';
import { useTaxProfileView } from '../hooks/useTaxProfileView';
import { groupGuide, groupInfo, groupTitle, lineTitle } from '../lib/copy';
import { formatTaxMoney } from '../lib/format';

interface TaxGroupScreenProps {
  profileId: string;
  groupKey: string;
  onClose: () => void;
}

/**
 * Reliefs that share one limit (the medical reliefs' RM10,000): the shared
 * limit up top, then each relief with its own limit inside it.
 */
export function TaxGroupScreen({ profileId, groupKey, onClose }: TaxGroupScreenProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const view = useTaxProfileView(profileId);
  const group = view?.estimate.groups.find((candidate) => candidate.key === groupKey);
  const members = view?.estimate.lines.filter((result) => result.line.group === groupKey) ?? [];

  if (!view || !group) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <SettingsHeader className="px-5 pt-5 pb-3" title={groupTitle(groupKey)} onBack={onClose} />
      </View>
    );
  }

  const money = (amount: number) => formatTaxMoney(amount, view.rules.currency);
  const used = members.reduce((total, member) => total + member.allowed, 0);
  const left = group.cap == null ? null : Math.max(0, group.cap - used);
  const guide = groupGuide(groupKey);
  const info = group.cap == null ? undefined : groupInfo(groupKey, money(group.cap));

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <TabletContentContainer style={{ flex: 1 }}>
        <SettingsHeader
          className="px-5 pt-5 pb-3"
          title={groupTitle(groupKey)}
          infoTooltip={info}
          onBack={onClose}
        />
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 24,
          }}
        >
          <View className="flex-row items-center gap-4 rounded-3xl border border-primary/15 bg-primary/10 p-4">
            <View className="h-16 w-16 items-center justify-center rounded-3xl bg-card">
              <CategoryEmoji icon={group.icon} size={44} />
            </View>
            <View className="flex-1 gap-1.5">
              <Text variant="title" numberOfLines={1} adjustsFontSizeToFit>
                {group.cap == null
                  ? money(used)
                  : I18n.t('tax_relief.line.of_cap', {
                      used: money(used),
                      cap: money(group.cap),
                    })}
              </Text>
              {group.cap != null && left != null ? (
                <>
                  <TaxProgressBar ratio={group.cap > 0 ? used / group.cap : 0} height={8} />
                  <Text variant="caption" tone="muted">
                    {left > 0
                      ? I18n.t('tax_relief.line.left', { amount: money(left) })
                      : I18n.t('tax_relief.line.limit_reached')}
                  </Text>
                </>
              ) : null}
            </View>
          </View>

          <View className="mt-5 overflow-hidden rounded-3xl border border-border/30 bg-card">
            {members.map((member, index) => {
              const claims = view.claimsByLine.get(member.line.key) ?? [];
              const cap = member.cap ?? group.cap;
              return (
                <TaxLineRow
                  key={member.line.key}
                  icon={member.line.icon}
                  title={lineTitle(member.line)}
                  usedLabel={
                    cap == null
                      ? money(member.allowed)
                      : I18n.t('tax_relief.used_of_cap', {
                          used: money(member.allowed),
                          cap: money(cap),
                        })
                  }
                  ratio={cap == null ? null : cap > 0 ? member.allowed / cap : 0}
                  full={member.remaining === 0}
                  assumed={member.assumed}
                  items={claims.length}
                  missingReceipt={claims.some((claim) => claim.missingReceipt)}
                  first={index === 0}
                  onPress={() =>
                    navigation.navigate('TaxLine', {
                      profileId,
                      lineKey: member.line.key,
                    })
                  }
                />
              );
            })}
          </View>

          <TaxRuleGuideCard
            allowed={guide.allowed}
            notAllowed={guide.notAllowed}
            footer={info}
            className="mt-5"
          />
        </ScrollView>
      </TabletContentContainer>
    </View>
  );
}
