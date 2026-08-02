import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import { SiteContentProvider } from './hooks/useSiteContent.ts';
import { ColorSchemeProvider } from './hooks/useColorScheme.ts';
import { installDevTelemetry } from './utils/devTelemetry.ts';
import './index.css';

installDevTelemetry();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SiteContentProvider>
        <ColorSchemeProvider>
          <App />
        </ColorSchemeProvider>
      </SiteContentProvider>
    </ErrorBoundary>
  </StrictMode>
);
