import { AssistantConversation } from '~/features/assistant/agent/loop';
import type { StepRequest, StepResponse } from '~/features/assistant/agent/protocol';
import { demoAssistantData } from '~/features/assistant/dev/demoAssistantData';
import {
  type ChatAttachment,
  countPdfPages,
  formatFileSize,
  isEncryptedPdf,
  MAX_PDF_BYTES,
  MAX_PDF_PAGES,
  pdfProblem,
} from '~/features/assistant/lib/attachmentRules';

const bytes = (text: string) => Uint8Array.from([...text].map((char) => char.charCodeAt(0)));

function pdf(pages: number, extra = '') {
  const objects = Array.from(
    { length: pages },
    (_, i) => `${i + 3} 0 obj\n<< /Type /Page /Parent 2 0 R >>\nendobj\n`,
  ).join('');
  return bytes(
    `%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<</Type/Pages/Count ${pages}>>\nendobj\n${objects}trailer\n<< /Root 1 0 R ${extra}>>\n%%EOF`,
  );
}

describe('PDF checks', () => {
  it('counts pages, not the page tree', () => {
    expect(countPdfPages(pdf(3))).toBe(3);
    expect(countPdfPages(bytes('%PDF-1.4\n<</Type/Page/MediaBox[0 0 1 1]>>'))).toBe(1);
    expect(countPdfPages(bytes('%PDF-1.4\n<</Type /Pages /Count 4>>'))).toBe(0);
  });

  it('finds a password-protected PDF by its /Encrypt entry', () => {
    expect(isEncryptedPdf(pdf(1, '/Encrypt 9 0 R '))).toBe(true);
    expect(isEncryptedPdf(pdf(1))).toBe(false);
    expect(pdfProblem(pdf(1, '/Encrypt 9 0 R '))).toBe('locked');
  });

  it('takes a short, open PDF and refuses the rest', () => {
    expect(pdfProblem(pdf(2))).toBeNull();
    expect(pdfProblem(bytes('PK\u0003\u0004 not a pdf'))).toBe('unreadable');
    expect(pdfProblem(pdf(MAX_PDF_PAGES + 1))).toBe('too_many_pages');
    const big = new Uint8Array(MAX_PDF_BYTES + 1);
    big.set(bytes('%PDF-1.7\n'));
    expect(pdfProblem(big)).toBe('too_large');
  });

  it('formats sizes', () => {
    expect(formatFileSize(1536 * 1024)).toBe('1.5 MB');
    expect(formatFileSize(300)).toBe('1 KB');
  });
});

describe('AssistantConversation with attachments', () => {
  const { data } = demoAssistantData('malaysia', '2026-12-07');
  const file = (id: string, size: number): ChatAttachment => ({
    id,
    kind: 'pdf',
    name: `${id}.pdf`,
    mime: 'application/pdf',
    uri: `file:///tmp/${id}.pdf`,
    path: `assistant-chats/files/c/${id}.pdf`,
    size,
  });
  function answering() {
    const requests: StepRequest[] = [];
    const transport = async (request: StepRequest): Promise<StepResponse> => {
      requests.push(JSON.parse(JSON.stringify(request)));
      return { content: [{ type: 'text', text: 'Answer' }], stopReason: 'end_turn' };
    };
    return { requests, chat: new AssistantConversation(transport, () => data) };
  }

  it('sends the files between the context and the question', async () => {
    const { requests, chat } = answering();
    await chat.ask('What is this?', {
      context: '<context>x</context>',
      attachments: [file('a', 1000)],
    });
    expect(requests[0].messages[0].content.map((block) => block.type)).toEqual([
      'text',
      'attachment',
      'text',
    ]);
  });

  it('keeps earlier files while they are small, and the context in front after a cut', async () => {
    const { requests, chat } = answering();
    await chat.ask('Q1', { context: '<context>x</context>', attachments: [file('a', 1000)] });
    await chat.ask('Q2');
    expect(JSON.stringify(requests[1].messages)).toContain('"a.pdf"');
    // Earlier and new files over one question's budget: the history goes, files and all.
    await chat.ask('Q3', { attachments: [file('b', 10 * 1024 * 1024 - 500)] });
    const last = requests.at(-1)!.messages;
    expect(JSON.stringify(last)).not.toContain('"a.pdf"');
    expect(last[0].content[0]).toEqual({ type: 'text', text: '<context>x</context>' });
    expect(last[0].content.map((block) => block.type)).toEqual(['text', 'attachment', 'text']);
  });
});
