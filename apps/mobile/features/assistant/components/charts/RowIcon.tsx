import { CategoryEmoji } from '~/components/ui';
import { AlbumLineIcon } from '~/features/albums/components/AlbumLineIcon';

import type { Row } from '../../engine/types';

/** Whether a row has an icon to draw: a category's, or a group's (always). */
export function rowHasIcon(row: Row): boolean {
  return row._album === true || typeof row._icon === 'string';
}

/**
 * A row's icon, as the app's own lists draw it: a category's emoji, or a
 * group's (album's) icon, else the first letter of its name on a tile.
 */
export function RowIcon({ row, size }: { row: Row; size: number }) {
  const icon = typeof row._icon === 'string' ? row._icon : null;
  if (row._album === true) {
    return <AlbumLineIcon album={{ name: String(row.label ?? ''), icon }} size={size} />;
  }
  return <CategoryEmoji icon={icon} size={size} />;
}
