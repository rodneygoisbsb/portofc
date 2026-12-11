import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LandingRouter } from './landing/LandingRouter';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LandingRouter homePath="/" />
  </StrictMode>,
);
