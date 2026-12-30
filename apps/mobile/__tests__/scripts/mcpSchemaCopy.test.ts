import { spawnSync } from 'node:child_process';
import path from 'node:path';

// The cloud-sync Worker lets assistants read and write the columns listed in
// src/mcp/schema.generated.ts. The Worker's own CI has no apps/mobile to
// compare with, so the check runs here, where a migration is tested.
it("keeps the MCP server's list of synced columns up to date with the migrations", () => {
  const worker = path.resolve(__dirname, '../../../cloudflare/workers/cloud-sync');
  const { status, signal, error, stderr } = spawnSync(
    process.execPath,
    ['--import', './test/resolve-ts.mjs', 'test/mcpSchema.mjs', '--check'],
    { cwd: worker, encoding: 'utf8' },
  );
  // On a failure stderr says which command to run, or which import a migration needs stubbed.
  if (status !== 0) throw new Error(`exit ${status ?? signal ?? error}\n${stderr}`);
});
