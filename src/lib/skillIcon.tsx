import { useState } from 'react';

// Logos from skillicons.dev (allowed in the CSP), keyed by the label shown on the page
const SKILLICONS: Record<string, string> = {
  Python: 'python', OpenCV: 'opencv', R: 'r', 'scikit-learn': 'sklearn',
  FastAPI: 'fastapi', PostgreSQL: 'postgres', MySQL: 'mysql', SQLite: 'sqlite', Supabase: 'supabase', Firebase: 'firebase',
  Git: 'git', Docker: 'docker', Kubernetes: 'kubernetes', Linux: 'linux', Vercel: 'vercel',
  React: 'react', TypeScript: 'ts', 'Tailwind CSS': 'tailwind', Vite: 'vite', HTML: 'html', CSS: 'css',
  Flutter: 'flutter', Figma: 'figma',
};

// Self-hosted tiles (paths from simple-icons, CC0) for logos skillicons lacks
const LOCAL: Record<string, string> = {
  Pandas: '/assets/icons/pandas.svg',
  Rive: '/assets/icons/rive.svg',
  MLflow: '/assets/icons/mlflow.svg',
  Optuna: '/assets/icons/optuna.svg',
};

// No open logo exists for these: a monogram on the same tile keeps the grid even
const MONOGRAMS: Record<string, string> = {
  LightGBM: 'LGBM', XGBoost: 'XGB', CatBoost: 'CB', ArcFace: 'AF', FAISS: 'FS',
  'Power BI': 'BI', Tableau: 'Tb', Riverpod: 'RP',
};

const monogramFor = (name: string) =>
  MONOGRAMS[name] ?? name.split(/[\s-]+/).map(w => w[0]).join('').slice(0, 3).toUpperCase();

/** Square logo tile for a skill. Falls back to a monogram if the image fails. */
export function SkillIcon({ name, size = 40 }: { name: string; size?: number }) {
  const src = LOCAL[name] ?? (SKILLICONS[name] ? `https://skillicons.dev/icons?i=${SKILLICONS[name]}` : null);
  const [failed, setFailed] = useState(false);
  const box = { width: size, height: size };

  if (!src || failed) {
    const mono = monogramFor(name);
    return (
      <span aria-hidden="true" style={box}
        className={`inline-flex shrink-0 items-center justify-center rounded-[23%] bg-tile text-tile-ink font-extrabold tracking-tight ${mono.length > 3 ? 'text-2xs' : 'text-sm'}`}>
        {mono}
      </span>
    );
  }
  return <img src={src} alt="" width={size} height={size} loading="lazy" onError={() => setFailed(true)} className="shrink-0" style={box} />;
}
