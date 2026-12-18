import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Download } from 'lucide-react';

interface CaseStudyText {
  pageTitle: string;
  back: string; label: string;
  title: ReactNode; subtitle: string; tldr: ReactNode;
  meta: { k: string; v: string }[];
  bandTitle: string;
  figures: { value: string; sup?: string; label: string }[];
  tocTitle: string; figure: string;
  contextTitle: string; context: ReactNode[];
  dataTitle: string; dataFacts: { k: string; v: string }[]; data: ReactNode[];
  approachTitle: string; pipeline: { label: string; detail: string }[];
  prAlt: string; prCaption: string;
  decisionsTitle: string; decisionsIntro: string; what: string; why: string;
  decisions: { title: string; quoi: string; pourquoi: string }[];
  resultsTitle: string; results: string[]; quote: string;
  certAlt: string; certCaption: string; teamAlt: string; teamCaption: string;
  lessonsTitle: string; lessons: string[];
  skillsTitle: string; skills: string[];
  ctaTitle: string; ctaText: string; ctaContact: string; ctaCv: string;
}

const TEXT: Record<'fr' | 'en', CaseStudyText> = {
  fr: {
    pageTitle: 'Data Tour 2026 — Étude de cas | Soro Falibeta',
    back: 'Retour au portfolio',
    label: 'Étude de cas',
    title: <>Prédire la fraude de demain</>,
    subtitle: 'Comment une validation « tournée vers le futur » a mené l\'équipe OUTLIERS à la 1ʳᵉ place nationale en détection de fraude Mobile Money.',
    tldr: <>
      Avec l'équipe <strong>OUTLIERS</strong> (3 membres), nous avons remporté la phase nationale du
      Data Tour 2026 en détectant la fraude sur <strong>~1,3 million de transactions Mobile Money</strong>.
      Le piège du challenge : le jeu de test se situait <strong>dans le futur</strong> — la validation croisée
      classique aurait donné des scores flatteurs mais trompeurs. Nous avons donc tout construit autour de
      l'<strong>extrapolation temporelle</strong> : validation multi-fenêtres, target encoding out-of-fold
      anti-fuite, et un ensemble de 45 modèles de gradient boosting.
    </>,
    meta: [
      { k: 'Compétition', v: 'Data Tour 2026, phase nationale (Côte d\'Ivoire)' },
      { k: 'Date', v: 'Juillet 2026' },
      { k: 'Équipe', v: 'OUTLIERS, 3 membres' },
      { k: 'Mon rôle', v: 'Modélisation et expérimentation' },
      { k: 'Métrique', v: 'PR-AUC (average precision)' },
    ],
    bandTitle: 'Le projet en chiffres',
    figures: [
      { value: '1', sup: 're', label: 'place au classement général de la phase nationale' },
      { value: '1,3 M', label: 'transactions Mobile Money (environ), dont ~11 % de fraude' },
      { value: '45', label: 'modèles en ensemble : LightGBM, XGBoost, CatBoost × seeds' },
      { value: '0,46', label: 'PR-AUC out-of-fold de LightGBM, contre 0,10 pour le hasard' },
    ],
    tocTitle: 'Sommaire',
    figure: 'Figure',
    contextTitle: 'Contexte et problème',
    context: [
      <>
        Le <strong>Data Tour</strong> est une compétition de data science panafricaine (la « Coupe d'Afrique
        des Nations de Science de Données »). Pour la phase nationale ivoirienne de l'édition 2026, le sujet
        était un problème très concret pour l'économie de la région : <strong>détecter les transactions
        frauduleuses sur une plateforme de Mobile Money</strong>.
      </>,
      <>
        L'enjeu métier est réel : le Mobile Money est le premier moyen de paiement électronique en Afrique de
        l'Ouest. Chaque fraude non détectée coûte de l'argent à l'opérateur et à ses clients ; chaque fausse
        alerte dégrade l'expérience d'un client légitime. Le modèle doit être précis dans les deux sens.
      </>,
      <>
        <strong>Mon rôle :</strong> modélisation & expérimentation — construction et test des modèles,
        pilotage des itérations, avec une contribution au feature engineering et à la méthodologie de validation.
      </>,
    ],
    dataTitle: 'Données et défi',
    dataFacts: [
      { k: 'Volume', v: '~1,3 M de transactions' },
      { k: 'Déséquilibre', v: '~11 % de fraude' },
      { k: 'Métrique', v: 'PR-AUC (average precision)' },
      { k: 'Particularité', v: 'Test postérieur dans le temps' },
    ],
    data: [
      <>
        <strong>Le déséquilibre de classes.</strong> Avec ~11 % de fraude, un modèle naïf peut afficher une
        accuracy élevée en se trompant sur l'essentiel. La <strong>PR-AUC</strong> se concentre sur la qualité
        du classement des cas positifs : elle récompense un modèle capable de placer les fraudes en tête de
        liste sans noyer les analystes sous les fausses alertes.
      </>,
      <>
        <strong>L'extrapolation temporelle.</strong> Le test était dans le futur par rapport à l'entraînement.
        C'est le scénario réel d'un modèle en production — on prédit toujours demain avec les données d'hier —
        mais c'est aussi un piège méthodologique : une validation qui mélange le temps surestime
        systématiquement la performance. <strong>Ce défi a dicté presque toutes nos décisions techniques.</strong>
      </>,
    ],
    approachTitle: 'Démarche',
    pipeline: [
      { label: 'Exploration et analyse temporelle', detail: 'Découverte clé : toute la fraude concentrée dans un seul type d\'opération, structure stable dans le temps.' },
      { label: 'Feature engineering', detail: 'Environ 50 variables en 7 familles : anomalies de solde, ratios, profils de comptes, vélocité, patterns connus, target encoding out-of-fold.' },
      { label: 'Modélisation en ensemble', detail: 'LightGBM (dominant), XGBoost et CatBoost, chacun sur plusieurs seeds : 45 modèles au total.' },
      { label: 'Validation par extrapolation temporelle', detail: 'Entraîner sur le passé, valider sur le futur éloigné, multi-fenêtres.' },
      { label: 'Analyse statistique du bruit', detail: 'Bootstrap du score pour distinguer les vraies améliorations du hasard.' },
    ],
    prAlt: 'Courbes précision-rappel out-of-fold des trois modèles',
    prCaption: 'Courbes précision-rappel (out-of-fold) des trois modèles de l\'ensemble face à la baseline aléatoire. Sur des classes déséquilibrées, c\'est cette courbe — pas l\'accuracy — qui révèle la capacité à classer les fraudes en tête sans multiplier les fausses alertes.',
    decisionsTitle: 'Décisions techniques clés',
    decisionsIntro: 'Pour chaque décision : le quoi, et surtout le pourquoi.',
    what: 'Ce que nous avons fait',
    why: 'Pourquoi',
    decisions: [
      {
        title: 'Valider par extrapolation temporelle, pas par validation croisée',
        quoi: 'Notre « boussole » : entraîner sur le passé, valider sur une fenêtre de futur éloigné, et répéter sur plusieurs découpages temporels (multi-fenêtres).',
        pourquoi: 'La validation croisée aléatoire mélange passé et futur : le modèle « voit » indirectement des comportements postérieurs à ceux qu\'il doit prédire, et le score devient trop optimiste. Comme le test réel était dans le futur, une CV classique nous aurait fait sélectionner les mauvais modèles avec confiance. Le multi-fenêtres ajoute une garantie : une amélioration devait être robuste sur plusieurs horizons futurs, pas sur un seul découpage chanceux.',
      },
      {
        title: 'Target encoding out-of-fold sur l\'identité des comptes',
        quoi: 'Encoder les comptes par leur taux de fraude historique, calculé out-of-fold : la valeur encodée d\'une transaction ne dépend jamais de son propre label.',
        pourquoi: 'L\'identité des comptes était le signal n°1 — mais un target encoding naïf fait fuiter le label dans les features. Le modèle paraît excellent en entraînement puis s\'effondre sur les nouvelles données. La version out-of-fold capture le vrai signal sans contamination : c\'est la différence entre exploiter une information et tricher avec.',
      },
      {
        title: 'Ensemble de 3 algorithmes + seed averaging (45 modèles)',
        quoi: 'Moyenne des prédictions de LightGBM (dominant), XGBoost et CatBoost, chacun décliné sur plusieurs seeds.',
        pourquoi: 'Chaque algorithme fait des erreurs différentes ; les moyenner annule une partie des erreurs décorrélées. Le seed averaging traite une autre source de bruit : la variance d\'entraînement. Sur un classement où quelques décimales séparent les équipes, réduire cette variance est un gain quasi gratuit — et surtout, il fiabilise la généralisation sur le test futur.',
      },
      {
        title: 'Le filet de sécurité structurel',
        quoi: 'L\'exploration a révélé que 100 % de la fraude se concentrait dans un seul type d\'opération, stable dans le temps — exploité comme contrainte.',
        pourquoi: 'En ML appliqué, une contrainte structurelle vérifiée vaut mieux qu\'une prédiction probabiliste. Ce filet borne le risque : quelle que soit la dérive du modèle sur les données futures, les transactions hors périmètre sont sûres. Les règles métier robustes et les modèles statistiques se complètent.',
      },
      {
        title: 'Mesurer le bruit avant de croire une amélioration (bootstrap)',
        quoi: 'Ré-échantillonner nos prédictions (bootstrap) pour estimer l\'incertitude du score PR-AUC, et comparer les variantes de modèles à l\'aune de cette incertitude.',
        pourquoi: 'Sur un leaderboard, garder « ce qui monte » revient souvent à courir après du bruit d\'échantillonnage — de l\'overfitting au classement public. Le bootstrap donnait un ordre de grandeur du bruit : toute amélioration inférieure à ce seuil était ignorée. Décider avec des barres d\'erreur plutôt qu\'avec des espoirs.',
      },
      {
        title: 'Reproductibilité totale du pipeline',
        quoi: 'Pipeline déterministe de bout en bout : seeds fixés partout, contrôle du threading, environnement figé.',
        pourquoi: 'Sans reproductibilité, impossible d\'attribuer une variation de score à un changement de code plutôt qu\'au hasard — donc impossible d\'itérer rationnellement. Quelques résultats non reproductibles en début de compétition ont suffi à nous convaincre d\'investir dans le déterminisme.',
      },
    ],
    resultsTitle: 'Résultats',
    results: [
      '1ʳᵉ place de la phase nationale du Data Tour 2026 (Côte d\'Ivoire), sur la métrique PR-AUC.',
      'Un score stable entre nos validations internes et le classement final — la preuve que la boussole d\'extrapolation temporelle donnait une estimation honnête.',
      'Un pipeline entièrement reproductible, du feature engineering à la soumission.',
    ],
    quote: 'Au-delà du classement, le vrai résultat est méthodologique : nous n\'avons jamais été surpris par le test final. C\'est, en pratique, la définition d\'une validation bien construite.',
    certAlt: 'Certificat d\'Excellence — 1ère place, phase nationale du Data Tour 2026',
    certCaption: 'Certificat d\'excellence : 1ʳᵉ place au classement général de la phase nationale.',
    teamAlt: 'Équipe OUTLIERS — Data Tour 2026, Côte d\'Ivoire',
    teamCaption: 'L\'équipe OUTLIERS : Ake Mobio Ivan junior, Soro Falibeta, Djibo Hamidou.',
    lessonsTitle: 'Ce que j\'ai appris',
    lessons: [
      'La validation est la décision la plus importante d\'un projet ML — avant les features, avant le modèle. Si elle ne reproduit pas les conditions réelles (ici : prédire le futur), tout le reste repose sur du sable.',
      'Les fuites de données sont silencieuses et flatteuses : le target encoding naïf améliorait nos scores d\'entraînement — c\'est précisément pour ça qu\'il était dangereux.',
      'Distinguer le signal du bruit est une compétence statistique, pas une intuition : le bootstrap nous a évité de courir après des améliorations imaginaires.',
      'L\'exploration paie : la concentration de la fraude dans un type d\'opération — un fait simple, trouvé en regardant les données — a autant compté que les 45 modèles.',
      'La reproductibilité n\'est pas un luxe d\'ingénieur : c\'est la condition pour pouvoir raisonner sur ses propres résultats.',
    ],
    skillsTitle: 'Compétences démontrées',
    skills: [
      'Machine Learning', 'Détection de fraude', 'Classes déséquilibrées', 'PR-AUC',
      'Feature Engineering', 'Target Encoding (OOF)', 'Anti-fuite de données',
      'Validation temporelle', 'LightGBM', 'XGBoost', 'CatBoost', 'Ensembling',
      'Seed Averaging', 'Bootstrap', 'Reproductibilité', 'Python', 'Travail en équipe',
    ],
    ctaTitle: 'Un problème de détection à résoudre ?',
    ctaText: 'Fraude, anomalies, vision par ordinateur : parlons de vos données et de la façon de valider un modèle qui tient en production.',
    ctaContact: 'Me contacter',
    ctaCv: 'Télécharger le CV',
  },
  en: {
    pageTitle: 'Data Tour 2026 — Case Study | Soro Falibeta',
    back: 'Back to portfolio',
    label: 'Case study',
    title: <>Predicting tomorrow's fraud</>,
    subtitle: 'How a "future-facing" validation strategy took team OUTLIERS to 1st place nationally in Mobile Money fraud detection.',
    tldr: <>
      With team <strong>OUTLIERS</strong> (3 members), we won the national round of Data Tour 2026 by
      detecting fraud across <strong>~1.3 million Mobile Money transactions</strong>. The catch: the test set
      lay <strong>in the future</strong> — standard cross-validation would have produced flattering but
      misleading scores. So we built everything around <strong>temporal extrapolation</strong>: multi-window
      validation, leak-free out-of-fold target encoding, and an ensemble of 45 gradient boosting models.
    </>,
    meta: [
      { k: 'Competition', v: 'Data Tour 2026, national round (Côte d\'Ivoire)' },
      { k: 'Date', v: 'July 2026' },
      { k: 'Team', v: 'OUTLIERS, 3 members' },
      { k: 'My role', v: 'Modelling and experimentation' },
      { k: 'Metric', v: 'PR-AUC (average precision)' },
    ],
    bandTitle: 'The project in figures',
    figures: [
      { value: '1', sup: 'st', label: 'place in the overall national ranking' },
      { value: '1.3M', label: 'Mobile Money transactions (approx.), ~11% of them fraud' },
      { value: '45', label: 'models in the ensemble: LightGBM, XGBoost, CatBoost × seeds' },
      { value: '0.46', label: 'out-of-fold PR-AUC for LightGBM, against 0.10 for chance' },
    ],
    tocTitle: 'Contents',
    figure: 'Figure',
    contextTitle: 'Context and problem',
    context: [
      <>
        The <strong>Data Tour</strong> is a pan-African data science competition (the "Africa Cup of Nations
        of Data Science"). For the 2026 Ivorian national round, the task was a very concrete problem for the
        region's economy: <strong>detecting fraudulent transactions on a Mobile Money platform</strong>.
      </>,
      <>
        The business stakes are real: Mobile Money is the leading electronic payment method in West Africa.
        Every missed fraud costs the operator and its customers money; every false alarm degrades the
        experience of a legitimate customer. The model has to be accurate both ways.
      </>,
      <>
        <strong>My role:</strong> modeling & experimentation — building and testing the models, driving the
        iterations, and contributing to feature engineering and the validation methodology.
      </>,
    ],
    dataTitle: 'Data and challenge',
    dataFacts: [
      { k: 'Volume', v: '~1.3M transactions' },
      { k: 'Imbalance', v: '~11% fraud' },
      { k: 'Metric', v: 'PR-AUC (average precision)' },
      { k: 'Twist', v: 'Test set later in time' },
    ],
    data: [
      <>
        <strong>Class imbalance.</strong> With ~11% fraud, a naive model can show high accuracy while getting
        what matters wrong. <strong>PR-AUC</strong> focuses on how well positive cases are ranked: it rewards a
        model that puts frauds at the top of the list without drowning analysts in false alarms.
      </>,
      <>
        <strong>Temporal extrapolation.</strong> The test set was in the future relative to training. That is
        the real-world scenario for a production model — you always predict tomorrow with yesterday's data —
        but it is also a methodological trap: a validation that mixes time periods systematically overestimates
        performance. <strong>This challenge drove almost every technical decision we made.</strong>
      </>,
    ],
    approachTitle: 'Approach',
    pipeline: [
      { label: 'Exploration and temporal analysis', detail: 'Key finding: all fraud concentrated in a single operation type, with a structure stable over time.' },
      { label: 'Feature engineering', detail: 'About 50 variables in 7 families: balance anomalies, ratios, account profiles, velocity, known patterns, out-of-fold target encoding.' },
      { label: 'Ensemble modelling', detail: 'LightGBM (dominant), XGBoost and CatBoost, each over several seeds: 45 models in total.' },
      { label: 'Temporal extrapolation validation', detail: 'Train on the past, validate on the distant future, across multiple windows.' },
      { label: 'Statistical noise analysis', detail: 'Bootstrapping the score to tell real improvements from chance.' },
    ],
    prAlt: 'Out-of-fold precision-recall curves of the three models',
    prCaption: 'Out-of-fold precision-recall curves of the three ensemble models against the random baseline. On imbalanced classes, this curve — not accuracy — shows the ability to rank frauds first without multiplying false alarms.',
    decisionsTitle: 'Key technical decisions',
    decisionsIntro: 'For each decision: the what, and above all the why.',
    what: 'What we did',
    why: 'Why',
    decisions: [
      {
        title: 'Validate by temporal extrapolation, not cross-validation',
        quoi: 'Our "compass": train on the past, validate on a distant future window, and repeat over several time splits (multi-window).',
        pourquoi: 'Random cross-validation mixes past and future: the model indirectly "sees" behavior that comes after what it must predict, and the score becomes too optimistic. Since the real test was in the future, standard CV would have led us to confidently pick the wrong models. Multi-window adds a guarantee: an improvement had to hold across several future horizons, not one lucky split.',
      },
      {
        title: 'Out-of-fold target encoding on account identity',
        quoi: 'Encode accounts by their historical fraud rate, computed out-of-fold: a transaction\'s encoded value never depends on its own label.',
        pourquoi: 'Account identity was the #1 signal — but naive target encoding leaks the label into the features. The model looks excellent in training, then collapses on new data. The out-of-fold version captures the real signal without contamination: the difference between using information and cheating with it.',
      },
      {
        title: 'Ensemble of 3 algorithms + seed averaging (45 models)',
        quoi: 'Average the predictions of LightGBM (dominant), XGBoost and CatBoost, each trained with several seeds.',
        pourquoi: 'Each algorithm makes different mistakes; averaging them cancels part of the uncorrelated errors. Seed averaging tackles another source of noise: training variance. On a leaderboard where a few decimals separate teams, reducing that variance is a near-free gain — and above all, it makes generalization to the future test more reliable.',
      },
      {
        title: 'The structural safety net',
        quoi: 'Exploration showed that 100% of fraud was concentrated in a single operation type, stable over time — used as a constraint.',
        pourquoi: 'In applied ML, a verified structural constraint beats a probabilistic prediction. This safety net bounds the risk: however the model drifts on future data, out-of-scope transactions are safe. Robust business rules and statistical models complement each other.',
      },
      {
        title: 'Measure the noise before trusting an improvement (bootstrap)',
        quoi: 'Resample our predictions (bootstrap) to estimate the uncertainty of the PR-AUC score, and compare model variants against that uncertainty.',
        pourquoi: 'On a leaderboard, keeping "whatever goes up" often means chasing sampling noise — overfitting to the public ranking. The bootstrap gave an order of magnitude for the noise: any improvement below that threshold was ignored. Deciding with error bars rather than hopes.',
      },
      {
        title: 'Fully reproducible pipeline',
        quoi: 'Deterministic pipeline end to end: seeds fixed everywhere, controlled threading, frozen environment.',
        pourquoi: 'Without reproducibility, you cannot attribute a score change to a code change rather than chance — so you cannot iterate rationally. A few non-reproducible results early in the competition were enough to convince us to invest in determinism.',
      },
    ],
    resultsTitle: 'Results',
    results: [
      '1st place in the national round of Data Tour 2026 (Côte d\'Ivoire), on the PR-AUC metric.',
      'A score that stayed stable between our internal validations and the final ranking — proof that the temporal extrapolation compass gave an honest estimate.',
      'A fully reproducible pipeline, from feature engineering to submission.',
    ],
    quote: 'Beyond the ranking, the real result is methodological: the final test never surprised us. In practice, that is the definition of a well-built validation.',
    certAlt: 'Certificate of Excellence — 1st place, Data Tour 2026 national round',
    certCaption: 'Certificate of excellence: 1st place in the overall national ranking.',
    teamAlt: 'Team OUTLIERS — Data Tour 2026, Côte d\'Ivoire',
    teamCaption: 'Team OUTLIERS: Ake Mobio Ivan junior, Soro Falibeta, Djibo Hamidou.',
    lessonsTitle: 'What I learned',
    lessons: [
      'Validation is the most important decision in an ML project — before features, before the model. If it does not reproduce real conditions (here: predicting the future), everything else is built on sand.',
      'Data leaks are silent and flattering: naive target encoding improved our training scores — which is exactly why it was dangerous.',
      'Telling signal from noise is a statistical skill, not an intuition: the bootstrap kept us from chasing imaginary improvements.',
      'Exploration pays off: fraud being concentrated in one operation type — a simple fact, found by looking at the data — mattered as much as the 45 models.',
      'Reproducibility is not an engineering luxury: it is the precondition for reasoning about your own results.',
    ],
    skillsTitle: 'Skills demonstrated',
    skills: [
      'Machine Learning', 'Fraud detection', 'Imbalanced classes', 'PR-AUC',
      'Feature Engineering', 'Target Encoding (OOF)', 'Leakage prevention',
      'Temporal validation', 'LightGBM', 'XGBoost', 'CatBoost', 'Ensembling',
      'Seed Averaging', 'Bootstrap', 'Reproducibility', 'Python', 'Teamwork',
    ],
    ctaTitle: 'A detection problem to solve?',
    ctaText: 'Fraud, anomalies, computer vision: let\'s talk about your data and how to validate a model that holds up in production.',
    ctaContact: 'Get in touch',
    ctaCv: 'Download CV',
  },
};

type SectionId = 'context' | 'data' | 'approach' | 'decisions' | 'results' | 'lessons';

// Defined at module level: components declared inside the page would remount on
// every state change and drop the IntersectionObserver targets.
function Figure({ n, label, src, alt, caption, white = false }: { n: number; label: string; src: string; alt: string; caption: string; white?: boolean }) {
  return (
    <figure>
      <img src={src} alt={alt} loading="lazy"
        className={`w-full rounded-lg border border-rule ${white ? 'bg-white p-2 md:p-4' : ''}`} />
      <figcaption className="mt-3 text-sm text-mute leading-relaxed">
        <span className="font-semibold text-ink">{label} {n}.</span> {caption}
      </figcaption>
    </figure>
  );
}

function Section({ id, n, title, children }: { id: SectionId; n: number; title: string; children: ReactNode }) {
  return (
    <section id={`cs-${id}`} data-cs-section className="scroll-mt-24">
      <h2 className="flex items-baseline gap-4 text-3xl md:text-4xl font-extrabold tracking-tight [font-stretch:80%] [font-variation-settings:'wdth'_80]">
        <span className="text-ink/25 tabular-nums" aria-hidden="true">{String(n).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function CaseStudyDataTour({ onBack }: { onBack: () => void }) {
  const { i18n } = useTranslation();
  const c = TEXT[i18n.language?.startsWith('en') ? 'en' : 'fr'];
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionId>('context');

  useEffect(() => {
    const previous = document.title;
    document.title = c.pageTitle;
    return () => { document.title = previous; };
  }, [c.pageTitle]);

  const sections: { id: SectionId; title: string }[] = [
    { id: 'context',   title: c.contextTitle },
    { id: 'data',      title: c.dataTitle },
    { id: 'approach',  title: c.approachTitle },
    { id: 'decisions', title: c.decisionsTitle },
    { id: 'results',   title: c.resultsTitle },
    { id: 'lessons',   title: c.lessonsTitle },
  ];

  // The page scrolls inside this overlay, not the window: observe it as the root
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id.replace('cs-', '') as SectionId); });
    }, { root, rootMargin: '-30% 0px -60% 0px' });
    root.querySelectorAll('[data-cs-section]').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Contents use buttons, not #anchors: changing the hash would close the case study
  const goTo = (id: SectionId) =>
    scroller.current?.querySelector(`#cs-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div ref={scroller} className="fixed inset-0 z-70 overflow-y-auto overscroll-contain bg-paper text-ink">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-paper/90 backdrop-blur-md border-b border-rule">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-slate hover:text-ink transition-colors">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {c.back}
          </button>
          <span className="hidden sm:block text-sm text-mute truncate">{c.label} : Data Tour 2026</span>
        </div>
      </div>

      <article>
        {/* Header: title, standfirst, project sheet */}
        <header className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 md:pt-20 pb-14 grid md:grid-cols-12 gap-10 md:gap-8">
          <div className="md:col-span-8">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[0.9] [font-stretch:75%] [font-variation-settings:'wdth'_75]">
              {c.title}
            </h1>
            <p className="mt-6 text-xl md:text-2xl leading-snug text-slate max-w-[40ch]">{c.subtitle}</p>
          </div>
          <dl className="md:col-span-4 self-end divide-y divide-rule border-y-2 border-ink text-sm">
            {c.meta.map(({ k, v }) => (
              <div key={k} className="py-3 grid grid-cols-[6.5rem_1fr] gap-3">
                <dt className="text-mute">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Key figures */}
        <section aria-labelledby="cs-figures" className="band-ink">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <h2 id="cs-figures" className="text-lg font-bold">{c.bandTitle}</h2>
            <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 border-t border-band-rule pt-8">
              {c.figures.map((f, i) => (
                <div key={f.label} className={`flex flex-col-reverse ${i > 0 ? 'lg:border-l lg:border-band-rule lg:pl-6' : ''}`}>
                  <dt className="mt-3 text-sm leading-snug text-band-mute max-w-[26ch]">{f.label}</dt>
                  <dd className="figure text-marker">{f.value}{f.sup && <sup className="figure-sup">{f.sup}</sup>}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 grid lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Contents: follows the reading position */}
          <nav aria-label={c.tocTitle} className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28">
              <p className="text-sm font-semibold pb-3 border-b-2 border-ink">{c.tocTitle}</p>
              <ol className="mt-3 space-y-1">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <button onClick={() => goTo(s.id)} aria-current={active === s.id ? 'true' : undefined}
                      className={`w-full text-left flex gap-3 py-1.5 text-sm transition-colors ${active === s.id ? 'text-ink font-semibold' : 'text-mute hover:text-ink'}`}>
                      <span className="tabular-nums w-5">{String(i + 1).padStart(2, '0')}</span>
                      <span>{s.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="lg:col-span-9 space-y-16">
            {/* Standfirst */}
            <p className="text-xl md:text-2xl leading-relaxed text-ink max-w-[60ch]">{c.tldr}</p>

            <Section id="context" n={1} title={sections[0].title}>
              <div className="space-y-5 text-body text-slate max-w-[68ch]">
                {c.context.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Section>

            <Section id="data" n={2} title={sections[1].title}>
              <dl className="grid sm:grid-cols-2 border-t-2 border-ink">
                {c.dataFacts.map(({ k, v }, i) => (
                  <div key={k} className={`py-4 border-b border-rule ${i % 2 ? 'sm:pl-6 sm:border-l' : 'sm:pr-6'}`}>
                    <dt className="text-sm text-mute">{k}</dt>
                    <dd className="mt-1 text-lg font-bold tracking-tight">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 space-y-5 text-body text-slate max-w-[68ch]">
                {c.data.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Section>

            <Section id="approach" n={3} title={sections[2].title}>
              <ol className="border-t-2 border-ink">
                {c.pipeline.map(({ label, detail }, i) => (
                  <li key={label} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 border-b border-rule">
                    <span className="text-sm text-mute tabular-nums pt-1">{String(i + 1).padStart(2, '0')}</span>
                    <div className="max-w-[60ch]">
                      <h3 className="text-lg font-bold tracking-tight">{label}</h3>
                      <p className="mt-1 text-body text-slate">{detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-10">
                <Figure n={1} label={c.figure} src="/assets/case-study/courbes-pr.webp" alt={c.prAlt} caption={c.prCaption} white />
              </div>
            </Section>

            <Section id="decisions" n={4} title={sections[3].title}>
              <p className="text-body text-slate">{c.decisionsIntro}</p>
              <ol className="mt-6 border-t-2 border-ink">
                {c.decisions.map(({ title, quoi, pourquoi }, i) => (
                  <li key={title} className="py-7 border-b border-rule">
                    <h3 className="flex gap-4 text-xl md:text-2xl font-bold tracking-tight">
                      <span className="text-mute tabular-nums" aria-hidden="true">{i + 1}.</span>
                      <span>{title}</span>
                    </h3>
                    <dl className="mt-4 grid md:grid-cols-[1fr_1.4fr] gap-x-8 gap-y-4 md:pl-8">
                      <div>
                        <dt className="text-sm font-semibold text-ink">{c.what}</dt>
                        <dd className="mt-1 text-sm leading-relaxed text-slate">{quoi}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-semibold text-ink">{c.why}</dt>
                        <dd className="mt-1 text-sm leading-relaxed text-slate">{pourquoi}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ol>
            </Section>

            <Section id="results" n={5} title={sections[4].title}>
              <ul className="border-t-2 border-ink">
                {c.results.map((item, i) => (
                  <li key={item} className="py-4 border-b border-rule text-body max-w-[68ch]">
                    {i === 0 ? <span className="marked font-semibold">{item}</span> : <span className="text-slate">{item}</span>}
                  </li>
                ))}
              </ul>
              <blockquote className="mt-10 pl-6 border-l-4 border-marker text-2xl md:text-3xl font-bold tracking-tight leading-snug max-w-[40ch]">
                {c.quote}
              </blockquote>
              <div className="mt-12 grid sm:grid-cols-2 gap-8 items-start">
                <Figure n={2} label={c.figure} src="/assets/case-study/certificat-data-tour.webp" alt={c.certAlt} caption={c.certCaption} />
                <Figure n={3} label={c.figure} src="/assets/case-study/equipe-outliers.webp" alt={c.teamAlt} caption={c.teamCaption} />
              </div>
            </Section>

            <Section id="lessons" n={6} title={sections[5].title}>
              <ol className="border-t-2 border-ink">
                {c.lessons.map((lesson, i) => (
                  <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 border-b border-rule">
                    <span className="text-sm text-mute tabular-nums pt-1">{String(i + 1).padStart(2, '0')}</span>
                    <p className="text-body text-slate max-w-[64ch]">{lesson}</p>
                  </li>
                ))}
              </ol>
              <h3 className="mt-12 text-lg font-bold">{c.skillsTitle}</h3>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {c.skills.map(skill => <li key={skill} className="tag text-sm">{skill}</li>)}
              </ul>
            </Section>
          </div>
        </div>

        {/* Next step */}
        <section className="band-marker">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16 grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-8">
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{c.ctaTitle}</h2>
              <p className="mt-3 text-body text-slate max-w-[52ch]">{c.ctaText}</p>
            </div>
            <div className="md:col-span-4 flex flex-wrap gap-3 md:justify-end">
              <a href="#contact" className="btn-primary btn-lg">{c.ctaContact}</a>
              <a href="/assets/CV_Falibeta_Soro.pdf" download="CV_Falibeta_Soro.pdf" className="btn-secondary btn-lg">
                <Download className="w-4 h-4" aria-hidden="true" />{c.ctaCv}
              </a>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex justify-center">
          <button onClick={onBack} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {c.back}
          </button>
        </div>
      </article>
    </div>
  );
}
