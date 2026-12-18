// Portfolio content. Add a project, an experience or a skill here — the sections only render it.
// Text shown to visitors is written in both languages ({ fr, en }).

export type Localized = { fr: string; en: string };

// Section ids, in page order — drive the navbar and the active-section highlight
export const NAV_LINKS = ['about', 'projects', 'method', 'experience', 'skills', 'certifications', 'contact'] as const;

export const CASE_STUDY_DATATOUR = '#/etude-de-cas/data-tour-2026';

export const EMAIL = 'falibetasoro@gmail.com';
export const PHONE = '+225 0779316205';
export const LOCATION = "Abidjan, Côte d'Ivoire";
export const GITHUB_URL = 'https://github.com/donsfak';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/falibeta-soro-8678b62a1/';

// Results band under the hero. Every figure comes from a measured result
// shown elsewhere on the site (case study, project, certificate).
export const KEY_FIGURES: { value: Localized; sup?: Localized; label: Localized }[] = [
  { value: { fr: '1', en: '1' }, sup: { fr: 're', en: 'st' }, label: { fr: 'place nationale au Data Tour 2026, avec l’équipe OUTLIERS', en: 'national rank at Data Tour 2026, with team OUTLIERS' } },
  { value: { fr: '1,3 M', en: '1.3M' }, label: { fr: 'transactions Mobile Money (environ) analysées pour détecter la fraude', en: 'Mobile Money transactions (approx.) analysed for fraud detection' } },
  { value: { fr: '4,6×', en: '4.6×' },  label: { fr: 'mieux que le hasard : PR-AUC out-of-fold de 0,46 (LightGBM) contre 0,10', en: 'better than chance: out-of-fold PR-AUC of 0.46 (LightGBM) vs 0.10' } },
  { value: { fr: '0', en: '0' },        label: { fr: 'faux positif sur 109 visages inconnus avec FaceGuard', en: 'false positives on 109 unknown faces with FaceGuard' } },
];

export interface Project {
  title: Localized; description: Localized; image: string;
  /** Measured result shown with the marker on the card */
  metric?: Localized;
  screenshots?: string[]; technologies: string[]; category: 'web' | 'mobile' | 'dataScience';
  github?: string; demo?: string; caseStudy?: string;
}

export interface Experience {
  role: Localized;
  organization: string;
  period: Localized;
  kind: 'work' | 'education';
  bullets: Localized[];
  tags: string[];
}

export const EXPERIENCES: Experience[] = [
  {
    role: { fr: 'Apprenant en IA & Machine Learning', en: 'AI & Machine Learning Learner' },
    organization: 'Orange Digital Center, Abidjan',
    period: { fr: 'Juillet 2026 – En cours', en: 'July 2026 – Present' },
    kind: 'education',
    bullets: [
      { fr: 'Formation en Intelligence Artificielle & Machine Learning', en: 'Training program in Artificial Intelligence & Machine Learning' },
      { fr: 'Réalisation de projets IA / ML appliqués, de la préparation des données à l’évaluation des modèles', en: 'Applied AI / ML projects, from data preparation to model evaluation' },
    ],
    tags: ['Python', 'Machine Learning', 'Computer Vision'],
  },
  {
    role: { fr: 'GNOC IN VAS Engineer', en: 'GNOC IN VAS Engineer' },
    organization: 'Huawei Technologies',
    period: { fr: 'Juil. – Déc. 2024', en: 'Jul. – Dec. 2024' },
    kind: 'work',
    bullets: [
      { fr: 'Suivi des tickets et gestion des incidents pour assurer la continuité des services', en: 'Ticket tracking and incident management to ensure service continuity' },
      { fr: 'Gestion proactive des plaintes clients avec résolution rapide et efficace', en: 'Proactive handling of customer complaints with fast, effective resolution' },
      { fr: 'Supervision et maintenance des plateformes AMEA du Groupe Orange', en: 'Monitoring and maintenance of Orange Group AMEA platforms' },
    ],
    tags: ['Python', 'SQL', 'Excel', 'ITIL', 'Linux', 'Monitoring'],
  },
  {
    role: { fr: 'Master Mobiquité, Big Data & Systèmes', en: "Master's in Mobiquity, Big Data & Systems" },
    organization: "ESATIC et Université Côte d'Azur",
    period: { fr: '2025 – En cours', en: '2025 – Present' },
    kind: 'education',
    bullets: [
      { fr: 'Machine Learning & Intelligence Artificielle', en: 'Machine Learning & Artificial Intelligence' },
      { fr: 'Big Data : Hadoop, architectures distribuées', en: 'Big Data: Hadoop, distributed architectures' },
      { fr: 'Développement web et systèmes embarqués', en: 'Web development and embedded systems' },
    ],
    tags: ['Machine Learning', 'Big Data', 'Flutter', 'Python', 'R', 'Spark'],
  },
];

export const PROJECTS: Project[] = [
  {
    title: { fr: 'FaceGuard — Reconnaissance faciale', en: 'FaceGuard — Face Recognition' },
    description: {
      fr: "Contrôle d'accès par reconnaissance faciale en temps réel (SCRFD, ArcFace, FAISS) : 0 faux positif sur 109 inconnus, EER de 0,10 %. Plateforme web FastAPI avec enrôlement guidé et tableau de bord de présence.",
      en: 'Real-time face recognition access control (SCRFD, ArcFace, FAISS): 0 false positives on 109 unknown people, 0.10% EER. FastAPI web platform with guided enrollment and an attendance dashboard.',
    },
    metric: { fr: '0 faux positif sur 109 inconnus, EER de 0,10 %', en: '0 false positives on 109 unknown faces, 0.10% EER' },
    image: 'assets/faceguard/scanner.webp',
    screenshots: ['assets/faceguard/scanner.webp', 'assets/faceguard/tableau_de_bord.webp', 'assets/faceguard/enrolement.webp', 'assets/faceguard/personnes.webp'],
    technologies: ['Python', 'OpenCV', 'FastAPI', 'Docker', 'ArcFace', 'FAISS', 'Supabase'],
    category: 'dataScience',
    github: 'https://github.com/donsfak/FaceGuard',
    demo: 'details',
  },
  {
    title: { fr: 'Détection de Fraude Mobile Money', en: 'Mobile Money Fraud Detection' },
    description: {
      fr: "Champion national du Data Tour 2026 (Côte d'Ivoire) avec l'équipe OUTLIERS. Détection de fraude sur ~1,3 M de transactions : ensemble de 45 modèles de gradient boosting, target encoding out-of-fold et validation par extrapolation temporelle (métrique : PR-AUC).",
      en: "National champion of Data Tour 2026 (Côte d'Ivoire) with team OUTLIERS. Fraud detection on ~1.3M transactions: an ensemble of 45 gradient boosting models, out-of-fold target encoding and temporal extrapolation validation (metric: PR-AUC).",
    },
    metric: { fr: 'PR-AUC out-of-fold de 0,46 (LightGBM), contre 0,10 pour le hasard', en: 'Out-of-fold PR-AUC of 0.46 (LightGBM), against 0.10 for chance' },
    image: 'assets/case-study/courbes-pr.webp',
    technologies: ['Python', 'LightGBM', 'XGBoost', 'CatBoost'],
    category: 'dataScience',
    caseStudy: CASE_STUDY_DATATOUR,
    github: 'https://github.com/AMij0101982872/DATA_TOUR',
  },
  {
    title: { fr: 'Weather Insights', en: 'Weather Insights' },
    description: {
      fr: "Application météo Flutter complète : prévisions en temps réel, indice de qualité de l'air, indice UV, précipitations et recommandations vestimentaires intelligentes. Mode sombre et animations soignées.",
      en: 'Comprehensive Flutter weather app with real-time forecasts, air quality index, UV index, precipitation data, and smart clothing recommendations. Built with dark mode support and beautiful animations.',
    },
    image: 'assets/weather.webp',
    screenshots: ['assets/weather.webp'],
    technologies: ['Flutter', 'Firebase', 'API', 'ML'],
    category: 'mobile',
    github: 'https://github.com/donsfak/weather_insights',
    demo: 'details',
  },
  {
    title: { fr: 'To Do App', en: 'To Do App' },
    description: {
      fr: "Application de gestion de tâches en Flutter : persistance locale avec SQLite, gestion d'état avec Riverpod et une interface claire pour suivre ses tâches efficacement.",
      en: 'Feature-rich task management app built with Flutter. Implements local persistence with SQLite, state management with Riverpod, and a clean UX for efficient task tracking.',
    },
    image: 'assets/trackers_1.png',
    screenshots: ['assets/trackers_1.png', 'assets/trackers_2.png', 'assets/trackers_3.png'],
    technologies: ['Flutter', 'SQLite', 'Riverpod'],
    category: 'mobile',
    github: 'https://github.com/donsfak/Trackers_app',
    demo: 'details',
  },
];

// Skills laid out along the data pipeline, from raw data to the interface people use.
// A stage holds one or more groups; `methods` are techniques (no logo) listed under
// the library that implements them, each with a glyph of its shape.
export type MethodGlyph = 'linear' | 'logistic' | 'tree' | 'forest' | 'knn';
export interface SkillGroup { titleKey?: string; skills: string[]; methods?: { label: Localized; glyph: MethodGlyph }[] }
export interface SkillStage { id: string; titleKey: string; wide?: boolean; groups: SkillGroup[] }

export const SKILL_STAGES: SkillStage[] = [
  { id: 'data', titleKey: 'skills.stages.data', groups: [{ skills: ['Python', 'Pandas', 'R', 'Power BI', 'Tableau'] }] },
  {
    id: 'models', titleKey: 'skills.stages.models', wide: true,
    groups: [
      {
        titleKey: 'skills.groups.classic', skills: ['scikit-learn'],
        methods: [
          { label: { fr: 'Régression linéaire', en: 'Linear regression' },     glyph: 'linear' },
          { label: { fr: 'Régression logistique', en: 'Logistic regression' }, glyph: 'logistic' },
          { label: { fr: 'Arbre de décision', en: 'Decision tree' },           glyph: 'tree' },
          { label: { fr: 'Random forest', en: 'Random forest' },               glyph: 'forest' },
          { label: { fr: 'k-NN', en: 'k-NN' },                                 glyph: 'knn' },
        ],
      },
      { titleKey: 'skills.groups.boosting', skills: ['LightGBM', 'XGBoost', 'CatBoost'] },
      { titleKey: 'skills.groups.vision',   skills: ['OpenCV', 'ArcFace', 'FAISS'] },
      { titleKey: 'skills.groups.mlops',    skills: ['Optuna', 'MLflow'] },
    ],
  },
  { id: 'backend',  titleKey: 'skills.stages.backend',  groups: [{ skills: ['FastAPI', 'PostgreSQL', 'MySQL', 'SQLite', 'Supabase', 'Firebase'] }] },
  { id: 'deploy',   titleKey: 'skills.stages.deploy',   groups: [{ skills: ['Docker', 'Kubernetes', 'Git', 'Linux', 'Vercel'] }] },
  { id: 'frontend', titleKey: 'skills.stages.frontend', groups: [{ skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Flutter', 'Riverpod', 'Figma', 'Rive'] }] },
];

