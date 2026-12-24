import {
  createUnlockPrompter,
  RETRY_SETTLE_MS,
  STALE_PROMPT_MS,
} from '~/features/settings/lib/unlockPrompter';

/** A prompt request the test answers by hand; `never` leaves it unanswered forever. */
function deferredAuth() {
  const calls: ((ok: boolean) => void)[] = [];
  const authenticate = jest.fn(
    () =>
      new Promise<boolean>((resolve) => {
        calls.push(resolve);
      }),
  );
  return { authenticate, answer: (index: number, ok: boolean) => calls[index]?.(ok) };
}

function setup() {
  let clock = 1_000;
  const auth = deferredAuth();
  const cancel = jest.fn(async () => true);
  const wait = jest.fn(async () => {});
  const prompter = createUnlockPrompter({
    authenticate: auth.authenticate,
    cancel,
    wait,
    now: () => clock,
  });
  return {
    prompter,
    auth,
    cancel,
    wait,
    advance: (ms: number) => {
      clock += ms;
    },
  };
}

describe('createUnlockPrompter', () => {
  it('unlocks when the prompt succeeds', async () => {
    const { prompter, auth } = setup();
    const run = prompter.run();
    expect(prompter.isAuthenticating).toBe(true);
    auth.answer(0, true);
    await expect(run).resolves.toBe(true);
    expect(prompter.isAuthenticating).toBe(false);
  });

  it('ignores an auto-prompt while a request is pending', async () => {
    const { prompter, auth, cancel } = setup();
    void prompter.run();
    await expect(prompter.run()).resolves.toBe(false);
    expect(auth.authenticate).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();
  });

  it('ignores a quick second tap on Unlock while the prompt is coming up', async () => {
    const { prompter, auth, cancel, advance } = setup();
    void prompter.run(true);
    advance(STALE_PROMPT_MS - 1);
    await expect(prompter.run(true)).resolves.toBe(false);
    expect(auth.authenticate).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();
  });

  // The bug: Android drops a request made while the app leaves the foreground
  // and never answers it, so Unlock used to do nothing until a force-close.
  it('replaces a request that never answered when Unlock is tapped', async () => {
    const { prompter, auth, cancel, wait, advance } = setup();
    void prompter.run();
    advance(STALE_PROMPT_MS);

    const retry = prompter.run(true);
    await Promise.resolve();
    expect(cancel).toHaveBeenCalledTimes(1);
    await new Promise((resolve) => setImmediate(resolve));
    expect(wait).toHaveBeenCalledWith(RETRY_SETTLE_MS);
    expect(auth.authenticate).toHaveBeenCalledTimes(2);

    auth.answer(1, true);
    await expect(retry).resolves.toBe(true);
    expect(prompter.isAuthenticating).toBe(false);
  });

  it('keeps the replacement pending when the dropped request settles late', async () => {
    const { prompter, auth, advance } = setup();
    const first = prompter.run();
    advance(STALE_PROMPT_MS);
    const retry = prompter.run(true);
    await new Promise((resolve) => setImmediate(resolve));
    expect(auth.authenticate).toHaveBeenCalledTimes(2);

    // Cancelling settles the dropped request as a failure.
    auth.answer(0, false);
    await expect(first).resolves.toBe(false);
    expect(prompter.isAuthenticating).toBe(true);

    auth.answer(1, true);
    await expect(retry).resolves.toBe(true);
    expect(prompter.isAuthenticating).toBe(false);
  });

  it('keeps the pending request when it cannot be cancelled', async () => {
    const { prompter, auth, cancel, advance } = setup();
    cancel.mockResolvedValueOnce(false);
    void prompter.run();
    advance(STALE_PROMPT_MS);
    await expect(prompter.run(true)).resolves.toBe(false);
    expect(auth.authenticate).toHaveBeenCalledTimes(1);
    expect(prompter.isAuthenticating).toBe(true);
  });

  it('keeps the pending request when cancelling throws', async () => {
    const { prompter, auth, cancel, advance } = setup();
    cancel.mockRejectedValueOnce(new Error('module gone'));
    void prompter.run();
    advance(STALE_PROMPT_MS);
    await expect(prompter.run(true)).resolves.toBe(false);
    expect(auth.authenticate).toHaveBeenCalledTimes(1);
    // A later tap can still try again.
    const retry = prompter.run(true);
    await new Promise((resolve) => setImmediate(resolve));
    expect(auth.authenticate).toHaveBeenCalledTimes(2);
    auth.answer(1, true);
    await expect(retry).resolves.toBe(true);
  });

  it('treats a prompt that throws as a failed unlock', async () => {
    const prompter = createUnlockPrompter({
      authenticate: async () => {
        throw new Error('no activity');
      },
      cancel: async () => true,
    });
    await expect(prompter.run()).resolves.toBe(false);
    expect(prompter.isAuthenticating).toBe(false);
  });
});
