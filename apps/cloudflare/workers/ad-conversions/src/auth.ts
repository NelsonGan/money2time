// RevenueCat sends the Authorization header value set in its webhook
// settings, unchanged, with every delivery. The Worker keeps the same value as
// the secret REVENUECAT_WEBHOOK_AUTH and compares the two in constant time.

export type AuthResult = 'ok' | 'unauthorized' | 'not_configured';

export async function checkWebhookAuth(
  header: string | null,
  secret: string | undefined,
): Promise<AuthResult> {
  const expected = secret?.trim();
  // Without the secret every request is refused: an open relay would let
  // anyone send purchases to TikTok in our name.
  if (!expected) return 'not_configured';
  if (!header) return 'unauthorized';
  return (await sameText(header.trim(), expected)) ? 'ok' : 'unauthorized';
}

// Hashing both sides first gives equal-length inputs, so the comparison takes
// the same time whatever the header holds.
async function sameText(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const x = new Uint8Array(left);
  const y = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
