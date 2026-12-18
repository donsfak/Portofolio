import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { checkEmailjsEnv, formatEmailjsProblems } from './scripts/emailjs-env.mjs';

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Fail the build (Vercel, CI) on an unusable EmailJS setup rather than ship
  // a contact form that errors in production. loadEnv also reads process.env.
  if (command === 'build') {
    const problems = checkEmailjsEnv(loadEnv(mode, process.cwd(), 'VITE_EMAILJS_'));
    if (problems.length) throw new Error(formatEmailjsProblems(problems));
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: 'localhost',
      port: 5173,
      open: true  // Ouvre le navigateur automatiquement
    }
  };
});
