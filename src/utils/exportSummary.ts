import { COMPETENCY_META } from '../data/roadmap';
import type { CompetencyKey, UserProgressState } from '../types';
import type { ReadinessBreakdown } from './mentorEngine';
import {
  computeCareerReadinessDashboard,
  type CareerReadinessDashboardData,
} from './careerReadiness';
import {
  evaluateAchievements,
  type AchievementsSummary,
  type EvaluatedAchievement,
} from './achievements';

export type SummaryCardTheme = 'dark' | 'light';

export interface CompetencyExportItem {
  key: CompetencyKey;
  label: string;
  shortLabel: string;
  score: number;
  status: 'Job-Ready' | 'In Progress' | 'Foundation Needed';
}

export interface CareerExportPayload {
  candidateName: string;
  targetRole: string;
  generatedDateIso: string;
  generatedDateLabel: string;
  level: number;
  xp: number;
  levelTitle: string;
  overallReadinessPct: number;
  dashboard: CareerReadinessDashboardData;
  achievements: AchievementsSummary;
  unlockedAchievements: EvaluatedAchievement[];
  lockedAchievements: EvaluatedAchievement[];
  competencies: CompetencyExportItem[];
  topCompetencies: CompetencyExportItem[];
  nextRecommendedTitle: string;
  nextRecommendedReason: string;
}

export interface BuildExportOptions {
  candidateName?: string;
  targetRole?: string;
  now?: Date;
}

function getCompetencyStatus(score: number): CompetencyExportItem['status'] {
  if (score >= 80) return 'Job-Ready';
  if (score >= 45) return 'In Progress';
  return 'Foundation Needed';
}

export function formatExportDateLabel(date: Date): string {
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function sanitizeExportFilename(
  candidateName: string,
  suffix: 'summary-card' | 'career-readiness-report',
  extension: 'png' | 'pdf',
  dateIso: string
): string {
  const cleanedName = candidateName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);

  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
    ? dateIso
    : new Date().toISOString().slice(0, 10);

  return cleanedName
    ? `logisim-pro-${cleanedName}-${suffix}-${safeDate}.${extension}`
    : `logisim-pro-${suffix}-${safeDate}.${extension}`;
}

/**
 * Pure deterministic builder aggregating Career Readiness progress,
 * 7 training modules, 8 competencies, and 8 achievements into an exportable snapshot.
 */
export function buildCareerExportPayload(
  progress: UserProgressState,
  readiness: ReadinessBreakdown,
  xpInfo: { level: number },
  options: BuildExportOptions = {}
): CareerExportPayload {
  const now = options.now ?? new Date();
  const generatedDateIso = now.toISOString().slice(0, 10);
  const generatedDateLabel = formatExportDateLabel(now);

  const dashboard = computeCareerReadinessDashboard(progress, readiness.overallScore);
  const achievements = evaluateAchievements(progress);

  const competencies: CompetencyExportItem[] = (
    Object.keys(COMPETENCY_META) as CompetencyKey[]
  ).map((key) => {
    const score = Math.max(0, Math.min(100, Math.round(readiness.competencies[key] ?? 0)));
    return {
      key,
      label: COMPETENCY_META[key].label,
      shortLabel: COMPETENCY_META[key].shortLabel,
      score,
      status: getCompetencyStatus(score),
    };
  });

  const topCompetencies = [...competencies]
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const candidateName = (options.candidateName ?? '').trim() || 'Supply Chain Candidate';
  const targetRole = (options.targetRole ?? '').trim() || 'Supply Chain & Logistics Operations';

  return {
    candidateName,
    targetRole,
    generatedDateIso,
    generatedDateLabel,
    level: xpInfo.level,
    xp: progress.xp,
    levelTitle: readiness.levelTitle,
    overallReadinessPct: dashboard.overallReadinessPct,
    dashboard,
    achievements,
    unlockedAchievements: achievements.achievements.filter((a) => a.unlocked),
    lockedAchievements: achievements.achievements.filter((a) => !a.unlocked),
    competencies,
    topCompetencies,
    nextRecommendedTitle: readiness.nextRecommendedAction.title,
    nextRecommendedReason: readiness.nextRecommendedAction.reason,
  };
}

/**
 * Formats a clean, recruiter- and LinkedIn-friendly plain-text progress summary.
 */
export function formatShareableSummaryText(payload: CareerExportPayload): string {
  const unlockedList =
    payload.unlockedAchievements.length > 0
      ? payload.unlockedAchievements.map((a) => `${a.title} (${a.tier})`).join(', ')
      : 'In progress — first milestone underway';

  const topSkills = payload.topCompetencies
    .map((c) => `${c.shortLabel} ${c.score}%`)
    .join(' · ');

  return [
    `LogiSim Pro — Career Readiness Snapshot (${payload.generatedDateLabel})`,
    `Candidate: ${payload.candidateName} | Focus: ${payload.targetRole}`,
    `Readiness Score: ${payload.overallReadinessPct}% (${payload.levelTitle} · Level ${payload.level} · ${payload.xp.toLocaleString()} XP)`,
    `Modules Completed: ${payload.dashboard.completedModulesCount}/${payload.dashboard.totalModulesCount} (Avg ${payload.dashboard.modulesAvgPct}%)`,
    `Crisis Simulations: ${payload.dashboard.crisisSolvedCount}/${payload.dashboard.crisisTotalCount} solved (${payload.dashboard.directorReadyCount} Director-Ready)`,
    `Achievements Unlocked (${payload.achievements.unlockedCount}/${payload.achievements.totalCount}): ${unlockedList}`,
    `Top Competencies: ${topSkills}`,
  ].join('\n');
}
