// The logos and icons rows can carry, as the app's pickers offer them: bundled
// ones by id (icons.generated.ts), an emoji where the app takes one, and the
// user's own pictures as `custom:<folder>/<file>` (apps/mobile
// services/userAssets.ts). An id the app does not have draws nothing there, so
// a write may only name one that exists.
import type { GroupDb } from '../albumGroups';
import { ASSETS, ICONS, type IconRow, ISSUER_CARDS } from './icons.generated';
import { check, type Input, InputError, type Row, type Table } from './input';

export type IconKind =
  | 'account_logo'
  | 'investment_logo'
  | 'subscription_logo'
  | 'category_icon'
  | 'item_icon'
  | 'card_design';

/** What each column draws. */
const FIELDS: Partial<Record<Table, Record<string, IconKind>>> = {
  accounts: { logo_id: 'account_logo', card_design: 'card_design', goal_emoji: 'category_icon' },
  investment_holdings: { logo_id: 'investment_logo' },
  recurring_rules: { logo_id: 'subscription_logo' },
  categories: { icon: 'category_icon' },
  albums: { icon: 'category_icon' },
  budget_templates: { emoji: 'category_icon' },
  monthly_budgets: { template_emoji: 'category_icon' },
  items: { icon_id: 'item_icon' },
  ledgers: { emoji: 'category_icon' },
  transactions: { album_category_icon: 'category_icon' },
};
/** Where an assistant sets no picture of the user's own: others can see a shared ledger or trip. */
const NO_PICTURES = new Set<Table>(['ledgers', 'transactions']);
export const iconKindOf = (table: Table, field: string): IconKind | undefined =>
  FIELDS[table]?.[field];

/** Where the app keeps the user's own pictures of a kind. */
const FOLDERS: Record<IconKind, string> = {
  account_logo: 'account-logos',
  investment_logo: 'account-logos',
  subscription_logo: 'subscription-logos',
  category_icon: 'category-icons',
  item_icon: 'item-icons',
  card_design: 'card-designs',
};
/** What upload_images takes: a card's art is cropped and measured by the app, so not that. */
export const UPLOAD_FOLDERS: Record<string, string> = {
  account_logo: FOLDERS.account_logo,
  investment_logo: FOLDERS.investment_logo,
  subscription_logo: FOLDERS.subscription_logo,
  category_icon: FOLDERS.category_icon,
  item_icon: FOLDERS.item_icon,
  trip_cover: 'album-covers',
  goal_cover: 'goal-covers',
};
/** The photo columns upload_images also fills. */
const COVERS: Partial<Record<Table, Record<string, string>>> = {
  albums: { cover_photo_uri: UPLOAD_FOLDERS.trip_cover },
  accounts: { goal_cover_uri: UPLOAD_FOLDERS.goal_cover },
};
/** The folder a picture for this column is kept in, when an assistant may set one there. */
export function pictureFolder(table: Table, field: string): string | undefined {
  const kind = iconKindOf(table, field);
  if (!kind) return COVERS[table]?.[field];
  return NO_PICTURES.has(table) ? undefined : UPLOAD_FOLDERS[kind];
}
/** For a chat that connected before upload_images existed and still lists the older tools. */
export const ADD_PICTURE =
  'upload_images (if you do not have that tool, upload_receipts takes a jpg, png or webp for this too)';
const CUSTOM = 'custom:';
const iconFolders = new Set(Object.values(FOLDERS));
/** A stored file as a row names it: an icon with its prefix, a photo by its bare path. */
export const refOf = (path: string) => (iconFolders.has(path.split('/')[0]) ? CUSTOM + path : path);
/** The file a `custom:` value names. */
export const customPath = (value: string) =>
  value.startsWith(CUSTOM) ? value.slice(CUSTOM.length) : null;

// An investment on its own is an account that wears its logo, and a bank's
// shares wear the bank's: the two draw from both lists.
const own = ASSETS.filter(([id, , , , logo]) => id === logo).map(
  ([id, name, symbol, , , aka]): IconRow => [id, name, [symbol, aka].filter(Boolean).join(' ')],
);
// Named as the app's constants/issuerCards.ts names them.
const logoNames = new Map(ICONS.account_logo.map(([id, name]) => [id, name]));
const issuerCards = ISSUER_CARDS.flatMap(([logo, motifs]) =>
  motifs
    .split(' ')
    .map(
      (motif): IconRow => [
        `issuer/${logo.replace('/', '-')}-${motif}`,
        `${logoNames.get(logo) ?? logo} ${motif}`,
      ],
    ),
);
const lists: Record<IconKind, readonly IconRow[]> = {
  ...ICONS,
  account_logo: [...ICONS.account_logo, ...own],
  investment_logo: [...own, ...ICONS.account_logo],
  card_design: [...ICONS.card_design, ...issuerCards],
};
export const iconKinds = Object.keys(lists) as IconKind[];
const known = Object.fromEntries(
  iconKinds.map((kind) => [kind, new Set(lists[kind].map(([id]) => id))]),
) as Record<IconKind, Set<string>>;

/** "Nestlé" is found by "nestle". */
export const wordsOf = (...values: unknown[]): string[] =>
  values.flatMap(
    (value) =>
      String(value ?? '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f'’]/g, '')
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu) ?? [],
  );

/**
 * Icons with every word asked for, its name counting more than its other words.
 * One drawn in several styles (`meal`, `clay/meal`) is told once, with the rest.
 */
export function searchIcons(kind: IconKind, query: string, limit: number) {
  const asked = wordsOf(query);
  if (asked.length === 0) return [];
  const found = lists[kind]
    .flatMap(([id, name, more], order) => {
      const title = wordsOf(name);
      const others = wordsOf(id, more);
      let score = 0;
      for (const word of asked) {
        const found = title.includes(word)
          ? 4
          : title.some((w) => w.startsWith(word))
            ? 3
            : others.includes(word)
              ? 2
              : others.some((w) => w.startsWith(word))
                ? 1
                : 0;
        if (!found) return [];
        score += found;
      }
      // The whole name before a longer one; the app's own icon before a pack's.
      const extra = title.length - asked.length;
      return [{ id, name, score: score * 100 - extra * 10 - id.split('/').length, order }];
    })
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const drawings = new Map<string, { id: string; name: string; other_styles?: string[] }>();
  for (const { id, name } of found) {
    const thing = kind === 'category_icon' ? id.split('/').pop()! : id;
    const first = drawings.get(thing);
    if (first) (first.other_styles ??= []).push(id);
    else drawings.set(thing, { id, name });
  }
  return [...drawings.values()].slice(0, limit);
}

const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\ufe0f?\u20e3/u;
const isEmoji = (value: string) =>
  value.length <= 24 &&
  EMOJI.test(value) &&
  // Some emoji are letters themselves, such as ℹ️.
  !/[\p{L}\s]/u.test(value.replace(/\p{Extended_Pictographic}/gu, ''));

/** A value for a column that draws an icon, as the app stores it. Refuses one it could not draw. */
export function iconValue(table: Table, kind: IconKind, value: string): string {
  // A trip's category is drawn for everyone in it, in the app's own style only.
  const plain = table === 'transactions';
  const fits = (id: string) => !plain || !id.includes('/');
  if (value === '' || (known[kind].has(value) && fits(value))) return value;
  const folder = FOLDERS[kind];
  const path = customPath(value) ?? value;
  const pictures = !NO_PICTURES.has(table);
  if (
    pictures &&
    path.startsWith(folder + '/') &&
    /^[a-z-]+\/[A-Za-z0-9][A-Za-z0-9_-]*(\.[A-Za-z0-9_-]+)+$/.test(path)
  )
    return CUSTOM + path;
  if (kind === 'category_icon') {
    const glyph = value.replace(/^emoji:/, '');
    if (isEmoji(glyph)) return 'emoji:' + glyph;
  }
  const similar = path.startsWith(folder + '/')
    ? []
    : searchIcons(kind, value.split('/').pop() ?? '', 50)
        .map(({ id }) => id)
        .filter(fits)
        .slice(0, 5);
  throw new InputError(
    `The app has no ${kind.replace('_', ' ')} ${JSON.stringify(value.slice(0, 80))}. ` +
      (similar.length > 0 ? `Did you mean ${similar.join(', ')}? ` : '') +
      `Look it up with find_icons (kind ${kind})` +
      (kind === 'category_icon' ? ', use an emoji' : '') +
      (pictures && kind in UPLOAD_FOLDERS ? `, or add a picture with ${ADD_PICTURE}` : ''),
  );
}

/** The find_icons tool: bundled ones that match, and the pictures the user added. */
export async function findIcons(db: GroupDb, input: Input) {
  const { kind, query = '', limit = 20 } = input;
  check(iconKinds.includes(kind as IconKind), 'kind is one of ' + iconKinds.join(', '));
  check(typeof query === 'string' && query.length <= 200, 'query must be text');
  check(
    typeof limit === 'number' && Number.isInteger(limit) && limit >= 1 && limit <= 50,
    'limit is 1 to 50',
  );
  const drawn = kind as IconKind;
  const folder = FOLDERS[drawn];
  // Every column that draws from the same folder shares its pictures, as in the app's pickers.
  const columns = Object.entries(FIELDS).flatMap(([table, fields]) =>
    Object.entries(fields).flatMap(([field, of]) =>
      FOLDERS[of] === folder ? [[table, field]] : [],
    ),
  );
  const pages = await db.queryAll(
    columns.map(([table, field]) => ({
      sql: `SELECT data FROM sync_rows WHERE table_name=? AND json_extract(data,'$.deleted_at') IS NULL
        AND json_extract(data,?) LIKE ?`,
      args: [table, '$.' + field, `${CUSTOM}${folder}/%`],
    })),
  );
  const uploaded = new Map<string, Set<string>>();
  pages.forEach((rows, i) => {
    for (const { data } of rows) {
      const row = JSON.parse(String(data)) as Row;
      const id = String(row[columns[i][1]]);
      const names = uploaded.get(id) ?? new Set();
      names.add(String(row.name ?? row.template_name ?? row.note ?? columns[i][0]));
      uploaded.set(id, names);
    }
  });
  const icons = searchIcons(drawn, query, limit);
  return {
    icons,
    uploaded: [...uploaded].slice(0, 50).map(([id, names]) => ({ id, used_by: [...names] })),
    notes:
      'Write an id as it is. uploaded are pictures the user added, by what they are on; they can be used again.' +
      (icons.length === 0
        ? ` Nothing matches${query ? '' : ' without a query'}: try the brand or the thing it shows, in English and in one or two words.`
        : '') +
      (drawn === 'category_icon'
        ? ' Any emoji works too, as emoji:🍜. Keep to the style the other icons of the user have.'
        : '') +
      (drawn in UPLOAD_FOLDERS ? ` For a picture of their own, use ${ADD_PICTURE}.` : ''),
  };
}
