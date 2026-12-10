import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { assistantAllowed } from '~/features/assistant/lib/rollout';
import { FEATURE_FLAGS } from '~/services/featureFlags';

jest.mock('~/features/assistant/services/assistantApi', () => ({
  isAssistantAvailable: () => true,
}));

const root = join(__dirname, '../../..');
const source = (path: string) => readFileSync(join(root, path), 'utf8');

describe('assistantAllowed', () => {
  it('reads the assistant flag', () => {
    expect(FEATURE_FLAGS.assistant).toBe('assistant');
  });

  it('shows the Assistant only for a true flag', () => {
    expect(assistantAllowed(true, false)).toBe(true);
    expect(assistantAllowed(false, false)).toBe(false);
    // A multivariate answer is not a yes.
    expect(assistantAllowed('test', false)).toBe(false);
  });

  it('keeps it hidden in a store build until flags answer', () => {
    expect(assistantAllowed(undefined, false)).toBe(false);
  });

  it('shows it in a development build without flags, but obeys a loaded flag there', () => {
    expect(assistantAllowed(undefined, true)).toBe(true);
    expect(assistantAllowed(false, true)).toBe(false);
  });
});

describe('every way into the Assistant asks the flag', () => {
  it('gates the floating button and the side rail item', () => {
    // AssistantFab (every main page, Albums, an account's page) and the rail
    // item both read useAssistantFabEnabled.
    expect(source('features/assistant/lib/fabInset.ts')).toMatch(
      /useAssistantFabEnabled[\s\S]*useAssistantAllowed\(\)/,
    );
    expect(source('features/assistant/components/AssistantFab.tsx')).toContain(
      'useAssistantFabEnabled()',
    );
  });

  it('gates the Settings tile and the Assistant pages', () => {
    const app = source('App.tsx');
    expect(app).toContain('onOpenAssistant={assistantAllowed ? openAssistantFromSettings');
    for (const screen of [
      'AssistantRouteScreen',
      'AssistantChatsRouteScreen',
      'AssistantSettingsRouteScreen',
    ]) {
      expect(app).toMatch(
        new RegExp(
          `function ${screen}\\([^)]*\\)[^{]*\\{\\s*const allowed = useCloseAssistantWhenOff`,
        ),
      );
    }
  });

  it('leaves no way in that skips it', () => {
    // isAssistantAvailable only says the service is set up; showing anything,
    // or building a page's questions, goes through useAssistantAllowed instead.
    // Only the Assistant's own code (which runs once it is open) may ask it.
    const outside = ['App.tsx', 'components', 'context', 'features', 'hooks', 'lib', 'services']
      .flatMap((dir) =>
        dir.endsWith('.tsx')
          ? [dir]
          : readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' }).map(
              (path) => `${dir}/${path}`,
            ),
      )
      .filter(
        (path) =>
          /\.tsx?$/.test(path) &&
          !path.startsWith('features/assistant/') &&
          source(path).includes('isAssistantAvailable'),
      );
    expect(outside).toEqual([]);
  });
});
