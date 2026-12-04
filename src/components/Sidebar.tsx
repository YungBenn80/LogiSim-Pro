import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Award,
  BookOpen,
  Calculator,
  Compass,
  Database,
  Flame,
  LayoutDashboard,
  MessageSquare,
  PanelLeftClose,
  Terminal,
} from 'lucide-react';
import type { ModuleId } from '../types';
import { useApp } from '../context/AppContext';
import { ALL_SCENARIOS } from '../data/scenarios';
import { LogiSimLogo } from './LogiSimLogo';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Start Here', sublabel: 'Day-1 Command Center', icon: LayoutDashboard },
  { id: 'foundations', label: '0. Day-1 Foundations', sublabel: 'Flow & 80+ Glossary', icon: Compass },
  { id: 'labs', label: 'A. Formula Labs', sublabel: 'EOQ, Freight, Incoterms', icon: Calculator },
  { id: 'scenarios', label: 'B. Crisis Simulator', sublabel: '20 Real-World Ops Cases', icon: Flame },
  { id: 'erp', label: 'C. ERP / WMS Sandbox', sublabel: 'Order Queue & CSV Lab', icon: Database },
  { id: 'sap', label: 'D. SAP S/4HANA Lab', sublabel: 'MM, SD, EWM, TM & T-Codes', icon: Terminal },
  { id: 'interviews', label: 'E. Mock Interviews', sublabel: '5 Roles · STAR & Math', icon: MessageSquare },
  { id: 'readiness', label: 'F. Career Readiness', sublabel: '8 Skills & 30-Day Plan', icon: Award },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { activeModule, setActiveModule, openGlossaryDirectory, readiness, progress, xpInfo } =
    useApp();

  const scenariosDone = Object.keys(progress.completedScenarios).length;

  const handleSelect = (id: ModuleId) => {
    setActiveModule(id);
    onClose();
  };

  const renderNavContent = () => (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#142325] via-[#101C1E] to-[#0D1618] text-slate-200 border-r border-white/[0.08] shadow-2xl">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="group flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg"
        >
          <LogiSimLogo
            size="md"
            className="drop-shadow-[0_6px_14px_rgba(20,184,166,0.35)] transition-transform duration-200 group-hover:scale-105"
          />
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              LogiSim <span className="font-semibold text-[#5EEAD4]">Pro</span>
            </div>
            <div className="text-[11px] text-[#8FA8A5] whitespace-nowrap">
              Supply Chain Academy
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Hide navigation sidebar"
          title="Hide Sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation List with Gliding Spring Indicator */}
      <nav aria-label="Primary modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                isActive ? 'text-white' : 'text-[#C2D1CF] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#115E59] shadow-[0_8px_20px_-8px_rgba(15,118,110,0.75)] ring-1 ring-white/15"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                  isActive ? 'text-white' : 'text-[#7F9A97] group-hover:text-white'
                }`}
              />
              <div className="relative z-10 min-w-0 flex-1">
                <div className="truncate text-sm font-semibold leading-tight">{item.label}</div>
                <div
                  className={`truncate text-[11px] leading-tight mt-0.5 ${
                    isActive ? 'text-[#CBEAE6]' : 'text-[#7F9A97] group-hover:text-[#A8BEBC]'
                  }`}
                >
                  {item.sublabel}
                </div>
              </div>
              {item.id === 'scenarios' && (
                <span
                  className={`relative z-10 font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-[#D6F3EF]' : 'text-[#7F9A97]'
                  }`}
                >
                  {scenariosDone}/{ALL_SCENARIOS.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Readiness Summary Card */}
      <div className="border-t border-white/[0.08] p-4">
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] p-3.5 backdrop-blur-xs">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#D2E0DE] inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#34D399]" />
              Job Readiness
            </span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {readiness.overallScore}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#2DD4BF] to-[#34D399]"
              initial={false}
              animate={{ width: `${Math.max(4, readiness.overallScore)}%` }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#8FA8A5]">
            <span className="truncate">{xpInfo.title}</span>
            <span className="font-mono tabular-nums text-[#C8DBD9]">
              Lvl {xpInfo.level} · {progress.xp} XP
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            openGlossaryDirectory();
            onClose();
          }}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#D2E0DE] hover:border-white/20 hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#5EEAD4]" />
          Open 85-Term Glossary
        </button>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="primary-sidebar-drawer"
          id="primary-navigation-sidebar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Primary navigation sidebar"
        >
          <div
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1.5px] dark:bg-slate-950/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="relative z-10 h-full w-72 max-w-[85vw]"
          >
            {renderNavContent()}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
