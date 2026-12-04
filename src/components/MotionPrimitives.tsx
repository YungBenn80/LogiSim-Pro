import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SPRING_TAB = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 34,
  mass: 0.85,
};

export const SPRING_MODAL = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.9,
};

/**
 * Smooth compositor-only module transition when switching between primary screens.
 */
export function PageTransition({
  viewKey,
  children,
}: {
  viewKey: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={viewKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Smooth crossfade + subtle vertical settle for inner tab panels, scenario stages, and subviews.
 */
export function TabPanelTransition({
  panelKey,
  children,
  className = '',
}: {
  panelKey: string | number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={panelKey}
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export interface AnimatedTabOption<T extends string> {
  id: T;
  label: React.ReactNode;
}

/**
 * Modern segmented tab bar with a gliding spring highlight (`layoutId`).
 */
export function AnimatedTabs<T extends string>({
  tabs,
  activeId,
  onChange,
  layoutId,
  fullWidthOnMobile = false,
  className = '',
}: {
  tabs: AnimatedTabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId: string;
  fullWidthOnMobile?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 shadow-[inset_0_1px_2px_rgba(20,34,35,0.04)] ${
        fullWidthOnMobile ? 'flex w-full sm:inline-flex sm:w-auto' : 'inline-flex flex-wrap gap-0.5'
      } ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              fullWidthOnMobile ? 'flex-1 sm:flex-none' : ''
            } ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_TAB}
                className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(20,34,35,0.08),0_1px_1px_rgba(20,34,35,0.04)] ring-1 ring-slate-200/70"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Smooth modal shell with frosted backdrop fade + spring surface entrance/exit.
 */
export function ModalShell({
  open,
  onClose,
  labelledBy,
  zIndexClass = 'z-50',
  maxWidthClass = 'max-w-lg',
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  zIndexClass?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={`fixed inset-0 ${zIndexClass} flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[3px]`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          onClick={onClose}
        >
          <motion.div
            key="modal-surface"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={SPRING_MODAL}
            className={`w-full ${maxWidthClass} overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-16px_rgba(12,21,22,0.28)]`}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Clean circular readiness gauge with animated SVG stroke.
 */
export function ReadinessRing({
  percentage,
  size = 76,
  strokeWidth = 7,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/90"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          className="text-indigo-600"
        />
      </svg>
      <span className="absolute font-display text-base font-extrabold text-slate-900 tabular-nums">
        {clamped}%
      </span>
    </div>
  );
}
