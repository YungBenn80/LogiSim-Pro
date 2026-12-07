import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check, Copy, FileDown, FileText, ImageDown, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildCareerExportPayload,
  formatShareableSummaryText,
  type SummaryCardTheme,
} from '../utils/exportSummary';
import {
  downloadCareerReadinessPdf,
  downloadSummaryCardPng,
  renderSummaryCardToDataUrl,
} from '../utils/exportRenderers';
import { AnimatedReveal, AnimatedTabs, ModalShell } from './MotionPrimitives';

const PROFILE_STORAGE_KEY = 'logisim_pro_export_profile_v1';

interface SavedExportProfile {
  candidateName: string;
  targetRole: string;
  cardTheme: SummaryCardTheme;
}

function loadExportProfile(defaultTheme: SummaryCardTheme): SavedExportProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedExportProfile>;
      return {
        candidateName: typeof parsed.candidateName === 'string' ? parsed.candidateName : '',
        targetRole: typeof parsed.targetRole === 'string' ? parsed.targetRole : '',
        cardTheme: parsed.cardTheme === 'light' || parsed.cardTheme === 'dark'
          ? parsed.cardTheme
          : defaultTheme,
      };
    }
  } catch {
    // Ignore storage issues
  }
  return {
    candidateName: '',
    targetRole: '',
    cardTheme: defaultTheme,
  };
}

export function ExportSummaryModal() {
  const { exportModalOpen, setExportModalOpen, progress, readiness, xpInfo, theme } = useApp();
  const uid = useId().replace(/:/g, '');

  const initialProfile = useMemo(
    () => loadExportProfile(theme === 'dark' ? 'dark' : 'light'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [candidateName, setCandidateName] = useState(initialProfile.candidateName);
  const [targetRole, setTargetRole] = useState(initialProfile.targetRole);
  const [cardTheme, setCardTheme] = useState<SummaryCardTheme>(initialProfile.cardTheme);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Persist user's export profile locally
  useEffect(() => {
    try {
      const payload: SavedExportProfile = { candidateName, targetRole, cardTheme };
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / privacy restrictions
    }
  }, [candidateName, targetRole, cardTheme]);

  // Close on Escape
  useEffect(() => {
    if (!exportModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportModalOpen, setExportModalOpen]);

  const exportPayload = useMemo(
    () =>
      buildCareerExportPayload(progress, readiness, xpInfo, {
        candidateName,
        targetRole,
      }),
    [progress, readiness, xpInfo, candidateName, targetRole]
  );

  // Render exact WYSIWYG 2x retina summary card preview whenever modal opens or inputs change
  useEffect(() => {
    if (!exportModalOpen) return;
    try {
      const url = renderSummaryCardToDataUrl(exportPayload, cardTheme);
      setPreviewUrl(url);
    } catch {
      setPreviewUrl('');
    }
  }, [exportModalOpen, exportPayload, cardTheme]);

  const handleDownloadPng = () => {
    try {
      const filename = downloadSummaryCardPng(exportPayload, cardTheme);
      setStatusMessage(`Downloaded shareable summary card: ${filename}`);
    } catch {
      setStatusMessage('Unable to export PNG card in this browser.');
    }
  };

  const handleDownloadPdf = () => {
    try {
      const filename = downloadCareerReadinessPdf(exportPayload);
      setStatusMessage(`Downloaded executive PDF report: ${filename}`);
    } catch {
      setStatusMessage('Unable to generate PDF report in this browser.');
    }
  };

  const handleCopySummary = async () => {
    const text = formatShareableSummaryText(exportPayload);
    let didCopy = false;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        didCopy = true;
      }
    } catch {
      // Fall back to textarea selection copy inside restricted iframes
    }

    if (!didCopy) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        didCopy = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      setStatusMessage('Copied shareable Career Readiness summary to clipboard.');
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      setStatusMessage('Unable to copy automatically — please use PNG or PDF export.');
    }
  };

  return (
    <ModalShell
      open={exportModalOpen}
      onClose={() => setExportModalOpen(false)}
      labelledBy="export-summary-modal-title"
      maxWidthClass="max-w-5xl"
    >
      <div
        data-testid="export-summary-modal"
        className="flex max-h-[90vh] flex-col"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-5 py-4 dark:border-[#243B3F] sm:px-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-teal-300">
              <Share2 className="h-3.5 w-3.5 shrink-0" />
              Shareable Portfolio Card &amp; Executive PDF
            </p>
            <h2
              id="export-summary-modal-title"
              className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Export Career Readiness &amp; Achievements
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Download a high-resolution summary card for LinkedIn or portfolios, or export a full single-page A4 PDF report for recruiters.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExportModalOpen(false)}
            aria-label="Close export modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300 dark:hover:bg-[#1F3438] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left: Live WYSIWYG Summary Card Preview */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Live Summary Card Preview{' '}
                  <span className="font-mono font-normal text-slate-400 dark:text-slate-500">
                    · 2400 × 1350 PNG
                  </span>
                </p>
                <AnimatedTabs
                  layoutId={`export-card-theme-${uid}`}
                  activeId={cardTheme}
                  onChange={setCardTheme}
                  tabs={[
                    { id: 'dark', label: 'Dark Executive' },
                    { id: 'light', label: 'Light Editorial' },
                  ]}
                />
              </div>

              <div
                data-testid="shareable-summary-card-preview"
                className={`relative aspect-[16/9] w-full overflow-hidden rounded-xl border shadow-[0_12px_32px_-12px_rgba(12,23,25,0.28)] ${
                  cardTheme === 'dark'
                    ? 'border-slate-700/80 bg-[#0C1719] dark:border-[#2A4448]'
                    : 'border-slate-200/90 bg-[#F3F8F6] dark:border-[#2A4448]'
                }`}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`Shareable Career Readiness Summary Card for ${exportPayload.candidateName} showing ${exportPayload.overallReadinessPct}% readiness and ${exportPayload.achievements.unlockedCount} of ${exportPayload.achievements.totalCount} unlocked achievements`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                    Rendering summary card preview…
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Includes your live concentric readiness rings ({exportPayload.overallReadinessPct}% overall), {exportPayload.dashboard.completedModulesCount}/{exportPayload.dashboard.totalModulesCount} modules, {exportPayload.dashboard.crisisSolvedCount}/{exportPayload.dashboard.crisisTotalCount} crises, top competencies, and {exportPayload.achievements.unlockedCount}/{exportPayload.achievements.totalCount} earned milestone badges.
              </p>
            </div>

            {/* Right: Customization & Export Actions */}
            <div className="lg:col-span-4 space-y-4">
              <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-[#243B3F] dark:bg-[#152528]">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Personalize Header (Optional)
                </p>

                <div>
                  <label
                    htmlFor="export-candidate-name"
                    className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="export-candidate-name"
                    type="text"
                    maxLength={48}
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2A4448] dark:bg-[#0E1A1C] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="export-target-role"
                    className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    Target Role or Title
                  </label>
                  <input
                    id="export-target-role"
                    type="text"
                    maxLength={56}
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Supply Chain Analyst"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2A4448] dark:bg-[#0E1A1C] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400"
                  />
                </div>
              </div>

              {/* Export Actions */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  data-testid="btn-export-png"
                  onClick={handleDownloadPng}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(15,118,110,0.55)] transition-all hover:from-indigo-600 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
                >
                  <ImageDown className="h-4 w-4 shrink-0" />
                  <span>Download Summary Card (PNG)</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-export-pdf"
                  onClick={handleDownloadPdf}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-indigo-300 hover:bg-slate-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#2B4448] dark:bg-[#17282B] dark:text-slate-100 dark:hover:border-teal-400 dark:hover:bg-[#1D3236] dark:hover:text-teal-300 whitespace-nowrap"
                >
                  <FileDown className="h-4 w-4 shrink-0" />
                  <span>Download Full Report (PDF)</span>
                </button>

                <button
                  type="button"
                  data-testid="btn-copy-summary"
                  onClick={handleCopySummary}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#243B3F] dark:bg-[#122023] dark:text-slate-300 dark:hover:border-[#325056] dark:hover:bg-[#17282B] dark:hover:text-white whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Copied Shareable Text</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                      <span>Copy Shareable Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* PDF Contents Summary */}
              <div className="border-t border-slate-100 pt-3 dark:border-[#213538]">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  <FileText className="h-3.5 w-3.5 text-indigo-600 dark:text-teal-400" />
                  What’s in the A4 PDF Report
                </p>
                <ul className="mt-1.5 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <li>· Readiness score, XP tier &amp; crisis performance</li>
                  <li>· Full 7-module completion breakdown table</li>
                  <li>· All 8 core supply chain &amp; SAP competencies</li>
                  <li>· Complete 8-badge operational achievements log</li>
                </ul>
              </div>

              <AnimatedReveal show={Boolean(statusMessage)}>
                <div
                  role="status"
                  data-testid="export-status-message"
                  className="rounded-lg border border-emerald-200/80 bg-emerald-50/90 px-3 py-2 text-[11px] font-medium text-emerald-800 dark:border-emerald-700/50 dark:bg-emerald-950/50 dark:text-emerald-200"
                >
                  {statusMessage}
                </div>
              </AnimatedReveal>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
