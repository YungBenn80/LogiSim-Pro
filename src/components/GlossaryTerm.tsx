import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Bookmark, BookmarkCheck, X } from 'lucide-react';
import { findGlossaryEntry } from '../data/glossary';
import { useApp } from '../context/AppContext';
import { EASE_OUT_EXPO, ModalShell } from './MotionPrimitives';

interface GlossaryTermProps {
  term: string;
  children?: React.ReactNode;
}

interface TooltipCoords {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  placement: 'top' | 'bottom';
  arrowLeft: number;
}

const VIEWPORT_PADDING = 12;
const STICKY_HEADER_CLEARANCE = 76;
const ESTIMATED_TOOLTIP_HEIGHT = 152;
const MAX_TOOLTIP_WIDTH = 288;

/**
 * Interactive beginner-friendly Glossary Tooltip trigger.
 * Renders its hover/focus tooltip into document.body via a Portal with dynamic
 * viewport clamping & top/bottom auto-flipping so it can never be clipped by
 * card overflow-hidden containers or screen edges.
 */
export function GlossaryTerm({ term, children }: GlossaryTermProps) {
  const { openGlossaryByTerm } = useApp();
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const entry = findGlossaryEntry(term);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(MAX_TOOLTIP_WIDTH, vw - VIEWPORT_PADDING * 2);

    const triggerCenterX = rect.left + rect.width / 2;
    const idealLeft = triggerCenterX - width / 2;
    const left = Math.max(VIEWPORT_PADDING, Math.min(idealLeft, vw - width - VIEWPORT_PADDING));
    const arrowLeft = Math.max(16, Math.min(triggerCenterX - left, width - 16));

    const spaceAbove = rect.top - STICKY_HEADER_CLEARANCE;
    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
    const placement: 'top' | 'bottom' =
      spaceAbove < ESTIMATED_TOOLTIP_HEIGHT && spaceBelow > spaceAbove ? 'bottom' : 'top';

    if (placement === 'top') {
      const bottom = Math.max(VIEWPORT_PADDING, window.innerHeight - rect.top + 10);
      setCoords({ left, bottom, width, placement, arrowLeft });
    } else {
      const top = Math.max(VIEWPORT_PADDING, rect.bottom + 10);
      setCoords({ left, top, width, placement, arrowLeft });
    }
  }, []);

  const showTooltip = useCallback(() => {
    updatePosition();
    setVisible(true);
  }, [updatePosition]);

  const hideTooltip = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const handleReposition = () => updatePosition();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVisible(false);
    };
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible, updatePosition]);

  if (!entry) {
    return <span className="font-medium text-slate-900 dark:text-slate-100">{children ?? term}</span>;
  }

  return (
    <span className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        onClick={(e) => {
          e.stopPropagation();
          setVisible(false);
          openGlossaryByTerm(entry.id);
        }}
        aria-label={`Glossary definition for ${entry.term}`}
        className="inline-flex items-baseline gap-0.5 font-mono text-[0.92em] font-medium text-indigo-700 underline decoration-indigo-300 decoration-dashed underline-offset-4 hover:text-indigo-900 hover:decoration-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm transition-colors cursor-pointer dark:text-teal-300 dark:decoration-teal-600 dark:hover:text-teal-200 dark:hover:decoration-teal-300"
      >
        {children ?? term}
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {visible && coords && (
              <motion.div
                role="tooltip"
                initial={{
                  opacity: 0,
                  y: coords.placement === 'top' ? 6 : -6,
                  scale: 0.97,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.placement === 'top' ? 4 : -4,
                  scale: 0.98,
                }}
                transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
                style={{
                  position: 'fixed',
                  left: coords.left,
                  top: coords.top,
                  bottom: coords.bottom,
                  width: coords.width,
                }}
                className="pointer-events-none z-[70]"
              >
                <div className="relative rounded-xl border border-white/15 bg-[#142325] p-3.5 text-left text-xs text-slate-100 shadow-[0_18px_40px_-10px_rgba(12,21,22,0.72)]">
                  <span className="block font-display text-xs font-semibold text-white">
                    {entry.term} — {entry.fullName}
                  </span>
                  <span className="mt-1 block leading-relaxed text-[#C2D1CF]">
                    {entry.definition}
                  </span>
                  <span className="mt-1.5 block text-[11px] text-[#5EEAD4]">
                    Click for job impact &amp; concrete example
                  </span>

                  {/* Aligned pointer caret */}
                  <span
                    aria-hidden="true"
                    style={{ left: coords.arrowLeft - 5 }}
                    className={`absolute h-2.5 w-2.5 rotate-45 bg-[#142325] ${
                      coords.placement === 'top'
                        ? '-bottom-[5px] border-r border-b border-white/15'
                        : '-top-[5px] border-l border-t border-white/15'
                    }`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </span>
  );
}

/**
 * Global modal displaying the full Glossary breakdown when any GlossaryTerm is clicked.
 */
export function GlossaryDetailModal() {
  const { activeGlossaryEntry, closeGlossaryModal, progress, toggleGlossaryBookmark } = useApp();

  const isBookmarked = activeGlossaryEntry
    ? progress.glossaryBookmarked.includes(activeGlossaryEntry.id)
    : false;

  return (
    <ModalShell
      open={!!activeGlossaryEntry}
      onClose={closeGlossaryModal}
      labelledBy="glossary-modal-title"
      zIndexClass="z-[60]"
      maxWidthClass="max-w-lg"
    >
      {activeGlossaryEntry && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-[#23393D]">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {activeGlossaryEntry.category} · Pocket Glossary
              </p>
              <h3
                id="glossary-modal-title"
                className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white"
              >
                <span className="font-mono text-indigo-700 dark:text-teal-300">
                  {activeGlossaryEntry.term}
                </span>{' '}
                <span className="font-normal text-slate-500 dark:text-slate-400">—</span>{' '}
                {activeGlossaryEntry.fullName}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeGlossaryModal}
              aria-label="Close glossary definition"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1D3236] dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            <div>
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Plain-English Meaning
              </h4>
              <p className="mt-1 text-slate-800 dark:text-slate-100">
                {activeGlossaryEntry.definition}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#263E42] dark:bg-[#17282B]">
              <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Why It Matters on Day 1
              </h4>
              <p className="mt-1 text-slate-800 dark:text-slate-100">
                {activeGlossaryEntry.whyItMatters}
              </p>
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3.5 dark:border-teal-800/60 dark:bg-teal-950/50">
              <h4 className="text-xs font-semibold text-indigo-800 dark:text-teal-300">
                Real-World Job Example
              </h4>
              <p className="mt-1 text-indigo-950 dark:text-teal-100">
                {activeGlossaryEntry.example}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-[#23393D]">
            <button
              type="button"
              onClick={() => toggleGlossaryBookmark(activeGlossaryEntry.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A4246] dark:bg-[#182B2E] dark:text-slate-200 dark:hover:bg-[#1F363A]'
              }`}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Saved to Study Deck
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  Bookmark Term (+5 XP)
                </>
              )}
            </button>

            <button
              type="button"
              onClick={closeGlossaryModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Got It
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
