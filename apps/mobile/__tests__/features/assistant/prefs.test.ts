import { DEFAULT_ASSISTANT_PREFS, parseAssistantPrefs } from '~/features/assistant/lib/prefs';

describe('parseAssistantPrefs', () => {
  it('reads switches and the floating button height', () => {
    const prefs = parseAssistantPrefs(JSON.stringify({ fabTucked: true, fabLift: 240 }));
    expect(prefs.fabTucked).toBe(true);
    expect(prefs.fabLift).toBe(240);
    expect(prefs.floatingButton).toBe(true);
  });

  it('ignores values of the wrong type and keeps the height on screen', () => {
    expect(parseAssistantPrefs(JSON.stringify({ fabLift: 'high', fabTucked: 1 }))).toEqual(
      DEFAULT_ASSISTANT_PREFS,
    );
    expect(parseAssistantPrefs(JSON.stringify({ fabLift: -30 })).fabLift).toBe(0);
    expect(parseAssistantPrefs('{"fabLift":1e999}').fabLift).toBe(0);
  });

  it('falls back to the defaults for missing or broken settings', () => {
    expect(parseAssistantPrefs(null)).toEqual(DEFAULT_ASSISTANT_PREFS);
    expect(parseAssistantPrefs('not json')).toEqual(DEFAULT_ASSISTANT_PREFS);
  });
});
