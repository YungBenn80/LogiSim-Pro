import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { COMPETENCY_META, ROADMAP_30_DAYS } from '../data/roadmap';
import { useApp } from '../context/AppContext';
import { AnimatedTabs, TabPanelTransition } from './MotionPrimitives';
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
    toggleRoadmapDay,
    resetModule,
    resetAllProgress,
    exportProgressJson,
    importProgressJson,
  } = useApp();

  const [selectedWeek, setSelectedWeek] = useState<'all' | '1' | '2' | '3' | '4'>('all');
  const [backupMessage, setBackupMessage] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // SVG gauge geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readiness.overallScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            Module F · Career Analytics & Persistence
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
            Career Readiness Tracker & 30-Day Study Roadmap
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track job readiness across all 8 supply chain competencies, check off your 30-day schedule, and export or reset local progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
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

      {backupMessage && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-900">
          {backupMessage}
        </div>
      )}

      {/* Readiness Score Gauge + 8 Competencies Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 flex flex-col items-center text-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Overall Job Readiness Gauge</p>
            <div className="relative mx-auto mt-4 flex h-36 w-36 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums">
                  {readiness.overallScore}%
                </span>
                <span className="font-mono text-[11px] font-semibold text-indigo-700">
                  Lvl {xpInfo.level} · {progress.xp} XP
                </span>
              </div>
            </div>
            <h3 className="mt-3 font-display text-base font-bold text-slate-900">
              {readiness.levelTitle}
            </h3>
          </div>

          <div className="mt-5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-left">
            <p className="text-[11px] font-semibold text-slate-500">Personalized Next Step</p>
            <p className="mt-1 text-xs font-bold text-slate-900">
              {readiness.nextRecommendedAction.title}
            </p>
            <p className="mt-1 text-xs text-slate-600">{readiness.nextRecommendedAction.reason}</p>
            <button
              type="button"
              onClick={() => setActiveModule(readiness.nextRecommendedAction.moduleTarget)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
            >
              Launch recommended module
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 8 Core Competencies */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-bold text-slate-900">
            8 Core Supply Chain & SAP Competencies
          </h3>
          <p className="text-xs text-slate-500">
            Scores calculate automatically from your Formula Quizzes, 20 Crisis Cases, ERP Sandboxes, SAP Labs & Mock Interviews.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(Object.keys(COMPETENCY_META) as CompetencyKey[]).map((key) => {
              const meta = COMPETENCY_META[key];
              const score = readiness.competencies[key];
              const statusLabel =
                score >= 80 ? 'Job-Ready' : score >= 45 ? 'In Progress' : 'Foundation Needed';
              return (
                <div key={key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-display font-bold text-slate-900">{meta.label}</span>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">
                      {score}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        score >= 80
                          ? 'bg-emerald-600'
                          : score >= 45
                          ? 'bg-indigo-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(3, score)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{statusLabel}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {meta.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 30-Day Beginner-to-Job-Ready Checklist */}
      <section className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              30-Day Beginner-to-Job-Ready Study Roadmap
            </h3>
            <p className="text-xs text-slate-500">
              Completed{' '}
              <strong className="font-mono text-slate-900 tabular-nums">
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

        <TabPanelTransition panelKey={selectedWeek}>
        <div className="divide-y divide-slate-100">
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
                    className="mt-1 h-4 w-4 rounded accent-indigo-600"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-indigo-700">
                        Day {String(task.day).padStart(2, '0')}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={`font-display text-sm font-bold ${
                          done ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{task.durationMins} min</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{task.description}</p>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() => setActiveModule(task.moduleTarget)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 whitespace-nowrap"
                >
                  {done ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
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

      {/* Per-Module Reset Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Per-Module Progress Reset
            </h3>
            <p className="text-xs text-slate-500">
              Clear scores for an individual training module to practice from scratch without losing your other work.
            </p>
          </div>
          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-700">Confirm full wipe?</span>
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
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 transition-colors whitespace-nowrap"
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
