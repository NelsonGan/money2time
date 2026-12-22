import React, { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Button, FatButton, PromptSheet, Text } from '~/components/ui';
import { useApp } from '~/context/AppContext';
import { I18n } from '~/lib/i18n';
import {
  isAnyPromptVisible,
  markPromptHidden,
  markPromptVisible,
  subscribePromptChanges,
} from '~/services/globalPromptCoordinator';
import { triggerHaptic } from '~/services/haptics';
import { isAnyOverlayOpen } from '~/services/overlayPresence';
import { markInvitedToRecap, wasInvitedToRecap } from '~/services/recapInvite';

import { useRecapYear } from '../hooks/useRecap';
import { RecapSheetsContext, useRecapSheetsLoader } from '../hooks/useRecapSheets';
import { BIRD_PAD, CLAY, RECAP_ART } from '../lib/recapArt';
import { ClayArt } from './ClayClock';
import { ClayYear } from './ClayYear';
import { RecapNight, useRunningClock } from './RecapPoster';

/** Lets the app settle, and an announcement that is due go first. */
const INVITE_DELAY_MS = 1400;
/** The sheet's fade-out. */
const SHEET_CLOSE_MS = 350;
/** The story's own fade-in, which the sheet stays up for. */
const STORY_OPEN_MS = 420;

interface Offer {
  year: number;
  /** Asked; the story opening under it; fading out. */
  phase: 'asking' | 'opening' | 'closing';
}

/**
 * "Your 2026 recap is here", once a year for each person: over a settled Main
 * shell, never over another prompt, and only when there is a year to tell.
 */
export function RecapInviteHost({
  allowed,
  onPlay,
}: {
  /** App.tsx `rootPromptsAllowed`, and not behind the app lock or another prompt. */
  allowed: boolean;
  onPlay: (year: number) => void;
}) {
  const { settings } = useApp();
  const year = useRecapYear();
  const { appUserId } = settings;
  const [offer, setOffer] = useState<Offer | null>(null);
  const [tick, setTick] = useState(0);
  const allowedRef = useRef(allowed);
  allowedRef.current = allowed;

  // Tries again whenever another prompt closes or the app comes back.
  useEffect(() => subscribePromptChanges(() => setTick((n) => n + 1)), []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setTick((n) => n + 1);
      // The app lock is a modal too, and two at once freeze touches on iOS.
      else setOffer((now) => (now?.phase === 'opening' ? { ...now, phase: 'closing' } : now));
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!allowed || year === null || offer !== null) return undefined;
    let cancelled = false;
    const isFree = () =>
      !cancelled &&
      allowedRef.current &&
      AppState.currentState === 'active' &&
      !isAnyPromptVisible('recapInvite') &&
      !isAnyOverlayOpen();
    const timer = setTimeout(() => {
      void (async () => {
        if (await wasInvitedToRecap(appUserId, year)) return;
        if (!isFree()) return;
        markPromptVisible('recapInvite');
        setOffer({ year, phase: 'asking' });
        // Answered as it shows: never twice, even if the app is closed on it.
        await markInvitedToRecap(appUserId, year);
      })();
    }, INVITE_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [allowed, appUserId, offer, tick, year]);

  // The story opens under the sheet, which then fades off its night sky: the
  // other way round, the bright ledger flashes between the two. Once faded, the
  // poster and its running clock go too.
  const phase = offer?.phase;
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'closing') return undefined;
    const timer = setTimeout(
      () => setOffer((now) => (phase === 'opening' && now ? { ...now, phase: 'closing' } : null)),
      phase === 'opening' ? STORY_OPEN_MS : SHEET_CLOSE_MS,
    );
    return () => clearTimeout(timer);
  }, [phase]);
  const isOffered = offer !== null;
  useEffect(() => {
    if (!isOffered) return undefined;
    return () => markPromptHidden('recapInvite');
  }, [isOffered]);

  if (offer === null) return null;
  return (
    <InviteSheet
      year={offer.year}
      visible={offer.phase === 'opening' || (offer.phase === 'asking' && allowed)}
      onAnswer={(play) => {
        if (offer.phase !== 'asking') return;
        setOffer({ ...offer, phase: play ? 'opening' : 'closing' });
        if (play) onPlay(offer.year);
      }}
    />
  );
}

function InviteSheet({
  year,
  visible,
  onAnswer,
}: {
  year: number;
  visible: boolean;
  onAnswer: (play: boolean) => void;
}) {
  const sheets = useRecapSheetsLoader();
  return (
    <PromptSheet visible={visible && sheets.ready} onDismiss={() => onAnswer(false)}>
      <RecapSheetsContext.Provider value={sheets}>
        <InvitePoster year={year} />
      </RecapSheetsContext.Provider>
      <View style={styles.body}>
        <Text variant="heading" className="text-center">
          {I18n.t('recap.invite_title', { year })}
        </Text>
        <Text variant="friendly" tone="muted" className="mt-2 text-center">
          {I18n.t('recap.invite_body')}
        </Text>
        <View style={styles.footer}>
          <FatButton
            label={I18n.t('recap.invite_cta')}
            color={CLAY.mustard}
            textColor={CLAY.ink}
            height={54}
            onPress={() => {
              void triggerHaptic('medium');
              onAnswer(true);
            }}
          />
          <Button variant="ghost" size="sm" onPress={() => onAnswer(false)}>
            <Text tone="muted">{I18n.t('common.not_now')}</Text>
          </Button>
        </View>
      </View>
    </PromptSheet>
  );
}

const POSTER = { height: 214, digits: 84, chick: 158, top: 16, foot: 22 } as const;

/** The chick looking over the year, cut off behind the numerals. */
function InvitePoster({ year }: { year: number }) {
  const turn = useRunningClock(3600);
  return (
    <RecapNight style={styles.poster}>
      <View style={styles.peek}>
        <View style={styles.chick}>
          <ClayArt source={RECAP_ART.wave} size={POSTER.chick} pad={BIRD_PAD} />
        </View>
      </View>
      <ClayYear year={year} height={POSTER.digits} turn={turn} />
    </RecapNight>
  );
}

const styles = StyleSheet.create({
  poster: {
    height: POSTER.height,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: POSTER.foot,
  },
  peek: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: POSTER.height - POSTER.foot - POSTER.digits * 0.55,
    alignItems: 'center',
    overflow: 'hidden',
  },
  chick: { marginTop: POSTER.top, width: POSTER.chick, height: POSTER.chick },
  body: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 18 },
  footer: { gap: 6, marginTop: 20 },
});
