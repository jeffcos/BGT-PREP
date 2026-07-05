import React, { useState } from 'react';
import { useAppContext, AppProvider } from "./context/AppContext";
import './index.css';
import LoginScreen from './components/LoginScreen';
import AdminApp from './components/AdminApp';
import CookApp from './components/CookApp';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';

function Main() {
  const { user, userProfile } = useAppContext();
  const [forceCookView, setForceCookView] = useState(false);

  if (user === undefined || userProfile === undefined) {
    return <div className="flex items-center justify-center h-screen text-carbon-50 bg-surface-sidebar">Loading…</div>;
  }

  if (!user) return <LoginScreen />;

  // Explicitly check for admin/owner role
  if (!forceCookView && (userProfile?.role === "owner" || userProfile?.role === "manager")) {
    return <AdminApp onForceCookView={() => setForceCookView(true)} />;
  }

  // Everyone else (staff) gets the locked-down CookApp
  return <CookApp 
    isAdmin={userProfile?.role === "owner" || userProfile?.role === "manager"} 
    onExitCookView={() => setForceCookView(false)} 
  />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ToastProvider>
          <Main />
        </ToastProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
