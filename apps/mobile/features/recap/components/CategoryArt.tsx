import React from 'react';

import { CategoryEmoji } from '~/components/ui';
import { AlbumLineIcon } from '~/features/albums/components/AlbumLineIcon';

import type { RecapCategory } from '../lib/recapStats';

/** A category's own icon, or its album's when the line is an album. */
export function CategoryArt({
  category,
  size,
}: {
  category: Pick<RecapCategory, 'icon' | 'album'>;
  size: number;
}) {
  return category.album ? (
    <AlbumLineIcon album={category.album} size={size} />
  ) : (
    <CategoryEmoji icon={category.icon} size={size} />
  );
}
