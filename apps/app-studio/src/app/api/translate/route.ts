import { NextRequest, NextResponse } from 'next/server';
import { localOnly } from '@/app/api/_guard';
import { type AppCopy, translateCopy } from './translate';

// Verbose language names used in the prompt for better translation quality
const LANGUAGE_NAMES: Record<string, string> = {
  'zh':    'Simplified Chinese (Mainland China)',
  'de':    'German',
  'fr':    'French (France)',
  'es':    'Spanish (Spain)',
  'pt':    'Brazilian Portuguese',
  'it':    'Italian',
  'nl':    'Dutch',
  'ru':    'Russian',
  'ja':    'Japanese',
  'ko':    'Korean',
  'hi':    'Hindi',
  'id':    'Indonesian (Bahasa Indonesia)',
  'tr':    'Turkish',
  'vi':    'Vietnamese',
  'th':    'Thai',
  'pl':    'Polish',
  'uk':    'Ukrainian',
  'sv':    'Swedish',
  'nb':    'Norwegian Bokmål',
  'da':    'Danish',
  'fi':    'Finnish',
  'el':    'Greek',
  'cs':    'Czech',
  'ro':    'Romanian',
};

export async function POST(req: NextRequest) {
  const refused = localOnly(req);
  if (refused) return refused;
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'OPENROUTER_API_KEY not set in .env.local' }, { status: 503 });
  }

  const { english, locale } = await req.json() as { english: AppCopy; locale: string };
  const language = LANGUAGE_NAMES[locale];
  if (!language) {
    return NextResponse.json({ error: `No language mapping for locale: ${locale}` }, { status: 400 });
  }

  const translated = await translateCopy(apiKey, english, language, locale);
  return translated
    ? NextResponse.json(translated)
    : NextResponse.json({ error: 'Could not translate the listing.' }, { status: 502 });
}
