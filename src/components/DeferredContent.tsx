import { Component, Suspense, useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// A missing chunk (offline or a stale tab after deployment) must not blank the page.
class ChunkBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Notice({ failed, onClose }: { failed?: boolean; onClose?: () => void }) {
  const { t } = useTranslation();
  useEffect(() => {
    if (!onClose) return;
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, [onClose]);

  return (
    <div className={onClose ? 'fixed inset-0 z-70 grid place-items-center bg-band/80' : 'p-6'}>
      <div className="bg-paper text-ink rounded-xl p-5">
        <p role={failed ? 'alert' : 'status'}>{t(failed ? 'deferred.error' : 'deferred.loading')}</p>
        {onClose && <button className="btn-secondary mt-3" onClick={onClose}>{t('modal.close')}</button>}
      </div>
    </div>
  );
}

export function DeferredContent({ children, onClose, silent }: { children: ReactNode; onClose?: () => void; silent?: boolean }) {
  return (
    <ChunkBoundary fallback={silent ? null : <Notice failed onClose={onClose} />}>
      <Suspense fallback={silent ? null : <Notice onClose={onClose} />}>{children}</Suspense>
    </ChunkBoundary>
  );
}
