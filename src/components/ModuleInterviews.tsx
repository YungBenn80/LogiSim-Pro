import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  Mic,
  MicOff,
  Send,
  Sparkles,
} from 'lucide-react';
import { INTERVIEW_ROLES } from '../data/interviews';
import { gradeInterviewResponseOffline, type InterviewGradeResult } from '../utils/mentorEngine';
import { useApp } from '../context/AppContext';
import {
  AnimatedReveal,
  ReadinessRing,
  SPRING_BOUNCY,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import { InterviewStarVisual } from './CrisisVisuals';

export function ModuleInterviews() {
  const {
    progress,
    recordInterviewScore,
    openAiMentorWithPrompt,
    sessionResume,
    updateModuleWorkspace,
    setLastActivity,
  } = useApp();
  const savedInt = sessionResume.interviews;
  const [selectedRoleId, setSelectedRoleId] = useState<string>(() => {
    const saved = savedInt.selectedRoleId;
    return INTERVIEW_ROLES.some((r) => r.id === saved) ? saved : INTERVIEW_ROLES[0].id;
  });
  const [questionIdx, setQuestionIdx] = useState(() => savedInt.questionIdx);
  const [timedMode, setTimedMode] = useState(() => savedInt.timedMode);
  const [timerPresetSecs, setTimerPresetSecs] = useState<90 | 180>(() => savedInt.timerPresetSecs);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => savedInt.timerPresetSecs);
  const [showHint, setShowHint] = useState(true);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  // Browser-native Web Speech API dictation (100% free, zero API keys)
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const [drafts, setDrafts] = useState<Record<string, string>>(() => ({ ...savedInt.drafts }));
  const [grades, setGrades] = useState<Record<string, InterviewGradeResult>>({});

  const activeRole =
    INTERVIEW_ROLES.find((r) => r.id === selectedRoleId) ?? INTERVIEW_ROLES[0];
  const clampedQIdx = Math.min(Math.max(0, questionIdx), activeRole.questions.length - 1);
  const activeQuestion = activeRole.questions[clampedQIdx] ?? activeRole.questions[0];

  useEffect(() => {
    updateModuleWorkspace('interviews', {
      selectedRoleId,
      questionIdx: clampedQIdx,
      drafts,
      timedMode,
      timerPresetSecs,
    });
    const draftLen = (drafts[activeQuestion.id] ?? '').trim().length;
    const prevScore = progress.interviewScores[activeQuestion.id];
    setLastActivity({
      module: 'interviews',
      moduleBadge: 'Module E · Mock Interviews',
      title: `${activeRole.title} · Q${clampedQIdx + 1} of ${activeRole.questions.length}`,
      detail:
        draftLen > 0 && !prevScore
          ? `Draft in progress (${draftLen} chars saved)`
          : prevScore
          ? `Best score: ${prevScore}% · ${activeQuestion.type}`
          : activeQuestion.type,
      inProgress: !prevScore || draftLen > 0,
    });
  }, [
    selectedRoleId,
    clampedQIdx,
    drafts,
    timedMode,
    timerPresetSecs,
    activeRole.title,
    activeRole.questions.length,
    activeQuestion.id,
    activeQuestion.type,
    progress.interviewScores,
    updateModuleWorkspace,
    setLastActivity,
  ]);

  useEffect(() => {
    setSecondsLeft(timerPresetSecs);
    setShowModelAnswer(false);
  }, [activeQuestion.id, timedMode, timerPresetSecs]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleVoiceDictation = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechCtor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setVoiceNotice('Voice dictation requires Chrome, Edge, or Safari with microphone access. You can type your answer below.');
      return;
    }

    try {
      const rec = new SpeechCtor();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';
      const targetQuestionId = activeQuestion.id;

      rec.onresult = (event) => {
        let added = '';
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            added += `${event.results[i][0].transcript.trim()} `;
          }
        }
        if (added.trim()) {
          setDrafts((prev) => ({
            ...prev,
            [targetQuestionId]: `${prev[targetQuestionId] ? `${prev[targetQuestionId].trim()} ` : ''}${added.trim()}`,
          }));
        }
      };

      rec.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Microphone access unavailable or cancelled. You can continue typing your response.');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setVoiceNotice(null);
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceNotice('Unable to start browser speech recognition in this environment.');
    }
  };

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
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module E · Entry-Level & Graduate Assessment Center
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Role-Specific Mock Interview Simulator
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Practice STAR behavioral answers (tailored for candidates with zero prior job experience), technical math, and SAP workflow questions with instant offline rubric grading.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTimedMode((t) => !t)}
            aria-pressed={timedMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              timedMode
                ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-600/60 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1F3438]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {timedMode ? `Recruiter Timer: ${formatClock(secondsLeft)}` : 'Start Timed Screen'}
          </button>

          {timedMode && (
            <button
              type="button"
              onClick={() => setTimerPresetSecs((p) => (p === 90 ? 180 : 90))}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200"
            >
              {timerPresetSecs}s Limit
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              showHint
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-teal-500/50 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-slate-200 bg-white text-slate-600 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Hints: {showHint ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 5-Role Selector Cards */}
      <StaggerGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" stagger={0.04}>
        {INTERVIEW_ROLES.map((role) => {
          const isSelected = role.id === activeRole.id;
          const answeredCount = role.questions.filter(
            (q) => progress.interviewScores[q.id] !== undefined
          ).length;
          return (
            <StaggerItem key={role.id}>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_BOUNCY}
                onClick={() => {
                  setSelectedRoleId(role.id);
                  setQuestionIdx(0);
                }}
                className={`w-full rounded-2xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/75 shadow-[0_8px_20px_-10px_rgba(15,118,110,0.28)] dark:border-teal-400 dark:bg-teal-950/50'
                    : 'border-slate-200/90 bg-white hover:border-indigo-300 shadow-[0_1px_2px_rgba(20,34,35,0.03)] dark:border-[#243B3F] dark:bg-[#122023] dark:hover:border-teal-500/40'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{role.level.split('/')[0]}</span>
                  <span className="font-mono font-semibold text-indigo-700 dark:text-teal-300">
                    {answeredCount}/{role.questions.length}
                  </span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                  {role.title}
                </p>
                <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {role.focusAreas.slice(0, 2).join(' · ')}
                </p>
              </motion.button>
            </StaggerItem>
          );
        })}
      </StaggerGroup>

      {/* Active Interview Question Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Question List Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {activeRole.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{activeRole.summary}</p>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-[#213538]">
              {activeRole.questions.map((q, idx) => {
                const best = progress.interviewScores[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuestionIdx(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                      idx === questionIdx
                        ? 'border-indigo-500 bg-indigo-50/70 font-semibold text-slate-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-white'
                        : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-white dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300 dark:hover:bg-[#1B2F33]'
                    }`}
                  >
                    <span className="truncate">
                      Q{idx + 1}. {q.type}
                    </span>
                    {best !== undefined ? (
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {best}%
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">Open</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-2">
            <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white">
              Interviewer Rubric Focus
            </h4>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeQuestion.rubricNotes}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              Target concepts: {activeQuestion.keyConcepts.join(' · ')}
            </p>
          </div>
        </div>

        {/* Main Answer Editor & Instant Grading Panel */}
        <div className="lg:col-span-8 space-y-4">
          <TabPanelTransition panelKey={activeQuestion.id}>
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-700 dark:text-teal-300">
                {activeRole.title} · {activeQuestion.type}
              </span>
              {progress.interviewScores[activeQuestion.id] !== undefined && (
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Best Score: {progress.interviewScores[activeQuestion.id]}%
                </span>
              )}
            </div>

            <h3 className="font-display text-lg font-bold leading-snug text-slate-900 dark:text-white">
              {activeQuestion.prompt}
            </h3>

            <AnimatedReveal show={showHint}>
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs leading-relaxed text-indigo-950 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100">
                <span className="font-semibold">Guided Coaching Hint: </span>
                {activeQuestion.hint}
              </div>
            </AnimatedReveal>

            <form onSubmit={handleGradeAnswer} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="interview-answer-box"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Your Spoken / Written Interview Response
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleVoiceDictation}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isListening
                        ? 'border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500/60 dark:bg-rose-950/50 dark:text-rose-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-400 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200'
                    }`}
                  >
                    {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    {isListening ? 'Stop Dictation' : 'Voice Dictate (Free)'}
                  </button>
                  {activeQuestion.starTemplate && (
                    <button
                      type="button"
                      onClick={handleInsertStarTemplate}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Insert Beginner STAR Template
                    </button>
                  )}
                </div>
              </div>

              {voiceNotice && (
                <p className="text-xs text-amber-700 dark:text-amber-300">{voiceNotice}</p>
              )}

              {/* Live Interactive STAR Structure Tracker */}
              <InterviewStarVisual draft={currentDraft} />

              <textarea
                id="interview-answer-box"
                rows={7}
                value={currentDraft}
                onChange={(e) =>
                  setDrafts((prev) => ({ ...prev, [activeQuestion.id]: e.target.value }))
                }
                placeholder="Write how you would answer the interviewer. Include formulas, SAP T-codes, or concrete metrics where relevant..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer((v) => !v)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1F3438]"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 whitespace-nowrap dark:border-teal-700/60 dark:bg-teal-950/50 dark:text-teal-200 dark:hover:bg-teal-900/50"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Ask AI Mentor Critique
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!currentDraft.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  <Send className="h-3.5 w-3.5" />
                  Grade My Response
                </button>
              </div>
            </form>

            {/* Offline Rubric Grade Output with Visual Score Ring */}
            <AnimatedReveal show={Boolean(currentGrade)}>
              {currentGrade && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 dark:border-[#243B3F] dark:bg-[#152528]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-[#243B3F]">
                    <div className="flex items-center gap-3">
                      <ReadinessRing percentage={currentGrade.score} size={54} strokeWidth={5.5} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-teal-400" />
                          <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            Mentor Rubric Evaluation
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 font-mono text-xs font-bold tabular-nums ${
                            currentGrade.score >= 70
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : currentGrade.score >= 50
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {currentGrade.score}/100 · {currentGrade.band}
                        </p>
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {currentGrade.feedbackSteps.map((step) => (
                      <li
                        key={step}
                        className="rounded-lg border border-slate-200 bg-white p-3 dark:border-[#243B3F] dark:bg-[#122023]"
                      >
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </AnimatedReveal>

            {/* Model Answer Accordion */}
            <AnimatedReveal show={showModelAnswer}>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100">
                <p className="font-bold text-emerald-900 dark:text-emerald-300">
                  Director-Grade Model Answer ({activeQuestion.type})
                </p>
                <p className="mt-1.5">{activeQuestion.modelAnswer}</p>
              </div>
            </AnimatedReveal>
          </div>
          </TabPanelTransition>
        </div>
      </div>
    </div>
  );
}
