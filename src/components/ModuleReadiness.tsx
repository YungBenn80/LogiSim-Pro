import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Share2,
  Upload,
} from 'lucide-react';
import { COMPETENCY_META, ROADMAP_30_DAYS } from '../data/roadmap';
import { useApp } from '../context/AppContext';
import {
  AnimatedNumber,
  AnimatedReveal,
  AnimatedTabs,
  EASE_OUT_EXPO,
  SPRING_BOUNCY,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import { CompetencyRadarChart } from './CrisisVisuals';
import { CareerReadinessWidget } from './CareerReadinessWidget';
import { decodeSyncCode, encodeSyncCode } from '../utils/opsLabsEngine';
import type { CompetencyKey, ModuleId } from '../types';

const RESETTABLE_MODULES: { id: Exclude<ModuleId, 'dashboard'>; label: string }[] = [
  { id: 'foundations', label: '0. Foundations & Bookmarks' },
  { id: 'labs', label: 'A. Formula Labs & Quizzes' },
  { id: 'scenarios', label: 'B. 20 Crisis Scenarios' },
  { id: 'erp', label: 'C. ERP Queue & CSV Lab' },
  { id: 'sap', label: 'D. SAP S/4HANA Lab' },
  { id: 'interviews', label: 'E. Mock Interviews' },
  { id: 'readiness', label: 'F. 30-Day Checklist' },
];

export function ModuleReadiness() {
  const {
    progress,
    readiness,
    xpInfo,
    setActiveModule,
    setExportModalOpen,
    toggleRoadmapDay,
    resetModule,
    resetAllProgress,
    exportProgressJson,
    importProgressJson,
    sessionResume,
    updateModuleWorkspace,
    setLastActivity,
  } = useApp();

  const [selectedWeek, setSelectedWeek] = useState<'all' | '1' | '2' | '3' | '4'>(
    () => sessionResume.readiness.selectedWeek
  );
  const [backupMessage, setBackupMessage] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [syncInput, setSyncInput] = useState('');
  const [syncCopied, setSyncCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    updateModuleWorkspace('readiness', { selectedWeek });
    setLastActivity({
      module: 'readiness',
      moduleBadge: 'Module F · 30-Day Plan',
      title:
        selectedWeek === 'all'
          ? '30-Day Job-Readiness Roadmap'
          : `30-Day Roadmap · Week ${selectedWeek}`,
      detail: `${progress.roadmapDaysDone.length}/${ROADMAP_30_DAYS.length} days checked off`,
      inProgress: progress.roadmapDaysDone.length < ROADMAP_30_DAYS.length,
    });
  }, [
    selectedWeek,
    progress.roadmapDaysDone.length,
    updateModuleWorkspace,
    setLastActivity,
  ]);

  const handleCopySyncCode = async () => {
    const code = encodeSyncCode(progress);
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setSyncCopied(true);
    setBackupMessage('Zero-cost Device Sync Code copied! Paste it on your Mac app or phone to transfer progress.');
    window.setTimeout(() => setSyncCopied(false), 2500);
  };

  const handleApplySyncCode = () => {
    const decoded = decodeSyncCode(syncInput);
    if (!decoded) {
      setBackupMessage('Invalid Sync Code. Codes must start with LSPRO1: generated from LogiSim Pro.');
      return;
    }
    const ok = importProgressJson(JSON.stringify(decoded));
    if (ok) {
      setSyncInput('');
      setBackupMessage('Device Sync Code restored! All XP, scenarios, SAP steps, and badges are now synced.');
    }
  };

  const visibleRoadmap =
    selectedWeek === 'all'
      ? ROADMAP_30_DAYS
      : ROADMAP_30_DAYS.filter((t) => String(t.week) === selectedWeek);

  const handleDownloadBackup = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logisim-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Progress backup JSON downloaded successfully.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgressJson(String(reader.result ?? ''));
      setBackupMessage(
        ok
          ? 'Backup JSON restored! All scores, XP, and checklist progress updated.'
          : 'Invalid backup file. Please upload a valid LogiSim Pro JSON export.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module F · Career Analytics & Persistence
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Career Readiness Tracker & 30-Day Study Roadmap
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track job readiness across all 8 supply chain competencies, check off your 30-day schedule, and export or reset local progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="btn-open-export-from-module-readiness"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-b from-indigo-500 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:from-indigo-600 hover:to-indigo-700 whitespace-nowrap"
          >
            <Share2 className="h-3.5 w-3.5" />
            Export Card / PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1F3438]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1F3438]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      <AnimatedReveal show={Boolean(backupMessage)}>
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-900 dark:border-teal-700/60 dark:bg-teal-950/50 dark:text-teal-200">
          {backupMessage}
        </div>
      </AnimatedReveal>

      {/* Radial Progress Career Readiness Dashboard Widget */}
      <CareerReadinessWidget showReadinessLink={false} />

      {/* 8-Axis Competency Radar Chart + 8 Competencies Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card lg:col-span-5 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  8-Axis Skill Shape Radar
                </p>
                <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                  {readiness.levelTitle}
                </h3>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-extrabold text-indigo-700 dark:text-teal-300 tabular-nums">
                  <AnimatedNumber value={readiness.overallScore} suffix="%" />
                </p>
                <p className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Lvl {xpInfo.level} · <AnimatedNumber value={progress.xp} suffix=" XP" />
                </p>
              </div>
            </div>

            <div className="mt-3">
              <CompetencyRadarChart competencies={readiness.competencies} />
            </div>
          </div>

          <div className="mt-4 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 text-left dark:border-[#243B3F] dark:bg-[#152528]">
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Personalized Next Step
            </p>
            <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
              {readiness.nextRecommendedAction.title}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {readiness.nextRecommendedAction.reason}
            </p>
            <button
              type="button"
              onClick={() => setActiveModule(readiness.nextRecommendedAction.moduleTarget)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200"
            >
              Launch recommended module
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 8 Core Competencies */}
        <div className="surface-card lg:col-span-7 rounded-2xl p-6">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            8 Core Supply Chain & SAP Competencies
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Scores calculate automatically from your Formula Quizzes, 20 Crisis Cases, ERP Sandboxes, SAP Labs & Mock Interviews.
          </p>

          <StaggerGroup className="mt-5 grid gap-4 sm:grid-cols-2" stagger={0.035}>
            {(Object.keys(COMPETENCY_META) as CompetencyKey[]).map((key) => {
              const meta = COMPETENCY_META[key];
              const score = readiness.competencies[key];
              const statusLabel =
                score >= 80 ? 'Job-Ready' : score >= 45 ? 'In Progress' : 'Foundation Needed';
              return (
                <StaggerItem
                  key={key}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-[#243B3F] dark:bg-[#152528]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-display font-bold text-slate-900 dark:text-white">
                      {meta.label}
                    </span>
                    <span className="font-mono font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
                      {score}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#213538]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(3, score)}%` }}
                      transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                      className={`h-full rounded-full ${
                        score >= 80
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : score >= 45
                          ? 'bg-indigo-600 dark:bg-teal-400'
                          : 'bg-amber-500'
                      }`}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{statusLabel}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {meta.description}
                  </p>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </div>

      {/* 30-Day Beginner-to-Job-Ready Checklist */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#213538]">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              30-Day Beginner-to-Job-Ready Study Roadmap
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed{' '}
              <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                {progress.roadmapDaysDone.length} / 30
              </strong>{' '}
              days (20–25 minutes per day)
            </p>
          </div>

          <AnimatedTabs
            layoutId="roadmap-week-tabs"
            activeId={selectedWeek}
            onChange={setSelectedWeek}
            tabs={[
              { id: 'all', label: 'All 30 Days' },
              { id: '1', label: 'Week 1' },
              { id: '2', label: 'Week 2' },
              { id: '3', label: 'Week 3' },
              { id: '4', label: 'Week 4' },
            ]}
          />
        </div>

        {/* Interactive 30-Day Progress Heatmap Mosaic */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-[#243B3F] dark:bg-[#0E1A1C]">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-2.5">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              30-Day Study Streak Mosaic (Click any day to toggle)
            </span>
            <span className="font-mono tabular-nums">
              {Math.round((progress.roadmapDaysDone.length / 30) * 100)}% complete
            </span>
          </div>
          <div className="grid grid-cols-10 gap-1.5 sm:grid-cols-15">
            {ROADMAP_30_DAYS.map((task) => {
              const done = progress.roadmapDaysDone.includes(task.day);
              return (
                <motion.button
                  key={task.day}
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_BOUNCY}
                  onClick={() => toggleRoadmapDay(task.day)}
                  title={`Day ${task.day}: ${task.title}`}
                  aria-label={`Toggle Day ${task.day}: ${task.title}`}
                  aria-pressed={done}
                  className={`flex h-8 items-center justify-center rounded-lg font-mono text-[11px] font-bold transition-colors tabular-nums ${
                    done
                      ? 'bg-indigo-600 text-white shadow-2xs hover:bg-indigo-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400'
                      : 'border border-slate-200 bg-white text-slate-500 hover:border-indigo-300 hover:text-indigo-700 dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-400 dark:hover:border-teal-400 dark:hover:text-teal-300'
                  }`}
                >
                  {task.day}
                </motion.button>
              );
            })}
          </div>
        </div>

        <TabPanelTransition panelKey={selectedWeek}>
        <div className="divide-y divide-slate-100 dark:divide-[#213538]">
          {visibleRoadmap.map((task) => {
            const done = progress.roadmapDaysDone.includes(task.day);
            return (
              <div
                key={task.day}
                className="flex flex-wrap items-center justify-between gap-4 py-3"
              >
                <label className="flex flex-1 min-w-[260px] cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleRoadmapDay(task.day)}
                    className="mt-1 h-4 w-4 rounded accent-indigo-600 dark:accent-teal-400"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-indigo-700 dark:text-teal-300">
                        Day {String(task.day).padStart(2, '0')}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span
                        className={`font-display text-sm font-bold ${
                          done
                            ? 'text-slate-400 dark:text-slate-500 line-through'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {task.durationMins} min
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {task.description}
                    </p>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() => setActiveModule(task.moduleTarget)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 whitespace-nowrap dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
                >
                  {done ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Revisit
                    </>
                  ) : (
                    <>
                      Open Module
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        </TabPanelTransition>
      </section>

      {/* Zero-Cost Device Transfer Sync Code */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>$0 Offline Multi-Device Transfer</span>
            </div>
            <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
              Sync Progress Between Mac App & Mobile Browser
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No paid cloud database or account required. Copy your compact encrypted-style Sync Code on one device and paste it on another.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopySyncCode}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-600 transition-colors whitespace-nowrap cursor-pointer dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Copy className="h-3.5 w-3.5" />
            {syncCopied ? 'Sync Code Copied!' : 'Copy My Sync Code'}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={syncInput}
            onChange={(e) => setSyncInput(e.target.value)}
            placeholder="Paste LSPRO1:... Sync Code from another device to restore progress"
            aria-label="Device transfer sync code input"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
          />
          <button
            type="button"
            onClick={handleApplySyncCode}
            disabled={!syncInput.trim()}
            className="rounded-lg border border-teal-300 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-45 whitespace-nowrap cursor-pointer dark:border-teal-700/60 dark:bg-teal-950/50 dark:text-teal-200"
          >
            Restore Sync Code
          </button>
        </div>
      </section>

      {/* Per-Module Reset Controls */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Per-Module Progress Reset
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear scores for an individual training module to practice from scratch without losing your other work.
            </p>
          </div>
          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-300 dark:hover:bg-rose-950/75"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                Confirm full wipe?
              </span>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmResetAll(false);
                  setBackupMessage('All simulator progress has been reset.');
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Yes, Reset Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetAll(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {RESETTABLE_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                resetModule(mod.id);
                setBackupMessage(`Reset completed for ${mod.label}.`);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 transition-colors whitespace-nowrap dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-300 dark:hover:border-rose-500/50 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <RotateCcw className="h-3 w-3" />
              Reset {mod.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
