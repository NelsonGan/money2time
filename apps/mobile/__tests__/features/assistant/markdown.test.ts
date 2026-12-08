import { inlineText, type MdBlock, parseMarkdown } from '~/features/assistant/answer/markdown';
import { parseAnswer } from '~/features/assistant/answer/parse';

/** Blocks with their inline content flattened to text, for short expectations. */
function outline(blocks: MdBlock[]): unknown[] {
  return blocks.map((block) => {
    switch (block.kind) {
      case 'paragraph':
        return ['p', inlineText(block.inline)];
      case 'heading':
        return [`h${block.level}`, inlineText(block.inline)];
      case 'list':
        return [
          block.ordered ? `ol@${block.start}` : 'ul',
          block.items.map((item) => [item.checked, ...outline(item.blocks)]),
        ];
      case 'table':
        return [
          'table',
          block.align,
          block.header.map(inlineText),
          block.rows.map((row) => row.map(inlineText)),
        ];
      case 'quote':
        return ['quote', outline(block.blocks)];
      case 'code':
        return ['code', block.text];
      default:
        return [block.kind];
    }
  });
}

describe('Assistant Markdown', () => {
  it('reads a table written straight after a line of text, with bold cells', () => {
    const blocks = parseMarkdown(
      [
        'You need **$834** a month.',
        '| Month | Target | Total |',
        '|---|:---:|---:|',
        '| Jan | **$834** | $834 |',
        '| Feb | $834 | $1,668 |',
      ].join('\n'),
    );
    expect(outline(blocks)).toEqual([
      ['p', 'You need $834 a month.'],
      [
        'table',
        [null, 'center', 'right'],
        ['Month', 'Target', 'Total'],
        [
          ['Jan', '$834', '$834'],
          ['Feb', '$834', '$1,668'],
        ],
      ],
    ]);
    const table = blocks[1] as Extract<MdBlock, { kind: 'table' }>;
    expect(table.rows[0][1]).toEqual([
      { kind: 'strong', children: [{ kind: 'text', text: '$834' }] },
    ]);
  });

  it('keeps one paragraph per line, so the headline stays on its own', () => {
    expect(outline(parseMarkdown('Spent **RM2,610** on food.\nMostly lunches.'))).toEqual([
      ['p', 'Spent RM2,610 on food.'],
      ['p', 'Mostly lunches.'],
    ]);
  });

  it('reads lists: bullets, numbers from their start, task boxes and nesting', () => {
    expect(
      outline(
        parseMarkdown('- one\n- two\n  - inner\n\n3. three\n4. four\n\n- [x] paid\n- [ ] due'),
      ),
    ).toEqual([
      [
        'ul',
        [
          [null, ['p', 'one']],
          [null, ['p', 'two'], ['ul', [[null, ['p', 'inner']]]]],
        ],
      ],
      [
        'ol@3',
        [
          [null, ['p', 'three']],
          [null, ['p', 'four']],
        ],
      ],
      [
        'ul',
        [
          [true, ['p', 'paid']],
          [false, ['p', 'due']],
        ],
      ],
    ]);
  });

  it('reads headings, quotes, code blocks and rules', () => {
    expect(
      outline(
        parseMarkdown('## Plan\n\n> Pay the card first\n\n```\nRM 1,200\n```\n\n---\n\nDone'),
      ),
    ).toEqual([
      ['h2', 'Plan'],
      ['quote', [['p', 'Pay the card first']]],
      ['code', 'RM 1,200'],
      ['rule'],
      ['p', 'Done'],
    ]);
  });

  it('reads inline styles, and opens only web, mail and phone links', () => {
    const [block] = parseMarkdown(
      'A *b* ~~c~~ `d & e` [site](https://example.com) [x](javascript:alert(1)) &amp; f',
    );
    expect(block.kind).toBe('paragraph');
    const inline = (block as Extract<MdBlock, { kind: 'paragraph' }>).inline;
    expect(inline.map((node) => node.kind)).toEqual([
      'text',
      'em',
      'text',
      'del',
      'text',
      'code',
      'text',
      'link',
      'text',
    ]);
    expect(inline[5]).toEqual({ kind: 'code', text: 'd & e' });
    expect(inline[7]).toMatchObject({ kind: 'link', href: 'https://example.com' });
    // The unsafe link is left as its words, and the entity as its character.
    expect(inlineText(inline)).toBe('A b c d & e site x & f');
  });

  it('shows raw HTML and images as their text', () => {
    expect(
      outline(parseMarkdown('<div>Total</div>\n\n![a receipt](https://x/y.png) here')),
    ).toEqual([
      ['p', 'Total'],
      ['p', 'a receipt here'],
    ]);
  });

  it('keeps autolinks through the answer parser, and drops link definitions', () => {
    const [part] = parseAnswer('Visit <https://example.com> or <help@example.com>').parts;
    expect(part).toEqual({
      kind: 'text',
      text: 'Visit <https://example.com> or <help@example.com>',
    });
    const [block] = parseMarkdown('Visit <https://example.com> or <help@example.com>');
    const inline = (block as Extract<MdBlock, { kind: 'paragraph' }>).inline;
    expect(inline.filter((node) => node.kind === 'link')).toMatchObject([
      { href: 'https://example.com' },
      { href: 'mailto:help@example.com' },
    ]);
    expect(outline(parseMarkdown('See [the site][1].\n\n[1]: https://example.com'))).toEqual([
      ['p', 'See the site.'],
    ]);
  });

  it('keeps a code block the model wrote as code, between the prose', () => {
    const { parts } = parseAnswer('Use this formula:\n```\nsave = income - spend\n```\nDone.');
    expect(
      parts.map((part) => (part.kind === 'text' ? outline(parseMarkdown(part.text)) : part.kind)),
    ).toEqual([
      [['p', 'Use this formula:']],
      [['code', 'save = income - spend']],
      [['p', 'Done.']],
    ]);
  });
});
