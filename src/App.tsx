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
import { ExportSummaryModal } from './components/ExportSummaryModal';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { DesktopUpdaterBanner } from './components/DesktopUpdaterBanner';
import { PageTransition } from './components/MotionPrimitives';

const SIDEBAR_PREF_KEY = 'logisim_pro_sidebar_open_v1';

function getIsDesktop() {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

function AppShell() {
  const { activeModule } = useApp();
  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktop);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (!window.matchMedia('(min-width: 1024px)').matches) return false;
    try {
      const saved = window.localStorage.getItem(SIDEBAR_PREF_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  React.useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (!e.matches) {
        setSidebarOpen(false);
      } else {
        try {
          const saved = window.localStorage.getItem(SIDEBAR_PREF_KEY);
          setSidebarOpen(saved === null ? true : saved === 'true');
        } catch {
          setSidebarOpen(true);
        }
      }
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => {
    if (!isDesktop) return;
    try {
      window.localStorage.setItem(SIDEBAR_PREF_KEY, String(sidebarOpen));
    } catch {
      // Ignore storage quota / privacy restrictions
    }
  }, [sidebarOpen, isDesktop]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        event.preventDefault();
        setSidebarOpen((prev) => !prev);
      } else if (event.key === 'Escape' && sidebarOpen && !isDesktop) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, isDesktop]);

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
    <div className="app-canvas flex min-h-screen w-full text-slate-900 dark:text-slate-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isDesktop={isDesktop}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col transition-[padding,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <Header
          sidebarOpen={sidebarOpen}
          isDesktop={isDesktop}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <PageTransition viewKey={activeModule}>{renderModule()}</PageTransition>
        </main>
      </div>

      {/* Global Interactive Overlays */}
      <GlossaryDetailModal />
      <OnboardingTour />
      <AIMentorModal />
      <ExportSummaryModal />
      <CommandPaletteModal />
      <DesktopUpdaterBanner />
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
