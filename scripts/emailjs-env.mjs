// Build-time guard for the contact form's EmailJS settings.
// Called from vite.config.ts on `vite build` (Vercel and CI): a wrong value
// fails the deploy with a readable message instead of shipping a form that
// errors in production. Unit-tested in tests/emailjs-env.test.mjs.

/** @typedef {{ key: string, label: string, where: string }} EmailjsVar */
// `label` carries its article so messages read naturally in French

/** @type {EmailjsVar[]} */
export const EMAILJS_VARS = [
  { key: 'VITE_EMAILJS_SERVICE_ID',  label: 'le Service ID',  where: 'EmailJS → Email Services → votre service' },
  { key: 'VITE_EMAILJS_TEMPLATE_ID', label: 'le Template ID', where: 'EmailJS → Email Templates → votre modèle → onglet Settings' },
  { key: 'VITE_EMAILJS_PUBLIC_KEY',  label: 'la Public Key',  where: 'EmailJS → Account → API keys (la valeur, pas le titre)' },
];

// EmailJS ids and keys are short tokens of letters, digits, '_' and '-'
const TOKEN = /^[A-Za-z0-9_-]{6,64}$/;
// Text copied from a label or an example instead of the real value. A label
// only counts when it is the whole value ('Public Key', 'YOUR_SERVICE_ID'), and
// example words only as a whole segment: real random ids such as
// 'service_id8x2kq' must not be rejected.
const ELLIPSIS = /…|\.\.\./;
const LABEL = /^(?:your|votre)?[\s_-]*(?:public|service|template)[\s_-]*(?:key|id)$/i;
const EXAMPLE_WORD = /(?:^|[\s_-])(?:your|votre|example|exemple)(?:[\s_-]|$)/i;
const isPlaceholder = value => ELLIPSIS.test(value) || LABEL.test(value) || EXAMPLE_WORD.test(value);

/**
 * Returns one human-readable problem per invalid variable; empty when the
 * configuration is usable. No variable at all is valid: the form then opens
 * the visitor's email app (mailto fallback).
 * @param {Record<string, string | undefined>} env
 * @returns {string[]}
 */
export function checkEmailjsEnv(env) {
  const set = EMAILJS_VARS.filter(v => (env[v.key] ?? '') !== '');
  if (set.length === 0) return [];

  const problems = [];
  for (const v of EMAILJS_VARS) {
    const raw = env[v.key] ?? '';
    const hint = `copiez ${v.label} depuis ${v.where}`;
    if (raw === '') {
      // A partial setup silently falls back to mailto: refuse it
      problems.push(`${v.key} manque alors que les autres variables EmailJS sont définies : ${hint}.`);
    } else if (raw !== raw.trim()) {
      problems.push(`${v.key} commence ou finit par un espace : supprimez-le.`);
    } else if (/^["'`].*["'`]$/.test(raw)) {
      problems.push(`${v.key} est entre guillemets : collez la valeur sans guillemets.`);
    } else if (isPlaceholder(raw)) {
      problems.push(`${v.key} vaut « ${raw} », un texte d'exemple ou un libellé : ${hint}.`);
    } else if (!TOKEN.test(raw)) {
      problems.push(`${v.key} n'a pas la forme d'un identifiant EmailJS (6 à 64 caractères : lettres, chiffres, _ ou -) : ${hint}.`);
    }
  }
  return problems;
}

/** @param {string[]} problems */
export function formatEmailjsProblems(problems) {
  return [
    'Configuration EmailJS invalide : le formulaire de contact ne pourrait pas envoyer de message.',
    ...problems.map(p => `  - ${p}`),
    'Corrigez les variables dans Vercel → Settings → Environment Variables, puis redéployez (voir README, « Contact form (EmailJS) »).',
  ].join('\n');
}
