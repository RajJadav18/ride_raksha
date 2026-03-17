import { useEffect, useRef }    from 'react';
import { Routes, Route }        from 'react-router-dom';
import { Toaster }              from 'react-hot-toast';
import { AuthProvider }         from './context/AuthContext.jsx';
import { initCursor }           from './animations/cursor.js';
import { initSplash }           from './animations/splash.js';
import Navbar                   from './components/Navbar.jsx';
import LandingPage              from './pages/LandingPage.jsx';
import DashboardPage            from './pages/DashboardPage.jsx';
import MechanicPage             from './pages/MechanicPage.jsx';
import ProtectedRoute           from './components/ProtectedRoute.jsx';

export default function App() {
  const splashDone = useRef(false);

  useEffect(() => {
    // Custom cursor
    initCursor();

    // Splash screen
    if (!splashDone.current) {
      splashDone.current = true;
      initSplash();
    }
  }, []);

  return (
    <AuthProvider>
      {/* Splash */}
      <div id="splash">
        <div className="splash-logo">
          RIDE<span style={{ color: '#f0ede8' }}>RAKSHA</span>
        </div>
        <div className="splash-bar">
          <div className="splash-fill" id="splash-fill" />
        </div>
        <p
          id="splash-sub"
          className="text-xs tracking-[3px] uppercase text-rr-text3 font-mono-rr opacity-0"
        >
          ON-DEMAND VEHICLE SERVICE PLATFORM
        </p>
      </div>

      {/* Main App */}
      <Navbar />
      <Routes>
        <Route path="/"          element={<LandingPage />} />
        <Route path="/mechanics" element={<MechanicPage />} />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background:   'var(--surface)',
            color:        'var(--text)',
            border:       '1px solid var(--border2)',
            borderRadius: '4px',
            fontFamily:   "'DM Sans', sans-serif",
            fontSize:     '13px',
          },
          success: { iconTheme: { primary: '#00c896', secondary: '#080808' } },
          error:   { iconTheme: { primary: '#e24b4a', secondary: '#080808' } },
        }}
      />
    </AuthProvider>
  );
}
