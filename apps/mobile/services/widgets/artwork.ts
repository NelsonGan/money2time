import { classifyCategoryIcon } from '~/constants/categoryIcons';

/**
 * The pictures a snapshot names. A widget draws files, not the app's own
 * components, so the app writes each one it needs beside the snapshot
 * (services/widgetArtwork.native.ts), under the name given here.
 */
export interface WidgetArtwork {
  /** The file's name, e.g. `icon-meal.png`. The same picture always has the same name. */
  name: string;
  kind: 'icon' | 'logo' | 'cover';
  /** The value the app stores for it: a category icon, a logo id or a cover's path. */
  ref: string;
}

function fileName(kind: WidgetArtwork['kind'], ref: string): string {
  const id = ref.replace(/^custom:/, '').replace(/[^A-Za-z0-9.-]+/g, '-');
  const extension = kind === 'cover' ? 'jpg' : 'png';
  return `${kind}-${id.replace(/\.(png|jpe?g|webp|heic)$/i, '')}.${extension}`;
}

/** Names the pictures a snapshot uses, and remembers which ones to write. */
export class WidgetArtworkList {
  private readonly byName = new Map<string, WidgetArtwork>();

  private add(kind: WidgetArtwork['kind'], ref: string): string {
    const name = fileName(kind, ref);
    this.byName.set(name, { name, kind, ref });
    return name;
  }

  /** A category's (or goal's) icon; null for an emoji, which needs no file. */
  icon(value: string | null | undefined): string | null {
    const icon = classifyCategoryIcon(value);
    if (icon.kind === 'bundled') return this.add('icon', icon.id);
    return icon.kind === 'custom' ? this.add('icon', icon.ref) : null;
  }

  logo(logoId: string | null | undefined): string | null {
    return logoId ? this.add('logo', logoId) : null;
  }

  cover(path: string | null | undefined): string | null {
    return path ? this.add('cover', path) : null;
  }

  all(): WidgetArtwork[] {
    return [...this.byName.values()];
  }
}
