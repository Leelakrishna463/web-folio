// Runs Vitest from the repo's path with an upper-case drive letter. On Windows a terminal can open the repo as c:\…
// while Node resolves C:\…; Vitest then loads itself twice and every suite fails ("failed to find the current suite").
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/^[a-z]:/, (d) => d.toUpperCase());
const run = spawnSync(process.execPath, [join(root, 'node_modules/vitest/vitest.mjs'), ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
process.exit(run.status ?? 1);
