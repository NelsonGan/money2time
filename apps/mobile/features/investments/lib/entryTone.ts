import type { ColorPalette } from '~/constants/designSystem';

/** What an action or a line of history does: brings in, takes out, pays, or only records. */
export type EntryTone = 'in' | 'out' | 'paid' | 'note';

const PAID = '#D28A1E';

/** The soft circle behind a tone's icon. */
export const TONE_CIRCLES: Record<EntryTone, string> = {
  in: 'bg-success/15',
  out: 'bg-coral/15',
  paid: 'bg-warning/20',
  note: 'bg-secondary/70',
};

export function toneColor(tone: EntryTone, colors: ColorPalette): string {
  switch (tone) {
    case 'in':
      return colors.success;
    case 'out':
      return colors.coral;
    case 'paid':
      return PAID;
    default:
      return colors.textMuted;
  }
}
