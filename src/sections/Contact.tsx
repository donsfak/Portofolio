import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, CheckCircle2, Copy, Loader2, Mail } from 'lucide-react';
import { EMAIL, GITHUB_URL, LINKEDIN_URL, LOCATION, PHONE } from '../data/portfolio';

// ─── EmailJS config ────────────────────────────────────────────────────────────
// Create a free account at emailjs.com, then set these in a .env file.
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID  || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY  || '';
function canLoadEmailJS() {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) return false;
  // The SDK reads this property during module initialization. Some privacy
  // settings throw even on access, before the SDK can send a request.
  try { return Boolean(window.localStorage); } catch { return false; }
}
const EMAILJS_READY = canLoadEmailJS();

// Browser-side duplicate protection only. Never persist the form contents.
const RETRY_KEY = 'portfolio-contact-retry-at';
const MAX_DELAY = 60_000;

function readRetryAt() {
  try {
    const value = Number(localStorage.getItem(RETRY_KEY));
    return value > 0 && value <= Date.now() + MAX_DELAY ? value : 0;
  } catch { return 0; }
}

// ─── Validation ────────────────────────────────────────────────────────────────
const FIELDS = ['from_name', 'from_email', 'subject', 'message'] as const;
type Field = (typeof FIELDS)[number];
type Errors = Partial<Record<Field, string>>; // value = i18n key under contact.form.errors

const MESSAGE_MIN = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(field: Field, raw: string): string | undefined {
  const value = raw.trim();
  switch (field) {
    case 'from_name':  return value ? undefined : 'nameRequired';
    case 'from_email': return !value ? 'emailRequired' : EMAIL_RE.test(value) ? undefined : 'emailInvalid';
    case 'subject':    return value ? undefined : 'subjectRequired';
    case 'message':    return !value ? 'messageRequired' : value.length < MESSAGE_MIN ? 'messageTooShort' : undefined;
  }
}

function validateForm(form: HTMLFormElement): Errors {
  const fd = new FormData(form);
  const errors: Errors = {};
  for (const f of FIELDS) {
    const e = validateField(f, String(fd.get(f) ?? ''));
    if (e) errors[f] = e;
  }
  return errors;
}

// ─── Field ─────────────────────────────────────────────────────────────────────
interface FieldProps {
  name: Field; label: string; error?: string; errorText?: string;
  children: (a11y: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode;
}

function FormField({ name, label, error, errorText, children }: FieldProps) {
  const id = `cf-${name}`;
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="form-label">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="form-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />{errorText}
        </p>
      )}
    </div>
  );
}

// ─── Section ───────────────────────────────────────────────────────────────────
export function Contact() {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  // 'mailto' = the visitor's email app was opened with a draft: nothing is sent yet
  const [formState, setFormState] = useState<'idle' | 'sending' | 'success' | 'error' | 'mailto'>('idle');
  const sending = useRef(false);
  const retryAt = useRef(0);
  const [blockedUntil, setBlockedUntil] = useState(0);

  function reserve(delay: number) {
    retryAt.current = Math.max(retryAt.current, readRetryAt(), Date.now() + delay);
    try { localStorage.setItem(RETRY_KEY, String(retryAt.current)); } catch { /* In-memory guard remains. */ }
  }

  useEffect(() => {
    if (!blockedUntil) return;
    const timer = window.setTimeout(() => setBlockedUntil(0), blockedUntil - Date.now());
    return () => window.clearTimeout(timer);
  }, [blockedUntil]);

  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);

  const errorText = (key?: string) => key && t(`contact.form.errors.${key}`, { min: MESSAGE_MIN });
  const errorCount = Object.keys(errors).length;

  // Once a field shows an error, re-check it as the visitor types so the
  // message disappears as soon as it is fixed
  const recheck = (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = e.currentTarget.name as Field;
    if (!(field in errors) && !attempted) return;
    const next = validateField(field, e.currentTarget.value);
    setErrors(prev => {
      const copy = { ...prev };
      if (next) copy[field] = next; else delete copy[field];
      return copy;
    });
  };

  // Leaving a field with a malformed value flags it; leaving it empty does not
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = e.currentTarget.name as Field;
    if (!e.currentTarget.value.trim()) return;
    const next = validateField(field, e.currentTarget.value);
    if (next) setErrors(prev => ({ ...prev, [field]: next }));
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const fd = new FormData(form);

    // Honeypot: hidden field that only bots fill in
    if ((fd.get('company') as string)?.length) {
      setFormState('success');
      return;
    }

    const found = validateForm(form);
    setAttempted(true);
    setErrors(found);
    const first = FIELDS.find(f => found[f]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    // When EmailJS is unavailable, open a draft instead.
    if (!EMAILJS_READY) {
      const subject = encodeURIComponent(`[Portfolio] ${fd.get('subject') || 'Message'}`);
      const body = encodeURIComponent(
        `From: ${fd.get('from_name')} <${fd.get('from_email')}>\n\n${fd.get('message')}`
      );
      window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`);
      // Never claim it was sent: it only leaves once the visitor sends the draft
      setFormState('mailto');
      return;
    }

    const deadline = Math.max(retryAt.current, readRetryAt());
    if (deadline > Date.now()) {
      setBlockedUntil(deadline);
      setFormState('idle');
      return;
    }

    sending.current = true;
    setBlockedUntil(0);
    setFormState('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      reserve(10_000);
      await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
      reserve(30_000);
      setFormState('success');
      form.reset();
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'status' in error && error.status === 429) {
        reserve(MAX_DELAY);
        setBlockedUntil(retryAt.current);
        setFormState('idle');
      } else {
        setFormState('error');
      }
    } finally {
      sending.current = false;
    }
  };

  const reset = () => { setFormState('idle'); setErrors({}); setAttempted(false); };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard blocked: the address stays visible to copy by hand */ }
  };
  const fieldProps = { onInput: recheck, onBlur };

  return (
    <section id="contact" className="band-marker">
      <div className="section-container">
        <div className="grid lg:grid-cols-12 gap-10 md:gap-8">
          <div className="lg:col-span-5">
            <h2 className="mb-6 uppercase font-bold tracking-widest text-sm">{t('contact.title')}</h2>
            <p className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight max-w-[18ch]">{t('contact.subtitle')}</p>
            <p className="mt-4 text-body text-slate max-w-[45ch]">{t('contact.description')}</p>

            <dl className="mt-8 divide-y divide-rule border-y border-rule text-sm">
              {[
                { term: t('contact.form.email'), value: EMAIL,    href: `mailto:${EMAIL}` },
                { term: t('contact.phone'),     value: PHONE,    href: `tel:${PHONE.replace(/\s+/g, '')}` },
                { term: t('about.location'),    value: LOCATION },
                { term: 'LinkedIn',             value: 'falibeta-soro', href: LINKEDIN_URL },
                { term: 'GitHub',               value: 'donsfak',       href: GITHUB_URL },
              ].map(({ term, value, href }) => (
                <div key={term} className="py-3 grid grid-cols-[6.5rem_1fr] gap-4">
                  <dt className="text-mute">{term}</dt>
                  <dd className="font-medium min-w-0 break-words">
                    {href
                      ? <a href={href} className="text-link" {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{value}</a>
                      : value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7">
            {formState === 'success' ? (
              <div role="status" className="panel border-0 p-8 md:p-10 shadow-xl">
                <CheckCircle2 className="w-8 h-8 text-success" aria-hidden="true" />
                <h3 className="mt-4 text-2xl font-bold tracking-tight">{t('contact.successTitle')}</h3>
                <p className="mt-2 text-body text-slate">{t('contact.successDesc')}</p>
                <button onClick={reset} className="btn-secondary mt-6">{t('contact.sendAnother')}</button>
              </div>
            ) : (
              <form ref={formRef} noValidate onSubmit={handleFormSubmit} className="panel border-0 p-6 md:p-8 space-y-5 shadow-xl">
                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"
                  className="absolute opacity-0 -z-10 h-0 w-0 pointer-events-none" />

                {/* Announced once per submit attempt; the field messages carry the detail */}
                <div aria-live="polite">
                  {attempted && errorCount > 0 && (
                    <p className="flex items-start gap-2 p-3 rounded-md bg-danger-soft text-danger text-sm font-medium">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      {t('contact.form.errors.summary', { count: errorCount })}
                    </p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <FormField name="from_name" label={t('contact.form.name')} error={errors.from_name} errorText={errorText(errors.from_name)}>
                    {a11y => <input type="text" name="from_name" autoComplete="name" className="form-input" placeholder={t('contact.form.namePlaceholder')} maxLength={100} required {...a11y} {...fieldProps} />}
                  </FormField>
                  <FormField name="from_email" label={t('contact.form.email')} error={errors.from_email} errorText={errorText(errors.from_email)}>
                    {a11y => <input type="email" name="from_email" autoComplete="email" inputMode="email" className="form-input" placeholder={t('contact.form.emailPlaceholder')} maxLength={150} required {...a11y} {...fieldProps} />}
                  </FormField>
                </div>

                <FormField name="subject" label={t('contact.form.subject')} error={errors.subject} errorText={errorText(errors.subject)}>
                  {a11y => <input type="text" name="subject" className="form-input" placeholder={t('contact.form.subjectPlaceholder')} maxLength={150} required {...a11y} {...fieldProps} />}
                </FormField>

                <FormField name="message" label={t('contact.form.message')} error={errors.message} errorText={errorText(errors.message)}>
                  {a11y => <textarea name="message" className="form-textarea" rows={6} placeholder={t('contact.form.messagePlaceholder')} minLength={MESSAGE_MIN} maxLength={3000} required {...a11y} {...fieldProps} />}
                </FormField>

                {/* Always mounted so screen readers announce the text when it appears */}
                <div role="status">
                  {formState === 'mailto' && (
                    <div className="p-4 rounded-md border-2 border-ink bg-paper">
                      <p className="flex items-start gap-2 font-semibold">
                        <Mail className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />{t('contact.mailtoTitle')}
                      </p>
                      <p className="mt-1 text-sm text-slate">{t('contact.mailtoDesc')}</p>
                      <p className="mt-3 text-sm text-slate">
                        {t('contact.mailtoFallback')}{' '}
                        <a href={`mailto:${EMAIL}`} className="text-link font-semibold text-ink">{EMAIL}</a>
                      </p>
                      <button type="button" onClick={copyEmail} className="action-link mt-3">
                        {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                        {copied ? t('contact.copied') : t('contact.copy')}
                      </button>
                    </div>
                  )}
                </div>

                {blockedUntil > 0 && (
                  <p role="alert" className="p-3 rounded-md bg-danger-soft text-danger text-sm">
                    {t('contact.rateLimited', { email: EMAIL })}
                  </p>
                )}

                {formState === 'error' && (
                  <p role="alert" className="flex items-start gap-2 p-3 rounded-md bg-danger-soft text-danger text-sm">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    {t('contact.errorDesc', { email: EMAIL })}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button type="submit" disabled={formState === 'sending' || blockedUntil > 0} className="btn-primary">
                    {formState === 'sending' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    {formState === 'sending' ? t('contact.form.sending') : EMAILJS_READY ? t('contact.form.send') : t('contact.form.openMail')}
                  </button>
                  <p className="text-sm text-mute">
                    {EMAILJS_READY ? t('contact.privacy') : t('contact.mailtoNote')}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
