import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, Trophy, Users, Database, Target, Clock, CheckCircle2,
  GitBranch, ShieldCheck, BarChart3, Repeat,
} from 'lucide-react';

// Decision cards: icon/colour shared, text per language (same order in both)
const DECISION_STYLES = [
  { icon: <Clock className="w-5 h-5 text-slate" /> },
  { icon: <ShieldCheck className="w-5 h-5 text-slate" /> },
  { icon: <GitBranch className="w-5 h-5 text-slate" /> },
  { icon: <Target className="w-5 h-5 text-slate" /> },
  { icon: <BarChart3 className="w-5 h-5 text-slate" /> },
  { icon: <Repeat className="w-5 h-5 text-slate" /> },
];

interface CaseStudyText {
  pageTitle: string;
  back: string; label: string; champion: string;
  title: ReactNode; subtitle: string; tldr: ReactNode;
  figures: string[];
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
}

const TEXT: Record<'fr' | 'en', CaseStudyText> = {
  fr: {
    pageTitle: 'Data Tour 2026 — Étude de cas | Soro Falibeta',
    back: 'Retour au portfolio',
    label: 'Étude de cas',
    champion: 'Champion national',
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
    figures: ['1ʳᵉ', '1,3 M', 'Place nationale', 'Transactions', 'Modèles en ensemble', 'Membres · OUTLIERS'],
    contextTitle: 'Contexte & Problème',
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
    dataTitle: 'Données & Défi',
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
      { label: 'Exploration & analyse temporelle', detail: 'Découverte clé : toute la fraude concentrée dans un seul type d\'opération, structure stable dans le temps.' },
      { label: 'Feature engineering — ~50 variables, 7 familles', detail: 'Anomalies de solde, ratios, profils de comptes, vélocité, patterns connus, target encoding out-of-fold.' },
      { label: 'Modélisation — ensemble de gradient boosting', detail: 'LightGBM (dominant) + XGBoost + CatBoost avec seed averaging → 45 modèles.' },
      { label: 'Validation par extrapolation temporelle', detail: 'Entraîner sur le passé, valider sur le futur éloigné, multi-fenêtres.' },
      { label: 'Analyse statistique du bruit', detail: 'Bootstrap du score pour distinguer les vraies améliorations du hasard.' },
    ],
    prAlt: 'Courbes précision-rappel out-of-fold des trois modèles',
    prCaption: 'Courbes précision-rappel (out-of-fold) des trois modèles de l\'ensemble face à la baseline aléatoire. Sur des classes déséquilibrées, c\'est cette courbe — pas l\'accuracy — qui révèle la capacité à classer les fraudes en tête sans multiplier les fausses alertes.',
    decisionsTitle: 'Décisions techniques clés',
    decisionsIntro: 'Pour chaque décision : le quoi, et surtout le pourquoi.',
    what: 'Le quoi — ',
    why: 'Le pourquoi — ',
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
    certCaption: 'Certificat d\'Excellence — 1ʳᵉ place au classement général de la phase nationale.',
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
  },
  en: {
    pageTitle: 'Data Tour 2026 — Case Study | Soro Falibeta',
    back: 'Back to portfolio',
    label: 'Case study',
    champion: 'National champion',
    title: <>Predicting tomorrow's fraud</>,
    subtitle: 'How a "future-facing" validation strategy took team OUTLIERS to 1st place nationally in Mobile Money fraud detection.',
    tldr: <>
      With team <strong>OUTLIERS</strong> (3 members), we won the national round of Data Tour 2026 by
      detecting fraud across <strong>~1.3 million Mobile Money transactions</strong>. The catch: the test set
      lay <strong>in the future</strong> — standard cross-validation would have produced flattering but
      misleading scores. So we built everything around <strong>temporal extrapolation</strong>: multi-window
      validation, leak-free out-of-fold target encoding, and an ensemble of 45 gradient boosting models.
    </>,
    figures: ['1st', '1.3M', 'National rank', 'Transactions', 'Models in the ensemble', 'Members · OUTLIERS'],
    contextTitle: 'Context & Problem',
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
    dataTitle: 'Data & Challenge',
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
      { label: 'Exploration & temporal analysis', detail: 'Key finding: all fraud concentrated in a single operation type, with a structure stable over time.' },
      { label: 'Feature engineering — ~50 variables, 7 families', detail: 'Balance anomalies, ratios, account profiles, velocity, known patterns, out-of-fold target encoding.' },
      { label: 'Modeling — gradient boosting ensemble', detail: 'LightGBM (dominant) + XGBoost + CatBoost with seed averaging → 45 models.' },
      { label: 'Temporal extrapolation validation', detail: 'Train on the past, validate on the distant future, across multiple windows.' },
      { label: 'Statistical noise analysis', detail: 'Bootstrapping the score to tell real improvements from chance.' },
    ],
    prAlt: 'Out-of-fold precision-recall curves of the three models',
    prCaption: 'Out-of-fold precision-recall curves of the three ensemble models against the random baseline. On imbalanced classes, this curve — not accuracy — shows the ability to rank frauds first without multiplying false alarms.',
    decisionsTitle: 'Key technical decisions',
    decisionsIntro: 'For each decision: the what, and above all the why.',
    what: 'The what — ',
    why: 'The why — ',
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
    certCaption: 'Certificate of Excellence — 1st place in the overall national ranking.',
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
  },
};

const FIGURE_ICONS = [
  <Trophy className="w-5 h-5 text-slate" />,
  <Database className="w-5 h-5 text-slate" />,
  <GitBranch className="w-5 h-5 text-slate" />,
  <Users className="w-5 h-5 text-slate" />,
];

export function CaseStudyDataTour({ onBack }: { onBack: () => void }) {
  const { i18n } = useTranslation();
  const c = TEXT[i18n.language?.startsWith('en') ? 'en' : 'fr'];

  useEffect(() => {
    const previous = document.title;
    document.title = c.pageTitle;
    return () => { document.title = previous; };
  }, [c.pageTitle]);

  const [rank, volume, rankLabel, volumeLabel, modelsLabel, membersLabel] = c.figures;

  return (
    <div className="fixed inset-0 z-70 overflow-y-auto overscroll-contain bg-paper text-ink">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-paper/90 backdrop-blur-md border-b border-rule">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <button onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium text-slate hover:text-ink transition-colors">
            <ArrowLeft className="w-4 h-4" /> {c.back}
          </button>
          <span className="text-xs font-semibold text-mute">{c.label}</span>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        {/* Hero */}
        <header className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-sm font-semibold marked">
              <Trophy className="w-3.5 h-3.5" /> {c.champion}
            </span>
            <span className="tag">
              Data Tour 2026 · Côte d'Ivoire
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">{c.title}</h1>
          <p className="text-base md:text-lg text-slate leading-relaxed">{c.subtitle}</p>
        </header>

        {/* TL;DR */}
        <div className="panel p-6 mb-12 border-l-4 !border-l-ink">
          <p className="text-sm font-bold text-ink mb-2">TL;DR</p>
          <p className="text-sm text-ink leading-relaxed">{c.tldr}</p>
        </div>

        {/* Key figures */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
          {[
            { val: rank,   label: rankLabel    },
            { val: volume, label: volumeLabel  },
            { val: '45',   label: modelsLabel  },
            { val: '3',    label: membersLabel },
          ].map(({ val, label }, i) => (
            <div key={label} className="panel p-4 text-center">
              <div className="flex justify-center mb-2">{FIGURE_ICONS[i]}</div>
              <div className="text-2xl font-bold tabular-nums">{val}</div>
              <div className="text-2xs text-mute mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Contexte */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            {c.contextTitle}
          </h2>
          <div className="space-y-4 text-sm text-slate leading-relaxed">
            {c.context.map((p, i) => (
              <p key={i} className={i === c.context.length - 1 ? 'text-ink' : undefined}>{p}</p>
            ))}
          </div>
        </section>

        {/* Données & défi */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            {c.dataTitle}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            {c.dataFacts.map(({ k, v }) => (
              <div key={k} className="panel p-4">
                <p className="text-2xs font-semibold text-mute mb-1">{k}</p>
                <p className="text-sm font-semibold">{v}</p>
              </div>
            ))}
          </div>
          <div className="space-y-4 text-sm text-slate leading-relaxed">
            {c.data.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </section>

        {/* Démarche / pipeline */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {c.approachTitle}
          </h2>
          <div className="relative">
            <div className="absolute left-5 top-4 bottom-4 w-px bg-rule" />
            <div className="space-y-4">
              {c.pipeline.map(({ label, detail }, i) => (
                <div key={label} className="relative pl-12">
                  <span className="absolute left-0 top-1 w-10 h-10 rounded-full bg-paper border border-ink flex items-center justify-center text-xs font-bold">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="panel p-4">
                    <p className="text-sm font-bold mb-1">{label}</p>
                    <p className="text-xs text-slate leading-relaxed">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <figure className="mt-8">
            <img src="/assets/case-study/courbes-pr.webp" alt={c.prAlt}
              className="rounded-lg border border-rule w-full bg-white" loading="lazy" />
            <figcaption className="text-xs text-mute text-center mt-3 leading-relaxed">{c.prCaption}</figcaption>
          </figure>
        </section>

        {/* Décisions techniques */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
            {c.decisionsTitle}
          </h2>
          <p className="text-sm text-mute mb-6">{c.decisionsIntro}</p>
          <div className="space-y-4">
            {c.decisions.map(({ title, quoi, pourquoi }, i) => (
              <div key={title} className="panel p-5">
                <div className="flex items-start gap-3 mb-3">
                  <span className="p-2 rounded-md border border-rule flex-shrink-0">{DECISION_STYLES[i].icon}</span>
                  <h3 className="text-sm font-bold leading-snug pt-1.5">{i + 1}. {title}</h3>
                </div>
                <p className="text-xs text-slate leading-relaxed mb-2">
                  <span className="font-bold text-ink">{c.what}</span>{quoi}
                </p>
                <p className="text-xs text-slate leading-relaxed">
                  <span className="font-bold text-ink">{c.why}</span>{pourquoi}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Résultats */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            {c.resultsTitle}
          </h2>
          <ul className="space-y-2.5 mb-6">
            {c.results.map(item => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate">
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-success flex-shrink-0" />{item}
              </li>
            ))}
          </ul>
          <blockquote className="panel p-5 border-l-4 !border-l-marker text-sm text-ink italic mb-8">
            {c.quote}
          </blockquote>
          <div className="grid sm:grid-cols-2 gap-4 items-start">
            <figure>
              <img src="/assets/case-study/certificat-data-tour.webp" alt={c.certAlt}
                className="rounded-lg border border-rule w-full" loading="lazy" />
              <figcaption className="text-xs text-mute text-center mt-2">{c.certCaption}</figcaption>
            </figure>
            <figure>
              <img src="/assets/case-study/equipe-outliers.webp" alt={c.teamAlt}
                className="rounded-lg border border-rule w-full" loading="lazy" />
              <figcaption className="text-xs text-mute text-center mt-2">{c.teamCaption}</figcaption>
            </figure>
          </div>
        </section>

        {/* Leçons */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            {c.lessonsTitle}
          </h2>
          <ol className="space-y-3">
            {c.lessons.map((lesson, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate leading-relaxed">
                <span className="flex-shrink-0 w-6 h-6 rounded-full border border-ink text-ink text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                {lesson}
              </li>
            ))}
          </ol>
        </section>

        {/* Compétences */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4">{c.skillsTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {c.skills.map(skill => (
              <span key={skill} className="tag">
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Footer nav */}
        <div className="pt-8 border-t border-rule flex justify-center">
          <button onClick={onBack} className="btn-secondary text-sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> {c.back}
          </button>
        </div>
      </article>
    </div>
  );
}
