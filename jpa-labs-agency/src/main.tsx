import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppStoreProvider } from './store/AppStore';
import { AuthGate } from './components/AuthGate';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>
      <AppStoreProvider>
        <App />
      </AppStoreProvider>
    </AuthGate>
  </StrictMode>,
);
