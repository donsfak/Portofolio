// Portfolio content. Add a project, an experience or a skill here — the sections only render it.
// Text shown to visitors is written in both languages ({ fr, en }).

export type Localized = { fr: string; en: string };

// Section ids, in page order — drive the navbar and the active-section highlight
export const NAV_LINKS = ['projects', 'about', 'method', 'experience', 'skills', 'certifications', 'contact'] as const;

export const CASE_STUDY_DATATOUR = '#/etude-de-cas/data-tour-2026';

export const EMAIL = 'falibetasoro@gmail.com';
export const PHONE = '+225 0779316205';
export const LOCATION = "Abidjan, Côte d'Ivoire";
export const GITHUB_URL = 'https://github.com/donsfak';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/falibeta-soro-8678b62a1/';

// Results band under the hero. Every figure comes from a measured result
// shown elsewhere on the site (case study, project, certificate).
export const PR_AUC = { lightgbm: 0.46, baseline: 0.10 };
export const KEY_FIGURES: { id: 'rank' | 'volume' | 'score' | 'faces'; value: Localized; sup?: Localized; label: Localized }[] = [
  { id: 'rank', value: { fr: '1', en: '1' }, sup: { fr: 're', en: 'st' }, label: { fr: 'place nationale au Data Tour 2026, avec l’équipe OUTLIERS', en: 'national rank at Data Tour 2026, with team OUTLIERS' } },
  { id: 'volume', value: { fr: '1,3 M', en: '1.3M' }, label: { fr: 'transactions Mobile Money (environ) analysées pour détecter la fraude', en: 'Mobile Money transactions (approx.) analysed for fraud detection' } },
  { id: 'score', value: { fr: '4,6×', en: '4.6×' },  label: { fr: 'mieux que le hasard : PR-AUC out-of-fold de 0,46 (LightGBM) contre 0,10', en: 'better than chance: out-of-fold PR-AUC of 0.46 (LightGBM) vs 0.10' } },
  { id: 'faces', value: { fr: '0', en: '0' },        label: { fr: 'faux positif sur 109 visages inconnus avec FaceGuard', en: 'false positives on 109 unknown faces with FaceGuard' } },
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
    title: { fr: 'FaceGuard — Pointage par reconnaissance faciale', en: 'FaceGuard — Face recognition for attendance' },
    description: {
      fr: "Le scanner demande de tourner la tête avant de valider un pointage pour limiter la fraude par photo. Les pointages restent enregistrés hors connexion et se synchronisent avec Supabase au retour du réseau.",
      en: 'The scanner asks users to turn their head before checking in to help detect photo spoofing. Attendance records are saved locally and synced with Supabase when connectivity returns.',
    },
    metric: { fr: '5 personnes inscrites, 12 photos sur 12 reconnues lors d’une autre séance, aucun faux positif sur 109 visages inconnus', en: '5 enrolled participants, 12 of 12 photos recognised in a separate session, zero false positives on 109 unknown faces' },
    image: 'assets/faceguard/scanner.webp',
    screenshots: ['scanner', 'tableau_de_bord', 'enrolement', 'personnes', 'similarites'].map(name => `assets/faceguard/${name}.webp`),
    technologies: ['Python', 'ArcFace', 'FAISS', 'OpenCV', 'FastAPI', 'React', 'SQLite', 'Supabase', 'Docker'],
    category: 'dataScience',
    github: 'https://github.com/donsfak/FaceGuard',
    demo: 'details',
  },
  {
    title: { fr: 'Détection de fraude Mobile Money', en: 'Mobile Money Fraud Detection' },
    description: {
      fr: "Champion national du Data Tour 2026 (Côte d'Ivoire) avec l'équipe OUTLIERS. Détection de fraude sur ~1,3 M de transactions avec 45 modèles de gradient boosting évalués sur une période ultérieure.",
      en: "National champion of Data Tour 2026 (Côte d'Ivoire) with team OUTLIERS. Fraud detection on ~1.3M transactions using 45 gradient boosting models evaluated on a later time period.",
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
      fr: "Les prévisions suivent l’heure locale de la ville recherchée. Des graphiques interactifs et des relevés chiffrés permettent de comparer température, humidité et risque de pluie. L’application affiche aussi la qualité de l’air et l’indice UV maximal du jour.",
      en: 'Forecasts follow the local time of the selected city. Interactive charts and numerical readings let users compare temperature, humidity and rain probability. The app also shows air quality and the daily peak UV index.',
    },
    image: 'assets/weather/mobile.webp',
    screenshots: ['mobile', 'graphiques', 'analyses', 'air', 'previsions', 'profil'].map(name => `assets/weather/${name}.webp`),
    technologies: ['Flutter', 'Dart', 'Hive', 'fl_chart', 'Node.js', 'OpenWeather', 'Open-Meteo', 'Railway'],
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

