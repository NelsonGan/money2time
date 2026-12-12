// The kinds of notification this Worker sends. Each is a setting in the app
// (Settings › Notifications) and, on Android, a notification channel the app
// makes with the same id: a phone registers the topics it takes, and a
// sender names one per request. A new kind of notification starts here
// (README: Notifications Worker > A new kind of notification).

export const TOPICS = [
  /** A group's new bill or payment with the user (cloud-sync's src/albumPush.ts). */
  'groups',
] as const;

export type Topic = (typeof TOPICS)[number];

/** What a topic's name may look like (also an Android channel id). */
const TOPIC_NAME = /^[a-z][a-z0-9_-]{0,31}$/;

/** A topic senders may send. */
export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (TOPICS as readonly string[]).includes(value);
}

/**
 * A topic a phone may take: any well-formed name, so an app that knows a
 * topic before this Worker sends it keeps it on its row.
 */
export function isTopicName(value: unknown): value is string {
  return typeof value === 'string' && TOPIC_NAME.test(value);
}
