import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { useSplitBillSession } from '~/context/SplitBillSession';
import { SplitBillModal, type SplitDraft } from '~/features/transactions/components/editor';
import type { RootStackParamList } from '~/navigation/rootStack';

/**
 * Standard navigation page for the split-bill editor. It renders the shared
 * SplitBillModal body in page mode against the live session the transaction
 * editor published, and maps Done / Cancel (including the swipe-back gesture)
 * back onto the editor's commit / discard callbacks.
 */
export function SplitBillScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SplitBill'>>();
  const liveSession = useSplitBillSession();
  // A Done that also adds the bill (`onDone` returns a promise) keeps this
  // page up while the editor saves, and the editor may close underneath it,
  // tearing its session down: the page shows the last one until it closes.
  const [adding, setAdding] = useState(false);
  const lastSessionRef = useRef(liveSession);
  if (liveSession) lastSessionRef.current = liveSession;
  const session = liveSession ?? (adding ? lastSessionRef.current : null);
  const doneRef = useRef(false);
  // Once a session has arrived, a later null is just the editor tearing down as
  // we pop — don't treat it as an orphaned mount and pop again.
  const hadSessionRef = useRef(false);
  if (session) hadSessionRef.current = true;
  // The editor republishes a fresh session object on every split edit; hold it
  // in a ref so the beforeRemove listener reads the latest onCancel without
  // re-subscribing (and tearing down) on every keystroke.
  const sessionRef = useRef(session);
  sessionRef.current = session;

  // The rows live here too, not only in the editor. A keystroke that had to go
  // editor state -> publish effect -> session context before reaching the
  // name TextInput landed a render or two late, and each stale `value` that
  // arrived mid-burst reset the native text: fast typing or deleting flashed
  // characters and threw the caret back. Edits now apply here in the same
  // render as the keystroke and are forwarded to the editor; when they echo
  // back through the session they are recognised and skipped, while a change
  // that started in the editor (mark paid / unpaid) is still adopted.
  const sessionSplits = session?.splits;
  const [splits, setSplits] = useState<SplitDraft[]>(() => sessionSplits ?? []);
  const [seenSessionSplits, setSeenSessionSplits] = useState(sessionSplits);
  const sentSplitsRef = useRef(new WeakSet<SplitDraft[]>());
  if (sessionSplits !== seenSessionSplits) {
    setSeenSessionSplits(sessionSplits);
    if (sessionSplits && !sentSplitsRef.current.has(sessionSplits)) setSplits(sessionSplits);
  }
  const handleSplitsChange = useCallback((next: SplitDraft[], adjustedTotal?: number) => {
    sentSplitsRef.current.add(next);
    setSplits(next);
    sessionRef.current?.onChange(next, adjustedTotal);
  }, []);

  // Any removal that wasn't an explicit Done is a cancel — covers the header
  // back button and the edge-swipe-back gesture alike.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (!doneRef.current) sessionRef.current?.onCancel();
      }),
    [navigation],
  );

  // Guard only the genuinely-orphaned case: navigated here with no session that
  // never populates. The normal teardown (session -> null after we pop) is
  // ignored via hadSessionRef.
  useEffect(() => {
    if (!session && !hadSessionRef.current) navigation.goBack();
  }, [session, navigation]);

  const handleDone = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const saving = session?.onDone();
    if (!saving) {
      navigation.goBack();
      return;
    }
    setAdding(true);
    void saving.finally(() => navigation.goBack());
  }, [navigation, session]);

  const handleCancel = useCallback(() => {
    // beforeRemove runs the editor's onCancel.
    navigation.goBack();
  }, [navigation]);

  if (!session) return <View className="flex-1 bg-background" />;

  return (
    <SplitBillModal
      presentation="page"
      visible
      initialToast={route.params?.toast}
      total={session.total}
      itemized={session.itemized}
      defaultAccountId={session.defaultAccountId}
      splits={splits}
      onChange={handleSplitsChange}
      splitEvenly={session.splitEvenly}
      onSplitEvenlyChange={session.onSplitEvenlyChange}
      accounts={session.accounts}
      accountGroups={session.accountGroups}
      currencySymbol={session.currencySymbol}
      formatSettings={session.formatSettings}
      onMarkPaid={session.onMarkPaid}
      onMarkUnpaid={session.onMarkUnpaid}
      newlyPaidIds={session.newlyPaidIds}
      onDone={handleDone}
      doneLabel={session.doneLabel}
      doneBusy={adding}
      groupMembers={session.groupMembers}
      onCancel={handleCancel}
      onManagePresets={() => navigation.navigate('FriendGroups')}
    />
  );
}
