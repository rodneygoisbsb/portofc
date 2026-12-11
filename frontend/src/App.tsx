import { lazy, Suspense } from 'react';

const LandingRouter = lazy(() => import('./landing/LandingRouter'));
const AdminApp = lazy(() => import('./AdminApp'));

const LANDING_PATHS = new Set([
  '/site',
  '/politica-de-privacidade',
  '/termos-de-uso',
  '/politica-de-cookies',
]);

export function App() {
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  if (LANDING_PATHS.has(normalized)) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: '#0b172a' }} />}>
        <LandingRouter homePath="/site" />
      </Suspense>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-sm font-semibold text-slate-300">Carregando plataforma PORTO FC...</p>
          </div>
        </div>
      }
    >
      <AdminApp />
    </Suspense>
  );
}

export default App;
