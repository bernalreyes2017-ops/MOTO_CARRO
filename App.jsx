import { useState, useCallback, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { GOOGLE_CLIENT_ID } from './config.js';
import { useAuth }         from './hooks/useAuth.js';
import { useTripStore }    from './hooks/useTripStore.js';
import { useExpenseStore } from './hooks/useExpenseStore.js';
import { useCRMStore }     from './hooks/useCRMStore.js';
import AuthScreen  from './components/AuthScreen.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import Dashboard   from './components/Dashboard.jsx';
import './index.css';
import './App.css';

// ============================================================
// App v2.2 — Flujo:
//   1. AuthScreen (usuario + contraseña local)
//   2. Google OAuth (TODOS los roles — con opción "sin Google")
//   3. Dashboard con roles y sync universal
// ============================================================

const SESSION_TOKEN_KEY   = 'motocarro_google_token';
const SESSION_USERINFO_KEY = 'motocarro_google_userinfo';

function AppWithAuth() {
  const auth         = useAuth();
  const tripStore    = useTripStore();
  const expenseStore = useExpenseStore();
  const crmStore     = useCRMStore();

  // Recuperar token desde sessionStorage al arrancar
  const [accessToken, setAccessToken] = useState(() =>
    sessionStorage.getItem(SESSION_TOKEN_KEY) || null
  );
  const [userInfo, setUserInfo] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_USERINFO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  const [googleLoading, setGoogleLoading] = useState(false);
  const [skipGoogle, setSkipGoogle]       = useState(
    () => sessionStorage.getItem('motocarro_skip_google') === '1'
  );

  // --- Guardar token en sessionStorage para que persista al recargar ---
  const persistToken = useCallback((token, info) => {
    sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    sessionStorage.setItem(SESSION_USERINFO_KEY, JSON.stringify(info));
    setAccessToken(token);
    setUserInfo(info);
  }, []);

  // --- Callback de login con Google ---
  const handleGoogleLogin = useCallback(async (response) => {
    setGoogleLoading(true);
    try {
      const token = response.access_token;
      // Obtener info del usuario de Google
      const res  = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const info = await res.json();
      persistToken(token, info);
    } catch (err) {
      console.error('Error obteniendo info de usuario Google:', err);
      // Guardar solo el token si la info falla
      sessionStorage.setItem(SESSION_TOKEN_KEY, response.access_token);
      setAccessToken(response.access_token);
    } finally {
      setGoogleLoading(false);
    }
  }, [persistToken]);

  // --- Saltar Google ---
  const handleSkipGoogle = useCallback(() => {
    sessionStorage.setItem('motocarro_skip_google', '1');
    setSkipGoogle(true);
  }, []);

  // --- Logout global ---
  const handleLogout = useCallback(() => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_USERINFO_KEY);
    sessionStorage.removeItem('motocarro_skip_google');
    setAccessToken(null);
    setUserInfo(null);
    setSkipGoogle(false);
    auth.logout();
  }, [auth]);

  // ── Pantalla de carga ─────────────────────────────────────────
  if (auth.loading) {
    return (
      <div className="app-loading">
        <div className="app-loading__inner">
          <span className="app-loading__icon">🛺</span>
          <div className="loader" style={{ width: 32, height: 32, borderWidth: 3 }} />
          <p>Iniciando...</p>
        </div>
      </div>
    );
  }

  // ── Paso 1: Login local ───────────────────────────────────────
  if (!auth.isLoggedIn) {
    return (
      <AuthScreen
        onLogin={auth.login}
        error={auth.error}
        loading={auth.loading}
      />
    );
  }

  // ── Paso 2: Google OAuth (TODOS los roles, si hay Client ID) ──
  const hasGoogleClientId = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID.length > 10;
  const needsGoogleStep   = hasGoogleClientId && !accessToken && !skipGoogle;

  if (needsGoogleStep) {
    const isAdmin = auth.isAdmin;
    return (
      <div className="google-step-screen">
        <div className="google-step-card animate-fade-in">
          <div className="google-step-header">
            <span className="google-step-icon">{isAdmin ? '👑' : '🛺'}</span>
            <h2 className="google-step-title">
              Bienvenido, {auth.session?.displayName}
            </h2>
            <p className="google-step-sub">
              Conecta con Google Drive para sincronizar los datos automáticamente.
            </p>
          </div>

          {googleLoading ? (
            <div className="app-loading__inner">
              <div className="loader" style={{ width: 28, height: 28, borderWidth: 3 }} />
              <p>Conectando con Google...</p>
            </div>
          ) : (
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
              <div className="google-step-actions">
                <LoginScreen onLogin={handleGoogleLogin} />
                <button
                  id="btn-skip-google"
                  className="btn btn-secondary btn-full"
                  onClick={handleSkipGoogle}
                >
                  Continuar sin Google →
                </button>
              </div>
            </GoogleOAuthProvider>
          )}

          <button
            className="btn btn-link"
            style={{ marginTop: 'var(--space-3)', color: 'var(--text-muted)', fontSize: 'var(--fs-sm)' }}
            onClick={handleLogout}
          >
            ← Volver al login
          </button>
        </div>
      </div>
    );
  }

  // ── Paso 3: Dashboard ─────────────────────────────────────────
  return (
    <Dashboard
      accessToken={accessToken}
      userInfo={userInfo || { name: auth.session?.displayName, picture: null }}
      tripStore={tripStore}
      expenseStore={expenseStore}
      crmStore={crmStore}
      auth={auth}
      onLogout={handleLogout}
    />
  );
}

export default function App() {
  return <AppWithAuth />;
}
