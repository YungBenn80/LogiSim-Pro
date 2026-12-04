import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, HelpCircle, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import type { ModuleId } from '../types';
import { useApp } from '../context/AppContext';
import { LogiSimLogo } from './LogiSimLogo';
import { AnimatedNumber, EASE_OUT_EXPO, SPRING_BOUNCY } from './MotionPrimitives';

const MODULE_BREADCRUMBS: Record<ModuleId, { section: string; title: string }> = {
  dashboard: { section: 'Overview', title: 'Day 1 Command Center' },
  foundations: { section: 'Module 0', title: 'Day 1 Foundations & Pocket Glossary' },
  labs: { section: 'Module A', title: 'Interactive Concept & Formula Labs' },
  scenarios: { section: 'Module B', title: 'Real-World Crisis Simulator (20 Scenarios)' },
  erp: { section: 'Module C', title: 'ERP / WMS / TMS Hands-On Sandboxes' },
  sap: { section: 'Module D', title: 'SAP S/4HANA Logistics Practice Lab' },
  interviews: { section: 'Module E', title: 'Role-Specific Mock Interview Center' },
  readiness: { section: 'Module F', title: 'Career Readiness & 30-Day Study Roadmap' },
};

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ sidebarOpen, onToggleSidebar }: HeaderProps) {
  const {
    activeModule,
    setActiveModule,
    setAiModalOpen,
    setTourOpen,
    progress,
    xpInfo,
    theme,
    toggleTheme,
  } = useApp();
  const crumb = MODULE_BREADCRUMBS[activeModule];

  return (
    <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-4 border-b border-slate-200/80 bg-[#eef2f1]/85 px-4 backdrop-blur-md transition-colors duration-200 dark:border-[#213538] dark:bg-[#0b1416]/85 sm:px-6 lg:px-8">
      {/* Left: Sidebar Toggle Button + Smooth Animated Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-expanded={sidebarOpen}
          aria-controls="primary-navigation-sidebar"
          aria-label={sidebarOpen ? 'Hide navigation sidebar' : 'Show navigation sidebar'}
          title={sidebarOpen ? 'Hide Sidebar (Ctrl+B)' : 'Expand Sidebar (Ctrl+B)'}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#284044] dark:bg-[#132225] dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:bg-[#192D31] dark:hover:text-white whitespace-nowrap shrink-0"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="h-4 w-4 text-teal-700 dark:text-teal-300" />
          ) : (
            <PanelLeftOpen className="h-4 w-4 text-teal-700 dark:text-teal-300" />
          )}
          <span className="hidden sm:inline">{sidebarOpen ? 'Hide Menu' : 'Menu'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('dashboard')}
          aria-label="LogiSim Pro Home"
          className="group inline-flex items-center gap-2 rounded-lg py-0.5 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0"
        >
          <LogiSimLogo
            size="sm"
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span className="hidden lg:inline font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            LogiSim <span className="text-indigo-700 dark:text-teal-300">Pro</span>
          </span>
        </button>

        <span
          className="hidden sm:inline-block h-4 w-px bg-slate-300/80 dark:bg-[#284044] shrink-0"
          aria-hidden="true"
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            <span className="hidden text-slate-500 dark:text-slate-400 sm:inline whitespace-nowrap">
              {crumb.section}
            </span>
            <span className="hidden text-slate-300 dark:text-slate-600 sm:inline" aria-hidden="true">
              /
            </span>
            <h1 className="truncate font-display text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base">
              {crumb.title}
            </h1>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right: Live Animated XP + Dark Mode Toggle + Tour + AI Mentor button */}
      <div className="flex items-center gap-2 shrink-0">
        <motion.div
          key={progress.xp}
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={SPRING_BOUNCY}
          className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap mr-1"
        >
          <span className="font-mono font-semibold text-slate-800 dark:text-teal-300 tabular-nums">
            <AnimatedNumber value={progress.xp} suffix=" XP" />
          </span>
          <span aria-hidden="true">·</span>
          <span>Lvl {xpInfo.level}</span>
        </motion.div>

        {/* Animated Sun / Moon Dark Mode Switch */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="relative inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#284044] dark:bg-[#132225] dark:text-amber-300 dark:hover:border-teal-500/50 dark:hover:bg-[#192D31] shrink-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            {theme === 'dark' ? (
              <motion.span
                key="sun"
                initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="flex items-center justify-center"
              >
                <Sun className="h-4 w-4" />
              </motion.span>
            ) : (
              <motion.span
                key="moon"
                initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="flex items-center justify-center"
              >
                <Moon className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          type="button"
          onClick={() => setTourOpen(true)}
          aria-label="Open guided onboarding tour"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-slate-900 dark:border-[#284044] dark:bg-[#132225] dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:bg-[#192D31] whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <span className="hidden sm:inline">Tour</span>
        </button>

        <button
          type="button"
          onClick={() => setAiModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_4px_12px_-4px_rgba(15,118,110,0.55)] hover:from-indigo-600 hover:to-indigo-700 hover:shadow-[0_6px_16px_-4px_rgba(15,118,110,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>AI Mentor</span>
        </button>
      </div>
    </header>
  );
}
