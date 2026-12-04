import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardHome } from './components/DashboardHome';
import { ModuleFoundations } from './components/ModuleFoundations';
import { ModuleFormulaLabs } from './components/ModuleFormulaLabs';
import { ModuleCrisisSim } from './components/ModuleCrisisSim';
import { ModuleErpSandbox } from './components/ModuleErpSandbox';
import { ModuleSapLab } from './components/ModuleSapLab';
import { ModuleInterviews } from './components/ModuleInterviews';
import { ModuleReadiness } from './components/ModuleReadiness';
import { GlossaryDetailModal } from './components/GlossaryTerm';
import { OnboardingTour } from './components/OnboardingTour';
import { AIMentorModal } from './components/AIMentorModal';
import { PageTransition } from './components/MotionPrimitives';

function AppShell() {
  const { activeModule } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderModule = () => {
    switch (activeModule) {
      case 'foundations':
        return <ModuleFoundations />;
      case 'labs':
        return <ModuleFormulaLabs />;
      case 'scenarios':
        return <ModuleCrisisSim />;
      case 'erp':
        return <ModuleErpSandbox />;
      case 'sap':
        return <ModuleSapLab />;
      case 'interviews':
        return <ModuleInterviews />;
      case 'readiness':
        return <ModuleReadiness />;
      case 'dashboard':
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="app-canvas min-h-screen text-slate-900 dark:text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <PageTransition viewKey={activeModule}>{renderModule()}</PageTransition>
        </main>
      </div>

      {/* Global Interactive Overlays */}
      <GlossaryDetailModal />
      <OnboardingTour />
      <AIMentorModal />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppShell />
      </AppProvider>
    </MotionConfig>
  );
}
