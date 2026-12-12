import { execFileSync } from 'node:child_process';
import path from 'node:path';

// The notifications Worker writes a group's push in each phone's language
// with a copy of the app's Activity strings and currency symbols
// (scripts/sync-push-messages.mjs). Run `pnpm run sync:push-messages` when
// this fails.
it("keeps the notifications Worker's copy of the push strings the same as the app's", () => {
  const root = path.resolve(__dirname, '../..');
  expect(() =>
    execFileSync(
      process.execPath,
      [
        '--disable-warning=MODULE_TYPELESS_PACKAGE_JSON',
        path.join(root, 'scripts/sync-push-messages.mjs'),
        '--check',
      ],
      { cwd: root, stdio: 'pipe' },
    ),
  ).not.toThrow();
});
