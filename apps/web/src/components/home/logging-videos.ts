import { media } from "@/lib/media";

export const LOGGING_METHODS = ["receiptScan", "backTap", "applePay"] as const;

export type LoggingMethod = (typeof LOGGING_METHODS)[number];

export type LoggingClip = {
  /** H.264 MP4, muted, encoded at the width the section actually renders. */
  src: string;
  /** First frame, so the slot is filled before the video has any data. */
  poster: string;
};

/**
 * Films for the logging section, shot over a shoulder on a real phone, so they
 * are shown without a drawn device frame: a phone inside a phone reads as a
 * mistake.
 */
export const LOGGING_VIDEOS: Record<LoggingMethod, LoggingClip> = {
  receiptScan: {
    src: media("/videos/receipt-scan.mp4"),
    poster: media("/videos/receipt-scan.webp"),
  },
  backTap: {
    src: media("/videos/back-tap.mp4"),
    poster: media("/videos/back-tap.webp"),
  },
  applePay: {
    src: media("/videos/apple-pay.mp4"),
    poster: media("/videos/apple-pay.webp"),
  },
};
