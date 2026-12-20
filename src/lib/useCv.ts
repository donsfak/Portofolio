import { useTranslation } from 'react-i18next';

/** Files generated together by npm run cv. */
export function useCv(format: 'portfolio' | 'pdf' | 'docx' = 'portfolio') {
  const { i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? '_EN' : '';
  const suffix = format === 'portfolio' ? '.pdf' : `_ATS.${format}`;
  const download = `CV_Falibeta_Soro${lang}${suffix}`;
  return { href: `/assets/${download}`, download };
}
