import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FileWarning,
  HelpCircle,
  Stamp,
} from 'lucide-react';
import { TRADE_DOC_DRILLS } from '../data/labs';
import { useApp } from '../context/AppContext';

export function TradeDocRedliner() {
  const { progress, recordTradeDrill, sessionResume, updateModuleWorkspace } = useApp();
  const [activeDrillIdx, setActiveDrillIdx] = useState(() =>
    Math.min(Math.max(0, sessionResume.labs.tradeDrillIdx), TRADE_DOC_DRILLS.length - 1)
  );
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    updateModuleWorkspace('labs', { tradeDrillIdx: activeDrillIdx });
  }, [activeDrillIdx, updateModuleWorkspace]);

  const drill = TRADE_DOC_DRILLS[activeDrillIdx];
  const isCompleted = !!progress.completedTradeDrills[drill.id];
  const isCorrect = selectedField === drill.errorFieldKey;
  const isWrong = selectedField !== null && selectedField !== drill.errorFieldKey;

  const handleFieldClick = (fieldKey: string) => {
    setSelectedField(fieldKey);
    if (fieldKey === drill.errorFieldKey) {
      recordTradeDrill(drill.id, true);
    }
  };

  const selectDrill = (idx: number) => {
    setActiveDrillIdx(idx);
    setSelectedField(null);
    setShowHint(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            <Stamp className="w-3.5 h-3.5" />
            <span>Visual Trade Document Redlining</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
            Spot & Redline the Customs Hold Defect
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Compare the verified PO / Packing List reference against the facsimile shipping document below, then click directly on the defective field to redline it.
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {TRADE_DOC_DRILLS.map((d, idx) => {
            const done = !!progress.completedTradeDrills[d.id];
            const active = idx === activeDrillIdx;
            return (
              <button
                key={d.id}
                onClick={() => selectDrill(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-teal-600 text-white border-teal-600'
                    : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                }`}
              >
                Drill {idx + 1} {done ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reference Verification Strip */}
      <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/70">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Verified Master Reference (PO / Packing List)
          </span>
          <button
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHint ? 'Hide Audit Tip' : 'Audit Tip'}</span>
          </button>
        </div>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
          {drill.referenceNote}
        </p>
        {showHint && (
          <p className="text-xs text-amber-800 dark:text-amber-200 mt-2 pt-2 border-t border-amber-200/70 dark:border-amber-800/60">
            Hint: {drill.hint}
          </p>
        )}
      </div>

      {/* Realistic Facsimile Paper Document Sheet */}
      <div className="relative rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-stone-50/70 dark:bg-slate-950 overflow-hidden shadow-xs">
        {/* Document Official Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b-2 border-teal-500">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-teal-300">
              INTERNATIONAL TRADE COMPLIANCE FACSIMILE · CLICK ANY BOX TO REDLINE
            </p>
            <h4 className="text-base sm:text-lg font-bold tracking-wide uppercase mt-0.5">
              {drill.docType}
            </h4>
          </div>
          <div className="text-right font-mono text-[11px]">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-bold tracking-wider ${
                isCorrect || isCompleted
                  ? 'border-emerald-400 text-emerald-300 bg-emerald-950/60'
                  : 'border-rose-400 text-rose-300 bg-rose-950/60'
              }`}
            >
              {isCorrect || isCompleted ? (
                <>
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>DEFECT REDLINED</span>
                </>
              ) : (
                <>
                  <FileWarning className="w-3.5 h-3.5" />
                  <span>CUSTOMS HOLD AUDIT</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Document Form Boxes Grid */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {drill.fields.map((field, index) => {
            const isSelected = selectedField === field.fieldKey;
            const isTargetError = field.fieldKey === drill.errorFieldKey;
            const showRedlined = (isSelected && isTargetError) || (isCompleted && isTargetError);
            const showFalseAlarm = isSelected && !isTargetError;

            return (
              <button
                key={field.fieldKey}
                type="button"
                onClick={() => handleFieldClick(field.fieldKey)}
                className={`group text-left p-3.5 rounded-lg border-2 transition-all cursor-pointer relative ${
                  showRedlined
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 ring-2 ring-rose-500/20'
                    : showFalseAlarm
                      ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-950/30'
                      : 'border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-rose-400 dark:hover:border-rose-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    BOX {index + 1} · {field.label}
                  </span>
                  {showRedlined && (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      REDLINED ✕
                    </span>
                  )}
                  {!showRedlined && !showFalseAlarm && (
                    <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Click to flag
                    </span>
                  )}
                </div>
                <p
                  className={`font-mono text-sm font-semibold ${
                    showRedlined
                      ? 'text-rose-700 dark:text-rose-300 underline decoration-wavy decoration-rose-500'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {field.value}
                </p>
              </button>
            );
          })}
        </div>

        {/* Document Footer Stamp */}
        <div className="px-5 py-2.5 bg-slate-100 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span>DOC REF: {drill.id.toUpperCase()}</span>
          <span>AUTHORIZED SHIPPER DECLARATION · INSPECT ALL 6 BOXES</span>
        </div>
      </div>

      {/* Feedback Panel */}
      {(isCorrect || isCompleted) && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-emerald-900 dark:text-emerald-200">
              Customs Defect Caught & Redlined! (+35 XP)
            </p>
            <p className="text-emerald-800 dark:text-emerald-300 leading-relaxed">
              {drill.explanation}
            </p>
          </div>
        </div>
      )}

      {isWrong && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900 dark:text-amber-200">
            <span className="font-semibold">That box matches the verified reference.</span> Re-check the Master Reference strip above and click the field that violates Customs or PO terms.
          </div>
        </div>
      )}
    </div>
  );
}
