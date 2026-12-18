// Runs a script with the Node version this project needs (.nvmrc), even when
// the shell's `node` is older — e.g. a non-interactive shell that never loaded
// nvm and falls back to the system Node 18, which Vite 8 and Playwright reject.
//
//   node scripts/with-project-node.mjs <script> [args…]
//
// With a recent enough Node it runs the script in this process (no child, so
// signals reach it directly). Otherwise it re-runs it with the newest matching
// version installed by nvm, forwarding SIGINT/SIGTERM/SIGHUP so stopping the
// command never leaves an orphan server holding its port; or it stops with a
// message saying what to install. Must itself run on old Node: plain APIs only.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { constants, homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [script, ...args] = process.argv.slice(2);
if (!script) {
  console.error('Usage: node scripts/with-project-node.mjs <script> [args…]');
  process.exit(2);
}

const wanted = Number(readFileSync(new URL('../.nvmrc', import.meta.url), 'utf8').trim().replace(/^v/, '').split('.')[0]);
const current = Number(process.versions.node.split('.')[0]);
if (current >= wanted) {
  // Same process: the script sees argv as if it had been run directly
  process.argv = [process.argv[0], resolve(script), ...args];
  await import(pathToFileURL(resolve(script)).href);
} else {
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
  const node = join(dir, installed[0], 'bin', 'node');
  console.error(`Node ${process.versions.node} est trop ancien : relance avec Node ${installed[0].slice(1)} (nvm).`);

  const child = spawn(node, [script, ...args], { stdio: 'inherit' });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => child.kill(signal));
  }
  child.on('error', err => { console.error(err.message); process.exit(1); });
  child.on('exit', (code, signal) => {
    process.exit(code !== null ? code : 128 + (constants.signals[signal] || 0));
  });
}
