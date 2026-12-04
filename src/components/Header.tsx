import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, HelpCircle, Menu } from 'lucide-react';
import type { ModuleId } from '../types';
import { useApp } from '../context/AppContext';
import { EASE_OUT_EXPO } from './MotionPrimitives';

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
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { activeModule, setAiModalOpen, setTourOpen, progress, xpInfo } = useApp();
  const crumb = MODULE_BREADCRUMBS[activeModule];

  return (
    <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-4 border-b border-slate-200/80 bg-[#eef2f1]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Smooth Animated Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-xl border border-slate-200/90 bg-white p-2 text-slate-600 shadow-2xs hover:border-indigo-300 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeModule}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            <span className="hidden text-slate-500 sm:inline whitespace-nowrap">{crumb.section}</span>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
              /
            </span>
            <h1 className="truncate font-display text-sm font-semibold text-slate-900 sm:text-base">
              {crumb.title}
            </h1>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right: Quiet XP indicator + Tour + AI Mentor button */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 whitespace-nowrap mr-1">
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            {progress.xp} XP
          </span>
          <span aria-hidden="true">·</span>
          <span>Lvl {xpInfo.level}</span>
        </div>

        <button
          type="button"
          onClick={() => setTourOpen(true)}
          aria-label="Open guided onboarding tour"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-slate-900 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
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
