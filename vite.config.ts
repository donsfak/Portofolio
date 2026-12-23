import { signal } from './scripts/signal.ts';
import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { checkEmailjsEnv, formatEmailjsProblems } from './scripts/emailjs-env.mjs';

// Exercise the deployment policy in browser tests without restricting dev HMR.
const deployment = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const previewHeaders: { key: string; value: string }[] = deployment.headers[0].headers;

// Plain Vite has no serverless runtime. Keep the same response shape offline.
function serveSnapshot(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/github-stats', (_, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(readFileSync(new URL('./src/data/github-snapshot.json', import.meta.url)));
  });
}

export default defineConfig(({ command, mode }) => {
  // Fail the build (Vercel, CI) on an unusable EmailJS setup rather than ship
  // a contact form that errors in production. loadEnv also reads process.env.
  if (command === 'build') {
    const problems = checkEmailjsEnv(loadEnv(mode, process.cwd(), 'VITE_EMAILJS_'));
    if (problems.length) throw new Error(formatEmailjsProblems(problems));
  }

  return {
    plugins: [react(), tailwindcss(), {
      name: 'signal-svg',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'signal.svg', source: signal });
      },
      configureServer(server) {
        server.middlewares.use('/signal.svg', (_, res) => {
          res.setHeader('Content-Type', 'image/svg+xml');
          res.end(signal);
        });
      },
    }, {
      name: 'local-github-snapshot',
      configureServer: serveSnapshot,
      configurePreviewServer(server) {
        // Install before the snapshot middleware, which ends the response itself.
        server.middlewares.use((_, res, next) => {
          for (const { key, value } of previewHeaders) res.setHeader(key, value);
          next();
        });
        serveSnapshot(server);
      },
    }],
    server: {
      host: 'localhost',
      port: 5173,
      open: true  // Ouvre le navigateur automatiquement
    }
  };
});
