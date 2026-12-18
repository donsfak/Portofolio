import { useTranslation } from 'react-i18next';

// One PDF per site language; both are built from cv/ by `npm run cv`
const CV_FILES = {
  fr: '/assets/CV_Falibeta_Soro.pdf',
  en: '/assets/CV_Falibeta_Soro_EN.pdf',
} as const;

/** Props for a CV download link in the current language: `<a {...useCv()}>`. */
export function useCv() {
  const { i18n } = useTranslation();
  const href = i18n.language?.startsWith('en') ? CV_FILES.en : CV_FILES.fr;
  return { href, download: href.slice(href.lastIndexOf('/') + 1) };
}
