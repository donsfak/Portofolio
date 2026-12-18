// Runs a script with the Node version this project needs (.nvmrc), even when
// the shell's `node` is older — e.g. a non-interactive shell that never loaded
// nvm and falls back to the system Node 18, which Vite 8 and Playwright reject.
//
//   node scripts/with-project-node.mjs <script> [args…]
//
// With a recent enough Node it simply runs the script. Otherwise it re-runs it
// with the newest matching version installed by nvm, or stops with a message
// saying what to install. Must itself run on old Node: plain APIs only.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const [script, ...args] = process.argv.slice(2);
if (!script) {
  console.error('Usage: node scripts/with-project-node.mjs <script> [args…]');
  process.exit(2);
}

const wanted = Number(readFileSync(new URL('../.nvmrc', import.meta.url), 'utf8').trim().replace(/^v/, '').split('.')[0]);
const current = Number(process.versions.node.split('.')[0]);
let node = process.execPath;

if (current < wanted) {
  const dir = join(process.env.NVM_DIR || join(homedir(), '.nvm'), 'versions', 'node');
  const parse = v => v.replace(/^v/, '').split('.').map(Number);
  const installed = existsSync(dir)
    ? readdirSync(dir).filter(v => /^v\d+\.\d+\.\d+$/.test(v) && parse(v)[0] === wanted)
    : [];
  installed.sort((a, b) => { const [x, y] = [parse(a), parse(b)]; return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; });

  if (installed.length === 0) {
    console.error(`Node ${process.versions.node} est trop ancien : ce projet demande Node ${wanted} (voir .nvmrc).`);
    console.error(`Installez-le avec :  nvm install ${wanted}   puis relancez la commande.`);
    process.exit(1);
  }
  node = join(dir, installed[0], 'bin', 'node');
  console.error(`Node ${process.versions.node} est trop ancien : relance avec Node ${installed[0].slice(1)} (nvm).`);
}

const result = spawnSync(node, [script, ...args], { stdio: 'inherit' });
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
