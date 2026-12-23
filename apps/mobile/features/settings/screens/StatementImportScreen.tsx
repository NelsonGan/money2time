import * as Clipboard from 'expo-clipboard';
import {
  ArrowRight,
  Check,
  ChevronRight,
  CirclePlay,
  ClipboardPaste,
  Copy,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native';
import { SvgXml } from 'react-native-svg';

import { Mascot } from '~/components/feedback/Mascot';
import {
  Button,
  Card,
  CardContent,
  CurrencyPickerSheet,
  InfoTooltipButton,
  SelectField,
  SETTINGS_FORM_BOTTOM_PADDING,
  SETTINGS_HORIZONTAL_PADDING,
  SettingsHeader,
  SettingsPageLayout,
  Text,
  useSettingsBottomNavInset,
} from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { AI_LINKS, openAssistant } from '~/features/settings/lib/assistantLinks';
import {
  detectStatementCurrency,
  type ParsedStatement,
  type ParsedTransaction,
  parseImportJson,
} from '~/features/settings/lib/statementImport';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import type { CreateTransactionInput } from '~/lib/repositories/transactionsRepository';
import { AnalyticsEvents, trackEvent } from '~/services/analytics';
import { triggerHaptic } from '~/services/haptics';
import type { Account, Category, TransactionType } from '~/types';
import { isAccountArchived } from '~/utils/accountArchive';
import { isEverydayAccount } from '~/utils/accountBalances';
import { formatAmount } from '~/utils/formatters';

interface StatementImportScreenProps {
  onBack: () => void;
  onOpenList: (params: {
    section: 'expense' | 'income';
    transactions: ParsedTransaction[];
    indices: number[];
    excludedIndices: number[];
    currency: string;
    onToggle: (index: number) => void;
  }) => void;
}

function formatCategoryTree(categories: Category[], type: 'expense' | 'income'): string {
  const parents = categories.filter((c) => c.type === type && !c.parentId);
  const childrenByParent = new Map<string, Category[]>();
  for (const c of categories) {
    if (c.type === type && c.parentId) {
      const list = childrenByParent.get(c.parentId) ?? [];
      list.push(c);
      childrenByParent.set(c.parentId, list);
    }
  }
  const lines: string[] = [];
  for (const parent of parents) {
    const children = childrenByParent.get(parent.id);
    if (children && children.length > 0) {
      lines.push(`- ${parent.name}: ${children.map((c) => c.name).join(', ')}`);
    } else {
      lines.push(`- ${parent.name}`);
    }
  }
  return lines.join('\n');
}

function buildPrompt(accounts: Account[], categories: Category[]): string {
  const accountNames = accounts.map((a) => a.name).join(', ');
  const expenseTree = formatCategoryTree(categories, 'expense');
  const incomeTree = formatCategoryTree(categories, 'income');

  return I18n.t('statement_import.prompt_template', {
    accounts: accountNames,
    expenses: expenseTree,
    incomes: incomeTree,
  });
}

function getParseErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    switch (error.message) {
      case 'missing_transactions':
      case 'empty_transactions':
        return I18n.t('statement_import.import_error_no_transactions');
      case 'invalid_transaction':
        return I18n.t('statement_import.import_error_invalid_transaction');
      default:
        return I18n.t('statement_import.import_error_invalid_json');
    }
  }
  return I18n.t('statement_import.import_error_generic');
}

export function StatementImportScreen({ onBack, onOpenList }: StatementImportScreenProps) {
  const { accounts: allAccounts, categories, settings, createTransaction } = useApp();
  // Bank statements never import into savings goals, loans or investments; money
  // moves into them by transfer, not by an imported statement line. Archived accounts are
  // put away, so they are not offered either.
  const accounts = useMemo(
    () => allAccounts.filter((a) => isEverydayAccount(a) && !isAccountArchived(a)),
    [allAccounts],
  );
  const themeColors = useThemeColors();
  const bottomNavInset = useSettingsBottomNavInset();
  const [didCopyPrompt, setDidCopyPrompt] = useState(false);
  const [parsed, setParsed] = useState<ParsedStatement | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountMapping, setAccountMapping] = useState<Record<string, string | null>>({});
  // Explicit user pick. Null means "follow the statement / account default"
  // resolved by `importCurrency` below, so pasting a new statement re-detects.
  const [currencyOverride, setCurrencyOverride] = useState<string | null>(null);
  const [currencyPickerVisible, setCurrencyPickerVisible] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importExpenses, setImportExpenses] = useState(true);
  const [importIncome, setImportIncome] = useState(true);
  const [excludedIndices, setExcludedIndices] = useState<Set<number>>(new Set());
  const scrollViewRef = useRef<ScrollViewInstance>(null);

  const prompt = useMemo(() => buildPrompt(accounts, categories), [accounts, categories]);

  const accountOptions = useMemo(
    () => accounts.map((a) => ({ label: a.name, value: a.id })),
    [accounts],
  );

  const categoryNameToId = useMemo(() => {
    const map = new Map<string, string>();
    const byId = new Map(categories.map((c) => [c.id, c]));
    // Add children first so parent categories win on plain-name collisions
    for (const cat of categories) {
      if (cat.parentId) {
        map.set(cat.name.toLowerCase(), cat.id);
        const parent = byId.get(cat.parentId);
        if (parent) {
          map.set(`${parent.name.toLowerCase()} > ${cat.name.toLowerCase()}`, cat.id);
        }
      }
    }
    // Parents overwrite plain-name keys so "Food" resolves to the parent if both exist
    for (const cat of categories) {
      if (!cat.parentId) {
        map.set(cat.name.toLowerCase(), cat.id);
      }
    }
    return map;
  }, [categories]);

  // Currency the statement rows are denominated in. A MYR statement imported by
  // an SGD user must be stored as MYR: `createTransaction` then snapshots the
  // SGD reporting amount at the rate of the day, exactly like a foreign
  // transaction entered by hand.
  const detectedCurrency = useMemo(
    () => (parsed ? detectStatementCurrency(parsed) : undefined),
    [parsed],
  );

  // Falls back to the destination account's own currency before the reporting
  // currency, so a MYR account picks the right code without the model naming it.
  const defaultAccountCurrency = useMemo(() => {
    const accountId = selectedAccountId;
    if (!accountId) return undefined;
    return allAccounts.find((a) => a.id === accountId)?.currency ?? undefined;
  }, [allAccounts, selectedAccountId]);

  const importCurrency =
    currencyOverride ?? detectedCurrency ?? defaultAccountCurrency ?? settings.currencyCode;

  const convertsToReporting = importCurrency !== settings.currencyCode;

  const uniqueAccounts = useMemo(() => {
    if (!parsed) return [];
    const names = new Set<string>();
    for (const tx of parsed.transactions) {
      if (tx.account) names.add(tx.account);
    }
    return [...names];
  }, [parsed]);

  const isMultiAccount = uniqueAccounts.length > 1;

  const handleCopyPrompt = useCallback(() => {
    void Clipboard.setStringAsync(prompt);
    setDidCopyPrompt(true);
    void triggerHaptic('success');
    setTimeout(() => setDidCopyPrompt(false), 1500);
  }, [prompt]);

  const handlePaste = useCallback(async () => {
    setParseError(null);
    const text = await Clipboard.getStringAsync();

    if (!text || !text.trim()) {
      void triggerHaptic('warning');
      setParseError(I18n.t('statement_import.import_error_empty_clipboard'));
      return;
    }

    try {
      const result = parseImportJson(text);
      setParsed(result);
      setCurrencyOverride(null);
      setParseError(null);
      void triggerHaptic('success');
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {
      setParsed(null);
      void triggerHaptic('warning');
      setParseError(getParseErrorMessage(e));
    }
  }, []);

  const handleClear = useCallback(() => {
    setParsed(null);
    setParseError(null);
    setImportExpenses(true);
    setImportIncome(true);
    setExcludedIndices(new Set());
    setAccountMapping({});
    setCurrencyOverride(null);
  }, []);

  const toggleExpenseCheckbox = useCallback(() => {
    setImportExpenses((prev) => {
      if (prev && !importIncome) return prev;
      return !prev;
    });
  }, [importIncome]);

  const toggleIncomeCheckbox = useCallback(() => {
    setImportIncome((prev) => {
      if (prev && !importExpenses) return prev;
      return !prev;
    });
  }, [importExpenses]);

  const toggleTransactionExclusion = useCallback((index: number) => {
    setExcludedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const handleImport = useCallback(async () => {
    if (!parsed) return;

    if (isMultiAccount) {
      const unmapped = uniqueAccounts.filter((name) => !accountMapping[name]);
      if (unmapped.length > 0) {
        void triggerHaptic('warning');
        Alert.alert(
          I18n.t('statement_import.import_error_title'),
          I18n.t('statement_import.account_mapping_required'),
        );
        return;
      }
    } else if (!selectedAccountId) {
      void triggerHaptic('warning');
      Alert.alert(
        I18n.t('statement_import.import_error_title'),
        I18n.t('statement_import.account_required'),
      );
      return;
    }

    setIsImporting(true);

    await new Promise((r) => setTimeout(r, 0));

    let imported = 0;

    for (let i = 0; i < parsed.transactions.length; i++) {
      if (excludedIndices.has(i)) continue;

      const tx = parsed.transactions[i];
      const type: TransactionType = tx.amount < 0 ? 'expense' : 'income';

      if (type === 'expense' && !importExpenses) continue;
      if (type === 'income' && !importIncome) continue;

      let accountId: string | null;
      if (isMultiAccount && tx.account) {
        accountId = accountMapping[tx.account] ?? null;
      } else {
        accountId = selectedAccountId;
      }

      const resolvedCategoryId = tx.category
        ? (categoryNameToId.get(tx.category.toLowerCase()) ?? null)
        : null;

      const input: CreateTransactionInput = {
        type,
        amount: Math.abs(tx.amount),
        currency: importCurrency,
        date: tx.date,
        accountId: accountId,
        categoryId: resolvedCategoryId,
        note: tx.description,
      };
      createTransaction(input, { source: 'statement_import' });
      imported++;
    }

    setIsImporting(false);
    void triggerHaptic('success');
    void trackEvent(AnalyticsEvents.STATEMENT_IMPORT_COMPLETED, {
      imported_count: imported,
      currency: importCurrency,
      converted: convertsToReporting,
    });
    Alert.alert(
      I18n.t('statement_import.import_success_title'),
      I18n.t('statement_import.import_success_message', { count: imported }),
    );
    setParsed(null);
    setParseError(null);
    setImportExpenses(true);
    setImportIncome(true);
    setExcludedIndices(new Set());
    setAccountMapping({});
    setCurrencyOverride(null);
  }, [
    parsed,
    selectedAccountId,
    isMultiAccount,
    uniqueAccounts,
    accountMapping,
    categoryNameToId,
    importCurrency,
    convertsToReporting,
    createTransaction,
    excludedIndices,
    importExpenses,
    importIncome,
  ]);

  const expenseIndices = useMemo(() => {
    if (!parsed) return [];
    return parsed.transactions
      .map((tx, i) => ({ tx, i }))
      .filter(({ tx }) => tx.amount < 0)
      .map(({ i }) => i);
  }, [parsed]);

  const incomeIndices = useMemo(() => {
    if (!parsed) return [];
    return parsed.transactions
      .map((tx, i) => ({ tx, i }))
      .filter(({ tx }) => tx.amount > 0)
      .map(({ i }) => i);
  }, [parsed]);

  const expenseCount = expenseIndices.length;
  const incomeCount = incomeIndices.length;

  const selectedExpenseCount = useMemo(
    () => expenseIndices.filter((i) => !excludedIndices.has(i)).length,
    [expenseIndices, excludedIndices],
  );

  const selectedIncomeCount = useMemo(
    () => incomeIndices.filter((i) => !excludedIndices.has(i)).length,
    [incomeIndices, excludedIndices],
  );

  const totalExpenses = useMemo(() => {
    if (!parsed) return 0;
    return expenseIndices
      .filter((i) => !excludedIndices.has(i))
      .reduce((sum, i) => sum + Math.abs(parsed.transactions[i].amount), 0);
  }, [parsed, expenseIndices, excludedIndices]);

  const totalIncome = useMemo(() => {
    if (!parsed) return 0;
    return incomeIndices
      .filter((i) => !excludedIndices.has(i))
      .reduce((sum, i) => sum + parsed.transactions[i].amount, 0);
  }, [parsed, incomeIndices, excludedIndices]);

  const totalImportCount = useMemo(() => {
    let count = 0;
    if (importExpenses) count += selectedExpenseCount;
    if (importIncome) count += selectedIncomeCount;
    return count;
  }, [importExpenses, importIncome, selectedExpenseCount, selectedIncomeCount]);

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={I18n.t('statement_import.title')}
      />

      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerStyle={[styles.scrollContent, bottomNavInset]}
      >
        <View className="items-center pt-1 pb-4">
          {isImporting ? (
            <Mascot size={88} sequence="scan" />
          ) : (
            <Mascot size={88} name="receipt" animate />
          )}
        </View>
        {/* Step 1 */}
        <View>
          <View className="mb-2 flex-row items-center gap-2 px-1">
            <View
              className="h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: `${themeColors.primary}20` }}
            >
              <Text variant="caption" className="text-primary text-[11px]">
                1
              </Text>
            </View>
            <Text variant="bodyStrong">{I18n.t('statement_import.step1_title')}</Text>
          </View>

          <Card>
            <CardContent className="gap-4">
              <Button variant="outline" onPress={handleCopyPrompt}>
                <View className="flex-row items-center gap-2">
                  {didCopyPrompt ? (
                    <Check size={16} color={themeColors.primary} />
                  ) : (
                    <Copy size={16} color={themeColors.text} />
                  )}
                  <Text>
                    {didCopyPrompt
                      ? I18n.t('common.copied')
                      : I18n.t('statement_import.copy_prompt')}
                  </Text>
                </View>
              </Button>

              <Text variant="caption" tone="muted" className="text-center">
                {I18n.t('statement_import.step1_instructions')}
              </Text>

              <View className="flex-row items-center gap-3">
                <View className="flex-1" style={styles.thinDivider} />
                <Text variant="caption" tone="muted">
                  {I18n.t('statement_import.open_in')}
                </Text>
                <View className="flex-1" style={styles.thinDivider} />
              </View>

              <View className="flex-row justify-center gap-3">
                {AI_LINKS.map((link) => (
                  <Pressable
                    key={link.webUrl}
                    accessibilityRole="link"
                    accessibilityLabel={link.label}
                    onPress={() => void openAssistant(link).catch(() => undefined)}
                    className="h-12 w-12 items-center justify-center rounded-2xl border border-border/30 bg-secondary/40 active:opacity-70"
                  >
                    <SvgXml
                      xml={link.svg}
                      width={22}
                      height={22}
                      color={link.color ?? themeColors.text}
                    />
                  </Pressable>
                ))}
              </View>

              <Text variant="caption" tone="muted" className="text-center text-[11px]">
                {I18n.t('statement_import.step1_recommended')}
              </Text>

              <View className="flex-row items-center gap-3">
                <View className="flex-1" style={styles.thinDivider} />
              </View>

              <Pressable
                onPress={() =>
                  void Linking.openURL('https://www.youtube.com/shorts/3XC6Zjwl7eM').catch(
                    () => undefined,
                  )
                }
                className="flex-row items-center justify-center gap-1.5 active:opacity-50"
              >
                <CirclePlay size={14} color={themeColors.primary} />
                <Text variant="caption" style={{ color: themeColors.primary }}>
                  {I18n.t('statement_import.how_to_video')}
                </Text>
              </Pressable>
            </CardContent>
          </Card>
        </View>

        {/* Connector */}
        <View className="items-center py-3">
          <ArrowRight
            size={18}
            color={themeColors.textMuted}
            style={{ transform: [{ rotate: '90deg' }] }}
          />
        </View>

        {/* Step 2 */}
        <View>
          <View className="mb-2 flex-row items-center gap-2 px-1">
            <View
              className="h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: `${themeColors.primary}20` }}
            >
              <Text variant="caption" className="text-primary text-[11px]">
                2
              </Text>
            </View>
            <Text variant="bodyStrong">{I18n.t('statement_import.step2_title')}</Text>
          </View>

          {!parsed ? (
            <Card>
              <CardContent className="gap-4">
                <Text variant="caption" tone="muted">
                  {I18n.t('statement_import.step2_description')}
                </Text>

                <Button variant="outline" onPress={() => void handlePaste()}>
                  <View className="flex-row items-center gap-2">
                    <ClipboardPaste size={16} color={themeColors.text} />
                    <Text>{I18n.t('statement_import.paste_json')}</Text>
                  </View>
                </Button>

                {parseError ? (
                  <View className="rounded-2xl border border-destructive/20 bg-destructive/8 px-4 py-3">
                    <Text variant="caption" className="text-destructive">
                      {parseError}
                    </Text>
                  </View>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <View className="gap-3">
              <Card>
                <CardContent className="gap-0">
                  {/* Header row */}
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1 mr-3">
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {parsed.statement?.issuer ?? I18n.t('statement_import.preview_title')}
                      </Text>
                      {parsed.statement?.period?.start && parsed.statement?.period?.end ? (
                        <Text variant="caption" tone="muted" className="mt-1">
                          {new Date(parsed.statement.period.start).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                          {' — '}
                          {new Date(parsed.statement.period.end).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </Text>
                      ) : null}
                    </View>
                    <Pressable
                      onPress={handleClear}
                      hitSlop={8}
                      className="mt-0.5 items-center justify-center active:opacity-50"
                    >
                      <X size={16} color={themeColors.textMuted} />
                    </Pressable>
                  </View>

                  {/* Expense row */}
                  {expenseCount > 0 ? (
                    <View className="mt-4 flex-row items-center gap-3">
                      <Pressable
                        onPress={toggleExpenseCheckbox}
                        hitSlop={8}
                        className="h-[22px] w-[22px] items-center justify-center rounded-md"
                        style={{
                          backgroundColor: importExpenses ? themeColors.error : 'transparent',
                          borderWidth: importExpenses ? 0 : 1.5,
                          borderColor: importExpenses ? undefined : themeColors.textMuted + '50',
                        }}
                      >
                        {importExpenses ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          onOpenList({
                            section: 'expense',
                            transactions: parsed!.transactions,
                            indices: expenseIndices,
                            excludedIndices: [...excludedIndices],
                            currency: importCurrency,
                            onToggle: toggleTransactionExclusion,
                          })
                        }
                        className="flex-1 flex-row items-center rounded-xl px-4 py-3 active:opacity-70"
                        style={{ backgroundColor: themeColors.errorSoft }}
                      >
                        <View className="flex-1">
                          <Text variant="mono" style={{ color: themeColors.error, fontSize: 15 }}>
                            -
                            {formatAmount(totalExpenses, settings, {
                              currencyCode: importCurrency,
                            })}
                          </Text>
                          <Text variant="caption" tone="muted" className="mt-0.5 text-[11px]">
                            {selectedExpenseCount < expenseCount
                              ? `${selectedExpenseCount}/${expenseCount}`
                              : `${expenseCount}`}{' '}
                            {I18n.t('statement_import.expenses').toLowerCase()}
                          </Text>
                        </View>
                        <ChevronRight size={16} color={themeColors.textMuted} />
                      </Pressable>
                    </View>
                  ) : null}

                  {/* Income row */}
                  {incomeCount > 0 ? (
                    <View className="mt-3 flex-row items-center gap-3">
                      <Pressable
                        onPress={toggleIncomeCheckbox}
                        hitSlop={8}
                        className="h-[22px] w-[22px] items-center justify-center rounded-md"
                        style={{
                          backgroundColor: importIncome ? themeColors.success : 'transparent',
                          borderWidth: importIncome ? 0 : 1.5,
                          borderColor: importIncome ? undefined : themeColors.textMuted + '50',
                        }}
                      >
                        {importIncome ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          onOpenList({
                            section: 'income',
                            transactions: parsed!.transactions,
                            indices: incomeIndices,
                            excludedIndices: [...excludedIndices],
                            currency: importCurrency,
                            onToggle: toggleTransactionExclusion,
                          })
                        }
                        className="flex-1 flex-row items-center rounded-xl px-4 py-3 active:opacity-70"
                        style={{ backgroundColor: themeColors.successSoft }}
                      >
                        <View className="flex-1">
                          <Text variant="mono" style={{ color: themeColors.success, fontSize: 15 }}>
                            +
                            {formatAmount(totalIncome, settings, {
                              currencyCode: importCurrency,
                            })}
                          </Text>
                          <Text variant="caption" tone="muted" className="mt-0.5 text-[11px]">
                            {selectedIncomeCount < incomeCount
                              ? `${selectedIncomeCount}/${incomeCount}`
                              : `${incomeCount}`}{' '}
                            {I18n.t('statement_import.income').toLowerCase()}
                          </Text>
                        </View>
                        <ChevronRight size={16} color={themeColors.textMuted} />
                      </Pressable>
                    </View>
                  ) : null}

                  {/* Statement currency */}
                  <View className="mt-4 gap-1.5">
                    <View className="flex-row items-center gap-1.5">
                      <Text variant="caption" className="text-[12px]">
                        {I18n.t('statement_import.currency_label')}
                      </Text>
                      <InfoTooltipButton
                        title={I18n.t('statement_import.currency_label')}
                        infoTooltip={
                          convertsToReporting
                            ? I18n.t('statement_import.currency_hint_converted', {
                                statement: importCurrency,
                                reporting: settings.currencyCode,
                              })
                            : I18n.t('statement_import.currency_hint')
                        }
                        iconSize={14}
                      />
                    </View>
                    <Pressable
                      onPress={() => {
                        void triggerHaptic('selection');
                        setCurrencyPickerVisible(true);
                      }}
                      className="h-[54px] flex-row items-center justify-between rounded-3xl border border-border/40 bg-card/95 px-4 active:opacity-70"
                    >
                      <Text variant="body">{importCurrency}</Text>
                      <ChevronRight size={16} color={themeColors.textMuted} />
                    </Pressable>
                  </View>

                  {/* Account selector / mapping */}
                  {isMultiAccount ? (
                    <View className="mt-4 gap-3">
                      {uniqueAccounts.map((aiAccount) => (
                        <View key={aiAccount} className="gap-1.5">
                          <Text variant="caption" className="text-[12px]">
                            {aiAccount}
                          </Text>
                          <SelectField
                            value={accountMapping[aiAccount] ?? null}
                            options={accountOptions}
                            placeholder={I18n.t('statement_import.account_placeholder')}
                            onChange={(val) =>
                              setAccountMapping((prev) => ({ ...prev, [aiAccount]: val }))
                            }
                          />
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View className="mt-4">
                      <SelectField
                        value={selectedAccountId}
                        options={accountOptions}
                        placeholder={I18n.t('statement_import.account_placeholder')}
                        onChange={setSelectedAccountId}
                      />
                    </View>
                  )}
                </CardContent>
              </Card>

              {/* Import button */}
              <Button
                onPress={() => void handleImport()}
                disabled={isImporting || totalImportCount === 0}
              >
                <Text>
                  {isImporting
                    ? I18n.t('statement_import.importing')
                    : I18n.t('statement_import.import_action', {
                        count: totalImportCount,
                      })}
                </Text>
              </Button>
            </View>
          )}
        </View>
      </ScrollView>

      <CurrencyPickerSheet
        visible={currencyPickerVisible}
        onClose={() => setCurrencyPickerVisible(false)}
        selectedCode={importCurrency}
        title={I18n.t('statement_import.currency_label')}
        onSelect={(code) => {
          void triggerHaptic('selection');
          setCurrencyOverride(code);
          setCurrencyPickerVisible(false);
        }}
      />
    </SettingsPageLayout>
  );
}

interface StatementImportListScreenProps {
  section: 'expense' | 'income';
  transactions: ParsedTransaction[];
  indices: number[];
  excludedIndices: number[];
  /** Currency the listed amounts are denominated in. */
  currency: string;
  onToggle: (index: number) => void;
  onBack: () => void;
}

export function StatementImportListScreen({
  section,
  transactions,
  indices,
  excludedIndices: initialExcluded,
  currency,
  onToggle,
  onBack,
}: StatementImportListScreenProps) {
  const { settings } = useApp();
  const themeColors = useThemeColors();
  const listNavInset = useSettingsBottomNavInset();
  const [excludedSet, setExcludedSet] = useState(() => new Set(initialExcluded));
  const isExpense = section === 'expense';
  const accentColor = isExpense ? themeColors.error : themeColors.success;
  const selectedCount = indices.filter((i) => !excludedSet.has(i)).length;
  const title = isExpense ? I18n.t('statement_import.expenses') : I18n.t('statement_import.income');

  const handleToggle = useCallback(
    (idx: number) => {
      setExcludedSet((prev) => {
        const next = new Set(prev);
        if (next.has(idx)) {
          next.delete(idx);
        } else {
          next.add(idx);
        }
        return next;
      });
      onToggle(idx);
    },
    [onToggle],
  );

  return (
    <SettingsPageLayout>
      <SettingsHeader
        className="px-5 pt-5 pb-3"
        onBack={onBack}
        title={title}
        rightAccessory={
          <View className="rounded-full border border-border/40 bg-secondary/60 px-2.5 py-1">
            <Text variant="label" tone="muted" numberOfLines={1}>
              {`${selectedCount}/${indices.length} ${I18n.t('statement_import.selected').toLowerCase()}`}
            </Text>
          </View>
        }
      />
      <ScrollView className="flex-1" contentContainerStyle={[styles.listContent, listNavInset]}>
        {indices.map((idx) => {
          const tx = transactions[idx];
          const isSelected = !excludedSet.has(idx);
          return (
            <Pressable
              key={idx}
              onPress={() => handleToggle(idx)}
              className="flex-row items-center border-b px-5 py-3.5 active:opacity-70"
              style={{ borderColor: themeColors.textMuted + '15' }}
            >
              <View
                className="mr-3.5 h-[22px] w-[22px] items-center justify-center rounded-md"
                style={{
                  backgroundColor: isSelected ? accentColor : 'transparent',
                  borderWidth: isSelected ? 0 : 1.5,
                  borderColor: isSelected ? undefined : themeColors.textMuted + '50',
                }}
              >
                {isSelected ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
              </View>
              <Text
                variant="body"
                className="flex-1 text-[14px]"
                numberOfLines={1}
                style={{ opacity: isSelected ? 1 : 0.35 }}
              >
                {tx.description || tx.category || tx.date}
              </Text>
              <Text
                variant="mono"
                className="ml-3 text-[13px]"
                style={{
                  color: accentColor,
                  opacity: isSelected ? 1 : 0.35,
                }}
              >
                {isExpense ? '-' : '+'}
                {formatAmount(Math.abs(tx.amount), settings, { currencyCode: currency })}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SettingsPageLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SETTINGS_HORIZONTAL_PADDING,
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING,
  },
  listContent: {
    paddingBottom: SETTINGS_FORM_BOTTOM_PADDING,
  },
  thinDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(148, 163, 184, 0.25)',
  },
});
