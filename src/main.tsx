import * as Sentry from "@sentry/react";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { enrichSentryEventWithHotjar } from './utils/sentryHotjarIntegration';


const container = document.getElementById('root');
const root = createRoot(container!);
root.render(

  // createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);