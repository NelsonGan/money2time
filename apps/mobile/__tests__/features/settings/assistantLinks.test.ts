import { Linking } from 'react-native';

import { AI_LINKS, openAssistant } from '~/features/settings/lib/assistantLinks';
import { TUTORIALS } from '~/features/tutorials/content/tutorials';

jest.mock('react-native', () => ({
  Linking: { canOpenURL: jest.fn(), openURL: jest.fn() },
}));

describe('assistant shortcuts', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(Linking.canOpenURL).mockResolvedValue(false);
    jest.mocked(Linking.openURL).mockResolvedValue(undefined);
  });

  it('lists the MCP tutorials in the same order as the assistant shortcuts', () => {
    const guides = TUTORIALS.filter((tutorial) => tutorial.assistant);
    expect(guides.map((guide) => guide.assistant)).toEqual(AI_LINKS.map((link) => link.label));
  });

  it('opens the official websites when apps are unavailable', async () => {
    for (const link of AI_LINKS) await openAssistant(link);
    expect(jest.mocked(Linking.openURL).mock.calls).toEqual([
      ['https://claude.ai'],
      ['https://chatgpt.com'],
      ['https://gemini.google.com/app'],
    ]);
  });

  it('prefers installed apps and uses the verified HTTPS link for Gemini', async () => {
    jest.mocked(Linking.canOpenURL).mockResolvedValue(true);
    for (const link of AI_LINKS) await openAssistant(link);
    expect(jest.mocked(Linking.openURL).mock.calls).toEqual([
      ['claude://'],
      ['chatgpt://'],
      ['https://gemini.google.com/app'],
    ]);
  });

  it('falls back to the website if app discovery fails', async () => {
    jest.mocked(Linking.canOpenURL).mockRejectedValue(new Error('Unavailable'));
    await openAssistant(AI_LINKS[0]);
    expect(Linking.openURL).toHaveBeenCalledWith('https://claude.ai');
  });

  it('tries the website if the installed app fails to open', async () => {
    jest.mocked(Linking.canOpenURL).mockResolvedValue(true);
    jest.mocked(Linking.openURL).mockRejectedValueOnce(new Error('Uninstalled'));
    await openAssistant(AI_LINKS[1]);
    expect(Linking.openURL).toHaveBeenLastCalledWith('https://chatgpt.com');
  });
});
