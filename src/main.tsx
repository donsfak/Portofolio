import { startTransition, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './i18n';

const root = createRoot(document.getElementById('root')!);
// Allow React to yield between components during the initial render.
startTransition(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
