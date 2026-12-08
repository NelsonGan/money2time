import { Lexer, type Token, type Tokens } from 'marked';

/**
 * An answer's prose as Markdown (GitHub's flavour: tables, lists, quotes,
 * code, links, strikethrough), read into a small tree the answer view draws.
 * Unknown or raw-HTML pieces fall back to their plain text, so nothing the
 * model writes is lost or shown as markup.
 */

export type MdInline =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; children: MdInline[] }
  | { kind: 'em'; children: MdInline[] }
  | { kind: 'del'; children: MdInline[] }
  | { kind: 'code'; text: string }
  | { kind: 'link'; href: string; children: MdInline[] }
  | { kind: 'break' };

export type MdAlign = 'left' | 'center' | 'right' | null;

export type MdBlock =
  | { kind: 'paragraph'; inline: MdInline[] }
  | { kind: 'heading'; level: number; inline: MdInline[] }
  | { kind: 'list'; ordered: boolean; start: number; items: MdListItem[] }
  | { kind: 'table'; align: MdAlign[]; header: MdInline[][]; rows: MdInline[][][] }
  | { kind: 'quote'; blocks: MdBlock[] }
  | { kind: 'code'; text: string }
  | { kind: 'rule' };

export interface MdListItem {
  /** A task list item's box: true ticked, false empty, null none. */
  checked: boolean | null;
  blocks: MdBlock[];
}

/** Links the answer may open: web pages, mail and phone numbers. */
const SAFE_LINK = /^(https?:|mailto:|tel:)/i;

/** The Markdown `text` as blocks. */
export function parseMarkdown(text: string): MdBlock[] {
  // Line breaks inside a paragraph are kept: the model writes one line per
  // thought (the headline, then a note), as the app always drew it.
  const tokens = new Lexer({ gfm: true, breaks: true }).lex(text);
  return blocks(tokens);
}

/** The plain text of inline nodes, as a screen reader or a copy reads it. */
export function inlineText(nodes: MdInline[]): string {
  return nodes
    .map((node) => {
      switch (node.kind) {
        case 'text':
        case 'code':
          return node.text;
        case 'break':
          return '\n';
        default:
          return inlineText(node.children);
      }
    })
    .join('');
}

function blocks(tokens: Token[]): MdBlock[] {
  return tokens.flatMap((token): MdBlock[] => {
    switch (token.type) {
      case 'paragraph':
        return splitLines(inline((token as Tokens.Paragraph).tokens));
      case 'text': {
        // A tight list item's text, or loose text between blocks.
        const text = token as Tokens.Text;
        return splitLines(text.tokens ? inline(text.tokens) : plain(text.text));
      }
      case 'heading': {
        const heading = token as Tokens.Heading;
        return [{ kind: 'heading', level: heading.depth, inline: inline(heading.tokens) }];
      }
      case 'list': {
        const list = token as Tokens.List;
        return [
          {
            kind: 'list',
            ordered: list.ordered,
            start: typeof list.start === 'number' ? list.start : 1,
            items: list.items.map((item) => ({
              checked: item.task ? Boolean(item.checked) : null,
              // The task box is drawn by the list, not as a checkbox token.
              blocks: blocks(item.tokens.filter((t) => t.type !== 'checkbox')),
            })),
          },
        ];
      }
      case 'table': {
        const table = token as Tokens.Table;
        return [
          {
            kind: 'table',
            align: table.align.map((a) => a ?? null),
            header: table.header.map((cell) => inline(cell.tokens)),
            rows: table.rows.map((row) => row.map((cell) => inline(cell.tokens))),
          },
        ];
      }
      case 'blockquote':
        return [{ kind: 'quote', blocks: blocks((token as Tokens.Blockquote).tokens) }];
      case 'code':
        return [{ kind: 'code', text: (token as Tokens.Code).text }];
      case 'hr':
        return [{ kind: 'rule' }];
      case 'space':
      // A link reference definition ([1]: https://…) lives in the links that use it.
      case 'def':
        return [];
      case 'html': {
        const text = stripTags((token as Tokens.HTML).text).trim();
        return text ? [{ kind: 'paragraph', inline: plain(text) }] : [];
      }
      default: {
        const raw = 'text' in token && typeof token.text === 'string' ? token.text : token.raw;
        const text = raw.trim();
        return text ? [{ kind: 'paragraph', inline: plain(text) }] : [];
      }
    }
  });
}

/** One paragraph per line: a hard break starts the next one. */
function splitLines(nodes: MdInline[]): MdBlock[] {
  const lines: MdInline[][] = [[]];
  for (const node of nodes) {
    if (node.kind === 'break') lines.push([]);
    else lines[lines.length - 1].push(node);
  }
  return lines
    .map(trimLine)
    .filter((line) => inlineText(line).trim())
    .map((line) => ({ kind: 'paragraph', inline: line }));
}

/** Drops the spaces a line break leaves at either end of a line. */
function trimLine(line: MdInline[]): MdInline[] {
  return line.map((node, i) => {
    if (node.kind !== 'text') return node;
    let text = node.text;
    if (i === 0) text = text.replace(/^\s+/, '');
    if (i === line.length - 1) text = text.replace(/\s+$/, '');
    return { kind: 'text', text };
  });
}

function inline(tokens: Token[] | undefined): MdInline[] {
  if (!tokens) return [];
  return merge(
    tokens.flatMap((token): MdInline[] => {
      switch (token.type) {
        case 'strong':
          return [{ kind: 'strong', children: inline((token as Tokens.Strong).tokens) }];
        case 'em':
          return [{ kind: 'em', children: inline((token as Tokens.Em).tokens) }];
        case 'del':
          return [{ kind: 'del', children: inline((token as Tokens.Del).tokens) }];
        case 'codespan':
          return [{ kind: 'code', text: unescape((token as Tokens.Codespan).text) }];
        case 'br':
          return [{ kind: 'break' }];
        case 'link': {
          const link = token as Tokens.Link;
          const children = inline(link.tokens);
          return SAFE_LINK.test(link.href)
            ? [{ kind: 'link', href: link.href, children }]
            : children;
        }
        case 'image': {
          // No pictures from the web in an answer: its description stands in.
          const alt = (token as Tokens.Image).text;
          return alt ? plain(alt) : [];
        }
        case 'html':
          return plain(stripTags((token as Tokens.Tag).text));
        case 'text': {
          const text = token as Tokens.Text;
          return text.tokens ? inline(text.tokens) : plain(unescape(text.text));
        }
        case 'escape':
          return plain((token as Tokens.Escape).text);
        default:
          return 'text' in token && typeof token.text === 'string' ? plain(token.text) : [];
      }
    }),
  );
}

function plain(text: string): MdInline[] {
  return text ? [{ kind: 'text', text }] : [];
}

/** Joins neighbouring text nodes, so figures split across them are still found. */
function merge(nodes: MdInline[]): MdInline[] {
  const out: MdInline[] = [];
  for (const node of nodes) {
    const prev = out[out.length - 1];
    if (node.kind === 'text' && prev?.kind === 'text') {
      out[out.length - 1] = { kind: 'text', text: prev.text + node.text };
    } else if (node.kind !== 'text' || node.text) {
      out.push(node);
    }
  }
  return out;
}

function stripTags(html: string): string {
  return html.replace(/<\/?[a-z][^>]*>/gi, '');
}

/** The lexer leaves HTML entities in text; the answer shows the characters. */
function unescape(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}
