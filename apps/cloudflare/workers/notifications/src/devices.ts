// The phones that get push notifications (`push_devices`): one row per Expo
// push token, for the account the phone is signed in to.

import type { Env } from './env';
import { pushLocale } from './messages';

/** What a phone can take notifications about. */
export const TOPICS = ['groups'] as const;
export type Topic = (typeof TOPICS)[number];

/** An Expo push token (`ExponentPushToken[…]`). */
const EXPO_TOKEN = /^(?:ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]{8,200}\]$/;
/** A Cloud Sync account id (Better Auth's). */
const USER_ID = /^[A-Za-z0-9_-]{8,64}$/;
/** The app's App User ID, as the cloud-sync Worker checks it. */
const INSTALL_ID = /^[A-Za-z0-9_$.:-]{8,100}$/;
const APP_VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
/** More phones than one person keeps signed in: the oldest goes past it. */
export const MAX_DEVICES_PER_USER = 10;
/** A phone the app has not confirmed for this long is gone. */
export const DEVICE_TTL_MS = 60 * 24 * 60 * 60 * 1000;

export function isExpoToken(value: unknown): value is string {
  return typeof value === 'string' && EXPO_TOKEN.test(value);
}

export function isUserId(value: unknown): value is string {
  return typeof value === 'string' && USER_ID.test(value);
}

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (TOPICS as readonly string[]).includes(value);
}

export interface DeviceRegistration {
  userId: string;
  token: string;
  platform: 'ios' | 'android';
  /** The app's language. */
  locale: string;
  topics: Topic[];
  /** The app's App User ID, so signing out drops the phone. */
  installId?: string | null;
  appVersion?: string | null;
}

/** A registration as the caller sent it, checked; null when it is not one. */
export function parseRegistration(input: unknown): DeviceRegistration | null {
  const value = input as Partial<Record<keyof DeviceRegistration, unknown>> | null;
  if (!value || typeof value !== 'object') return null;
  if (!isUserId(value.userId) || !isExpoToken(value.token)) return null;
  if (value.platform !== 'ios' && value.platform !== 'android') return null;
  const topics = Array.isArray(value.topics) ? [...new Set(value.topics.filter(isTopic))] : [];
  return {
    userId: value.userId,
    token: value.token,
    platform: value.platform,
    locale: pushLocale(value.locale),
    topics,
    installId:
      typeof value.installId === 'string' && INSTALL_ID.test(value.installId)
        ? value.installId
        : null,
    appVersion:
      typeof value.appVersion === 'string' && APP_VERSION.test(value.appVersion)
        ? value.appVersion
        : null,
  };
}

/**
 * Keeps a phone's row: a token signed in to another account moves to it.
 * Past `MAX_DEVICES_PER_USER` the phones the account confirmed longest ago go.
 */
export async function registerDevice(
  env: Env,
  device: DeviceRegistration,
  now = Date.now(),
): Promise<void> {
  const db = env.NOTIFICATIONS_DB;
  await db.batch([
    db
      .prepare(
        `INSERT INTO push_devices
           (token, user_id, install_id, platform, locale, topics, app_version, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)
         ON CONFLICT (token) DO UPDATE SET
           user_id = excluded.user_id, install_id = excluded.install_id,
           platform = excluded.platform, locale = excluded.locale, topics = excluded.topics,
           app_version = excluded.app_version, updated_at = excluded.updated_at`,
      )
      .bind(
        device.token,
        device.userId,
        device.installId ?? null,
        device.platform,
        device.locale,
        device.topics.join(','),
        device.appVersion ?? null,
        now,
      ),
    // The same install with an older token (the OS gave it a new one).
    db
      .prepare(
        `DELETE FROM push_devices
         WHERE install_id = ?1 AND ?1 IS NOT NULL AND token != ?2`,
      )
      .bind(device.installId ?? null, device.token),
    db
      .prepare(
        `DELETE FROM push_devices WHERE user_id = ?1 AND token NOT IN (
           SELECT token FROM push_devices WHERE user_id = ?1
           ORDER BY updated_at DESC LIMIT ${MAX_DEVICES_PER_USER})`,
      )
      .bind(device.userId),
  ]);
}

/** Drops a phone, if it is the account's (an account cannot drop another's). */
export async function unregisterDevice(env: Env, userId: string, token: string): Promise<void> {
  await env.NOTIFICATIONS_DB.prepare('DELETE FROM push_devices WHERE token = ?1 AND user_id = ?2')
    .bind(token, userId)
    .run();
}

/** Drops an install's phones for an account: it signed out. */
export async function unregisterInstall(
  env: Env,
  userId: string,
  installId: string,
): Promise<void> {
  await env.NOTIFICATIONS_DB.prepare(
    'DELETE FROM push_devices WHERE user_id = ?1 AND install_id = ?2',
  )
    .bind(userId, installId)
    .run();
}

/** Drops every phone of an account: it was deleted. */
export async function forgetUser(env: Env, userId: string): Promise<void> {
  await env.NOTIFICATIONS_DB.prepare('DELETE FROM push_devices WHERE user_id = ?1')
    .bind(userId)
    .run();
}

export interface DeviceRow {
  token: string;
  user_id: string;
  platform: string;
  locale: string;
  topics: string;
}

/** The phones of these accounts that take `topic`, read 50 accounts at a time. */
export async function devicesFor(env: Env, userIds: string[], topic: Topic): Promise<DeviceRow[]> {
  const ids = [...new Set(userIds)];
  const rows: DeviceRow[] = [];
  for (let start = 0; start < ids.length; start += 50) {
    const part = ids.slice(start, start + 50);
    const { results } = await env.NOTIFICATIONS_DB.prepare(
      `SELECT token, user_id, platform, locale, topics FROM push_devices
       WHERE user_id IN (${part.map((_, index) => `?${index + 1}`).join(', ')})`,
    )
      .bind(...part)
      .all<DeviceRow>();
    rows.push(...results.filter((row) => row.topics.split(',').includes(topic)));
  }
  return rows;
}

/** Drops tokens Expo says no longer reach a phone. */
export async function dropTokens(env: Env, tokens: string[]): Promise<void> {
  const unique = [...new Set(tokens)];
  for (let start = 0; start < unique.length; start += 50) {
    const part = unique.slice(start, start + 50);
    await env.NOTIFICATIONS_DB.prepare(
      `DELETE FROM push_devices WHERE token IN (${part.map((_, index) => `?${index + 1}`).join(', ')})`,
    )
      .bind(...part)
      .run();
  }
}
