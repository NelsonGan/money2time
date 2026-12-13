// Photos and PDFs attached to an Assistant question: the Worker checks them,
// hands them to the model in OpenRouter's format, and lets PDFs reach a
// non-Claude backup as text.
const model = require('../../../cloudflare/workers/receipt-scanner/src/assistant/model');
const worker = require('../../../cloudflare/workers/receipt-scanner/src/index').default;

const IMAGE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
const PDF = 'JVBERi0xLjcKJcfsj6IKMSAwIG9iago8PA==';

const question = (blocks: object[]) => [{ role: 'user', content: blocks }];

describe('toChatMessages', () => {
  it('keeps the files between the context and the question', () => {
    const [message] = model.toChatMessages(
      question([
        { type: 'text', text: '<context/>' },
        { type: 'image', media_type: 'image/jpeg', data: IMAGE },
        { type: 'document', media_type: 'application/pdf', data: PDF, name: 'nov.pdf' },
        { type: 'text', text: 'What is this?' },
      ]),
    );
    expect(message.role).toBe('user');
    expect(message.content).toEqual([
      { type: 'text', text: '<context/>' },
      { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${IMAGE}` } },
      {
        type: 'file',
        file: { filename: 'nov.pdf', file_data: `data:application/pdf;base64,${PDF}` },
      },
      { type: 'text', text: 'What is this?' },
    ]);
  });

  it('asks OpenRouter for the text of a PDF for a model that is not Claude', () => {
    const messages = question([
      { type: 'document', media_type: 'application/pdf', data: PDF },
      { type: 'text', text: 'Sum it up' },
    ]);
    const options = { system: 's', tools: [], messages, maxTokens: 100, reasoning: 'off' };
    expect(
      model.chatRequest({ ...options, model: 'qwen/qwen3.7-flash', anthropic: false }).plugins,
    ).toEqual([{ id: 'file-parser', pdf: { engine: 'pdf-text' } }]);
    const claude = model.chatRequest({
      ...options,
      model: 'anthropic/claude-haiku-5.5',
      anthropic: true,
    });
    expect(claude.plugins).toBeUndefined();
    expect(claude.provider).toEqual({
      order: ['anthropic'],
      allow_fallbacks: true,
      data_collection: 'deny',
    });
  });
});

describe('POST /assistant with files', () => {
  const env = { MONEY2TIME_REQUEST_SIGNING_KEY: 'k' };
  const send = (blocks: object[]) =>
    worker.fetch(
      new Request('https://scanner.test/assistant', {
        method: 'POST',
        body: JSON.stringify({
          appUserId: 'user-1',
          questionId: 'question-123',
          messages: question(blocks),
          toolset: 2,
          capabilities: ['read'],
        }),
      }),
      env,
      { waitUntil: () => {} },
    );

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('takes a photo and a PDF (and then checks who is asking)', async () => {
    const response = await send([
      { type: 'image', media_type: 'image/jpeg', data: IMAGE },
      { type: 'document', media_type: 'application/pdf', data: PDF, name: 'a.pdf' },
      { type: 'text', text: 'What is this?' },
    ]);
    expect(response.status).toBe(401);
  });

  it('refuses a file of another type, and more files than a conversation may carry', async () => {
    const zip = await send([
      { type: 'document', media_type: 'application/zip', data: PDF },
      { type: 'text', text: '?' },
    ]);
    expect(zip.status).toBe(400);
    const many = await send([
      ...Array.from({ length: 7 }, () => ({
        type: 'image',
        media_type: 'image/jpeg',
        data: IMAGE,
      })),
      { type: 'text', text: '?' },
    ]);
    expect(many.status).toBe(413);
  });

  it("refuses a PDF over the app's 5 MB, and cuts a long file name rather than refusing it", async () => {
    const big = await send([
      { type: 'document', media_type: 'application/pdf', data: PDF + 'A'.repeat(7_000_000) },
      { type: 'text', text: '?' },
    ]);
    expect(big.status).toBe(413);
    const named = await send([
      {
        type: 'document',
        media_type: 'application/pdf',
        data: PDF,
        name: `${'n'.repeat(300)}.pdf`,
      },
      { type: 'text', text: '?' },
    ]);
    // Past the checks: only the signature is missing.
    expect(named.status).toBe(401);
  });

  it('holds everything but the files to the usual size', async () => {
    const big = await send([
      { type: 'image', media_type: 'image/jpeg', data: IMAGE + 'A'.repeat(1_000_000) },
      { type: 'text', text: 'What is this?' },
    ]);
    expect(big.status).toBe(401);
    const long = await send([
      { type: 'text', text: 'x'.repeat(19_000) },
      ...Array.from({ length: 10 }, () => ({ type: 'text', text: 'y'.repeat(19_000) })),
    ]);
    expect(long.status).toBe(413);
  });
});
