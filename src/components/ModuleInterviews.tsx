import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  Send,
  Sparkles,
} from 'lucide-react';
import { INTERVIEW_ROLES } from '../data/interviews';
import { gradeInterviewResponseOffline, type InterviewGradeResult } from '../utils/mentorEngine';
import { useApp } from '../context/AppContext';
import { TabPanelTransition } from './MotionPrimitives';

export function ModuleInterviews() {
  const { progress, recordInterviewScore, openAiMentorWithPrompt } = useApp();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(INTERVIEW_ROLES[0].id);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [timedMode, setTimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [showHint, setShowHint] = useState(true);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [grades, setGrades] = useState<Record<string, InterviewGradeResult>>({});

  const activeRole =
    INTERVIEW_ROLES.find((r) => r.id === selectedRoleId) ?? INTERVIEW_ROLES[0];
  const activeQuestion = activeRole.questions[questionIdx] ?? activeRole.questions[0];

  useEffect(() => {
    setSecondsLeft(180);
    setShowModelAnswer(false);
  }, [activeQuestion.id, timedMode]);

  useEffect(() => {
    if (!timedMode || secondsLeft <= 0) return;
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [timedMode, secondsLeft]);

  const currentDraft = drafts[activeQuestion.id] ?? '';
  const currentGrade = grades[activeQuestion.id];

  const handleInsertStarTemplate = () => {
    if (!activeQuestion.starTemplate) return;
    const tpl = [
      `Situation: ${activeQuestion.starTemplate.situation}`,
      `Task: ${activeQuestion.starTemplate.task}`,
      `Action: ${activeQuestion.starTemplate.action}`,
      `Result: ${activeQuestion.starTemplate.result}`,
    ].join('\n\n');
    setDrafts((prev) => ({ ...prev, [activeQuestion.id]: tpl }));
  };

  const handleGradeAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDraft.trim()) return;
    const result = gradeInterviewResponseOffline(activeQuestion, currentDraft);
    setGrades((prev) => ({ ...prev, [activeQuestion.id]: result }));
    recordInterviewScore(activeQuestion.id, result.score);
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            Module E · Entry-Level & Graduate Assessment Center
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
            Role-Specific Mock Interview Simulator
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Practice STAR behavioral answers (tailored for candidates with zero prior job experience), technical math, and SAP workflow questions with instant offline rubric grading.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTimedMode((t) => !t)}
            aria-pressed={timedMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              timedMode
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {timedMode ? `Timed Mode: ${formatClock(secondsLeft)}` : 'Untimed Practice'}
          </button>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              showHint
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Hints: {showHint ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 5-Role Selector Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {INTERVIEW_ROLES.map((role) => {
          const isSelected = role.id === activeRole.id;
          const answeredCount = role.questions.filter(
            (q) => progress.interviewScores[q.id] !== undefined
          ).length;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => {
                setSelectedRoleId(role.id);
                setQuestionIdx(0);
              }}
              className={`rounded-2xl border p-3.5 text-left hover:-translate-y-0.5 ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/75 shadow-[0_8px_20px_-10px_rgba(15,118,110,0.28)]'
                  : 'border-slate-200/90 bg-white hover:border-indigo-300 shadow-[0_1px_2px_rgba(20,34,35,0.03)]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{role.level.split('/')[0]}</span>
                <span className="font-mono font-semibold text-indigo-700">
                  {answeredCount}/{role.questions.length}
                </span>
              </div>
              <p className="mt-1 font-display text-sm font-bold text-slate-900">{role.title}</p>
              <p className="mt-1 truncate text-[11px] text-slate-500">
                {role.focusAreas.slice(0, 2).join(' · ')}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Interview Question Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Question List Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">{activeRole.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{activeRole.summary}</p>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              {activeRole.questions.map((q, idx) => {
                const best = progress.interviewScores[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuestionIdx(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                      idx === questionIdx
                        ? 'border-indigo-500 bg-indigo-50/70 font-semibold text-slate-900'
                        : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="truncate">
                      Q{idx + 1}. {q.type}
                    </span>
                    {best !== undefined ? (
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {best}%
                      </span>
                    ) : (
                      <span className="text-slate-400">Open</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            <h4 className="font-display text-xs font-bold text-slate-900">
              Interviewer Rubric Focus
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">{activeQuestion.rubricNotes}</p>
            <p className="text-[11px] text-slate-500 pt-1">
              Target concepts: {activeQuestion.keyConcepts.join(' · ')}
            </p>
          </div>
        </div>

        {/* Main Answer Editor & Instant Grading Panel */}
        <div className="lg:col-span-8 space-y-4">
          <TabPanelTransition panelKey={activeQuestion.id}>
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-semibold text-indigo-700">
                {activeRole.title} · {activeQuestion.type}
              </span>
              {progress.interviewScores[activeQuestion.id] !== undefined && (
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Best Score: {progress.interviewScores[activeQuestion.id]}%
                </span>
              )}
            </div>

            <h3 className="font-display text-lg font-bold leading-snug text-slate-900">
              {activeQuestion.prompt}
            </h3>

            {showHint && (
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-indigo-950">
                <span className="font-semibold">Guided Coaching Hint: </span>
                {activeQuestion.hint}
              </div>
            )}

            <form onSubmit={handleGradeAnswer} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="interview-answer-box"
                  className="text-xs font-semibold text-slate-700"
                >
                  Your Spoken / Written Interview Response
                </label>
                {activeQuestion.starTemplate && (
                  <button
                    type="button"
                    onClick={handleInsertStarTemplate}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Insert Beginner STAR Template
                  </button>
                )}
              </div>

              <textarea
                id="interview-answer-box"
                rows={7}
                value={currentDraft}
                onChange={(e) =>
                  setDrafts((prev) => ({ ...prev, [activeQuestion.id]: e.target.value }))
                }
                placeholder="Write how you would answer the interviewer. Include formulas, SAP T-codes, or concrete metrics where relevant..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer((v) => !v)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {showModelAnswer ? 'Hide Model Answer' : 'View Model Answer'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openAiMentorWithPrompt(
                        `Please critique my answer for a ${activeRole.title} interview question.\n\nQuestion: ${activeQuestion.prompt}\n\nMy Answer: ${currentDraft || '(No draft yet — please coach me on how to structure it)'}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Ask AI Mentor Critique
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!currentDraft.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap"
                >
                  <Send className="h-3.5 w-3.5" />
                  Grade My Response
                </button>
              </div>
            </form>

            {/* Offline Rubric Grade Output */}
            {currentGrade && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    <span className="font-display text-sm font-bold text-slate-900">
                      Mentor Rubric Evaluation
                    </span>
                  </div>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      currentGrade.score >= 70
                        ? 'text-emerald-700'
                        : currentGrade.score >= 50
                        ? 'text-amber-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {currentGrade.score}/100 · {currentGrade.band}
                  </span>
                </div>

                <ul className="space-y-2 text-xs leading-relaxed text-slate-700">
                  {currentGrade.feedbackSteps.map((step) => (
                    <li key={step} className="rounded-lg border border-slate-200 bg-white p-3">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Model Answer Accordion */}
            {showModelAnswer && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950">
                <p className="font-bold text-emerald-900">
                  Director-Grade Model Answer ({activeQuestion.type})
                </p>
                <p className="mt-1.5">{activeQuestion.modelAnswer}</p>
              </div>
            )}
          </div>
          </TabPanelTransition>
        </div>
      </div>
    </div>
  );
}
