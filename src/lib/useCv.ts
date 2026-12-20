import { useTranslation } from 'react-i18next';

/** Only the localized Portfolio PDF is public. */
export function useCv() {
  const { i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? '_EN' : '';
  const download = `CV_Falibeta_Soro${lang}.pdf`;
  return { href: `/assets/${download}`, download };
}
