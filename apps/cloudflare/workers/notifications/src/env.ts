export interface Env {
  /** Phones and Expo tickets (apps/cloudflare/d1/notifications/schema.sql). */
  NOTIFICATIONS_DB: D1Database;
  /** Notifications per account and topic per minute. */
  RECIPIENT_LIMITER?: RateLimit;
  /**
   * Expo access token, needed only once "Enhanced security for push
   * notifications" is on for the project at expo.dev. Secret.
   */
  EXPO_ACCESS_TOKEN?: string;
  /** Tests and local runs: Expo's push API origin (default https://exp.host). */
  EXPO_PUSH_ORIGIN?: string;
}
