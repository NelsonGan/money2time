/** The page a question was asked from, quoted above it like a reply. */
export interface AssistantQuote {
  /** The page and its period ("Breakdown · December 2026"). */
  title: string;
  /** What the page showed ("Home · RM2,422.90 · 31%"). */
  detail?: string;
}

/** The question as the model reads it: the quoted page first, when there is one. */
export function questionWithQuote(question: string, quote?: AssistantQuote): string {
  if (!quote) return question;
  return `[Asked from ${quote.title}${quote.detail ? `: ${quote.detail}` : ''}]\n${question}`;
}
