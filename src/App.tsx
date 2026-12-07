import React, { useEffect, useRef, useState } from 'react';
import { History, LayoutDashboard, X } from 'lucide-react';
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
import { formatRelativeResumeTime } from './utils/sessionResume';

const SIDEBAR_PREF_KEY = 'logisim_pro_sidebar_open_v1';

function getIsDesktop() {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

function AppShell() {
  const {
    activeModule,
    setActiveModule,
    sessionResume,
    resumedOnLaunch,
    dismissResumedBanner,
    saveModuleScrollY,
  } = useApp();
  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktop);
  const restoredInitialScrollRef = useRef(false);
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

  // Restore saved vertical scroll on cold launch; reset to top on explicit module navigation
  const prevModuleRef = useRef(activeModule);
  useEffect(() => {
    if (!restoredInitialScrollRef.current) {
      restoredInitialScrollRef.current = true;
      const savedY = sessionResume.scrollYByModule[activeModule];
      if (typeof savedY === 'number' && savedY > 120) {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        });
      }
      return;
    }
    if (prevModuleRef.current !== activeModule) {
      prevModuleRef.current = activeModule;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeModule, sessionResume.scrollYByModule]);

  // Persist scroll position per module (debounced) so mid-page work resumes smoothly
  useEffect(() => {
    let timer: number | null = null;
    const handleScroll = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        saveModuleScrollY(activeModule, window.scrollY);
      }, 220);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeModule, saveModuleScrollY]);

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
          {resumedOnLaunch && activeModule !== 'dashboard' && (
            <div
              role="status"
              data-testid="resumed-session-banner"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200/90 bg-teal-50/95 px-4 py-2.5 text-sm text-teal-950 shadow-2xs dark:border-teal-800/70 dark:bg-[#0C2628]/95 dark:text-teal-100"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950">
                  <History className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold">Picked up right where you left off</span>
                    <span className="text-xs text-teal-700/90 dark:text-teal-300/90">
                      · {formatRelativeResumeTime(resumedOnLaunch.updatedAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-teal-800/90 dark:text-teal-200/85">
                    {resumedOnLaunch.title}
                    {resumedOnLaunch.detail ? ` — ${resumedOnLaunch.detail}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModule('dashboard')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:bg-white dark:border-teal-700/80 dark:bg-[#0D1E20] dark:text-teal-100 dark:hover:bg-[#13292C]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={dismissResumedBanner}
                  aria-label="Dismiss resume notice"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-teal-700 transition-colors hover:bg-teal-100 dark:text-teal-300 dark:hover:bg-teal-900/60"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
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
