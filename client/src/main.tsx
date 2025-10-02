import React from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.tsx'
import './index.css'
import './i18n'
import { SecurityProvider } from './components/security/SecurityProvider'

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HelmetProvider>
      <SecurityProvider>
        <App />
      </SecurityProvider>
    </HelmetProvider>
  </React.StrictMode>
);
