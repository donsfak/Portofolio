import { useTranslation } from 'react-i18next';
import { SocialLinks } from './SocialLinks';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-rule">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="font-bold">Soro Falibeta</p>
          <p className="mt-1 text-sm text-slate">{t('footer.description')}</p>
        </div>
        <div className="flex gap-1 -ml-2 sm:ml-0">
          <SocialLinks linkClassName="icon-btn" />
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 text-2xs text-mute">
        © {new Date().getFullYear()} Soro Falibeta. {t('footer.rights')} {t('footer.builtWith')}
      </div>
    </footer>
  );
}
