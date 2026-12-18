import { useTranslation } from 'react-i18next';

interface Certification {
  title: string;
  issuer: string;
  instructor?: string;
  date: string;
  hours?: number;
  file: string;
  verifyUrl?: string;
  tags: string[];
}

// To add a certificate: drop the PDF in public/assets/certifications/ and add an entry here.
const CERTIFICATIONS: Certification[] = [
  {
    title: "Data Tour 2026, certificat d'excellence (1ʳᵉ place nationale)",
    issuer: 'Data Afrique Hub et Fatala',
    date: '2026-07-04',
    file: '/assets/case-study/certificat-data-tour.webp',
    tags: ['Machine Learning', 'Fraud detection', 'LightGBM'],
  },
  {
    title: 'Microsoft Power BI Masterclass',
    issuer: 'Udemy',
    instructor: 'Prince Patni',
    date: '2024-05-31',
    hours: 4.5,
    file: '/assets/certifications/powerbi-masterclass.pdf',
    verifyUrl: 'https://ude.my/UC-5a81dd36-de53-423c-8732-5fc4a54e6b43',
    tags: ['Power BI', 'Data Visualization', 'DAX'],
  },
  {
    title: 'Analyse de données avec Pandas et Python',
    issuer: 'Udemy',
    instructor: 'Ing.Seif | Europe Innovation',
    date: '2024-05-21',
    hours: 5,
    file: '/assets/certifications/pandas-python-data-analysis.pdf',
    verifyUrl: 'https://ude.my/UC-a0c757a0-e0d8-442d-b464-686241a56f6c',
    tags: ['Python', 'Pandas', 'Data Analysis'],
  },
];

export function Certifications() {
  const { t, i18n } = useTranslation();

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR', {
      year: 'numeric', month: 'long',
    });

  return (
    <section id="certifications" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('certifications.title')}</h2>
      </div>

      <ul className="border-t border-rule">
        {CERTIFICATIONS.map(cert => (
          <li key={cert.file} className="grid md:grid-cols-12 gap-2 md:gap-8 py-6 border-b border-rule">
            <p className="md:col-span-3 text-sm text-mute">
              {formatDate(cert.date)}{cert.hours ? `, ${cert.hours} ${t('certifications.hours')}` : ''}
            </p>
            <div className="md:col-span-6">
              <h3 className="text-lg font-bold tracking-tight">{cert.title}</h3>
              <p className="mt-1 text-sm text-slate">{cert.instructor ? `${cert.issuer}, ${cert.instructor}` : cert.issuer}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
                {cert.tags.map(tag => <li key={tag} className="tag">{tag}</li>)}
              </ul>
            </div>
            <div className="md:col-span-3 flex md:flex-col md:items-end gap-x-5 gap-y-2 mt-2 md:mt-0">
              <a href={cert.file} target="_blank" rel="noreferrer" className="action-link">{t('certifications.view')}</a>
              {cert.verifyUrl && (
                <a href={cert.verifyUrl} target="_blank" rel="noreferrer" className="action-link">{t('certifications.verify')}</a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
