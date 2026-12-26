import { Wallet } from 'lucide-react-native';
import React from 'react';

import { SettingsRowGroup, SettingsSelectRow } from '~/components/ui';
import { I18n } from '~/lib/i18n';

import type { PayFromOption } from '../lib/setupDrafts';

export interface PayFromProps {
  options: PayFromOption[];
  value: string | null;
  onChange: (value: string) => void;
}

/** The account subscriptions and instalments are paid from. One account is no choice. */
export function PayFromRow({ options, value, onChange }: PayFromProps) {
  if (options.length < 2) return null;
  return (
    <SettingsRowGroup>
      <SettingsSelectRow
        icon={Wallet}
        label={I18n.t('accounts.pay_from')}
        value={value}
        options={options}
        optionsLayout="list"
        onChange={onChange}
      />
    </SettingsRowGroup>
  );
}
