'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { ToastProvider } from '@/components/ui/Toast';
import { LoadingScreen } from '@/components/auth/LoadingScreen';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { PlannerPortal } from '@/features/planner/PlannerPortal';
import { BusinessPortal } from '@/features/business/BusinessPortal';

const AppRouter: React.FC = () => {
  const { currentUser, hydrated, logout } = useApp();
  const [introDone, setIntroDone] = useState(false);
  const clearedInitialSession = useRef(false);

  useEffect(() => {
    if (hydrated && !clearedInitialSession.current) {
      clearedInitialSession.current = true;
      if (currentUser) {
        logout();
      }
    }
  }, [hydrated, currentUser, logout]);

  if (!introDone) {
    return <LoadingScreen onComplete={() => setIntroDone(true)} />;
  }

  if (!hydrated) {
    return null;
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  if (currentUser.role === 'business') {
    return <BusinessPortal />;
  }

  return <PlannerPortal />;
};

export default function HomePage() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </AppProvider>
  );
}
