import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function runAudit(run) {
  for (let attempt = 1; ; attempt++) {
    const { status, stderr, signal, error } = run();
    if (error) throw error;
    if (stderr) process.stderr.write(stderr);
    if (status === 0) return;
    const missingTrace = /^Runtime error encountered: .*\(NO_NAVSTART\)$/.test(stderr?.trim());
    if (status !== 1 || attempt >= 3 || !missingTrace) {
      throw new Error(stderr || signal || `Lighthouse exited with status ${status}`);
    }
    console.warn(`Missing navigation trace. Retrying this audit (${attempt + 1}/3).`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runAudit(() => spawnSync('npx', ['--yes', 'lighthouse@13.9.1', ...process.argv.slice(2)], {
    encoding: 'utf8',
    stdio: ['ignore', 'inherit', 'pipe'],
  }));
}
