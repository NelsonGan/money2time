import { spawnSync } from 'node:child_process';
import path from 'node:path';

// The cloud-sync Worker's app_help answers from a copy of the tutorials and
// free plan limits (src/mcp/product.generated.ts). The Worker's own CI has no
// apps/mobile to compare with, so the check runs here, where a tutorial or
// limit change is tested.
it("keeps the MCP server's copy of the tutorials and plan limits up to date", () => {
  const worker = path.resolve(__dirname, '../../../cloudflare/workers/cloud-sync');
  const result = spawnSync(
    process.execPath,
    ['--import', './test/resolve-ts.mjs', 'test/mcpProduct.mjs', '--check'],
    { cwd: worker, encoding: 'utf8' },
  );
  expect(result.stderr.split('\n').filter((line) => line.includes('stale'))).toEqual([]);
  expect(result.status).toBe(0);
});
