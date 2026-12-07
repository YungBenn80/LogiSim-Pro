import { jsPDF } from 'jspdf';
import {
  sanitizeExportFilename,
  type CareerExportPayload,
  type SummaryCardTheme,
} from './exportSummary';
import type { AchievementAccent } from './achievements';

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 675;
const CARD_SCALE = 2;

interface Palette {
  bgStart: string;
  bgEnd: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  track: string;
  tealStart: string;
  tealEnd: string;
  emeraldStart: string;
  emeraldEnd: string;
  amberStart: string;
  amberEnd: string;
  accentText: string;
}

const DARK_PALETTE: Palette = {
  bgStart: '#0C1719',
  bgEnd: '#122629',
  surface: '#132326',
  surfaceAlt: '#172A2E',
  border: '#243C40',
  divider: '#1F3438',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  track: '#1D3337',
  tealStart: '#0F766E',
  tealEnd: '#2DD4BF',
  emeraldStart: '#059669',
  emeraldEnd: '#34D399',
  amberStart: '#D97706',
  amberEnd: '#FBBF24',
  accentText: '#5EEAD4',
};

const LIGHT_PALETTE: Palette = {
  bgStart: '#F9FBFA',
  bgEnd: '#EAF3F1',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F8F7',
  border: '#D6E2E0',
  divider: '#E2ECEA',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  track: '#E2E8F0',
  tealStart: '#0F766E',
  tealEnd: '#14B8A6',
  emeraldStart: '#059669',
  emeraldEnd: '#10B981',
  amberStart: '#D97706',
  amberEnd: '#F59E0B',
  accentText: '#0F766E',
};

const BADGE_ACCENT_HEX: Record<AchievementAccent, { fill: string; stroke: string }> = {
  amber: { fill: '#D97706', stroke: '#FCD34D' },
  teal: { fill: '#0F766E', stroke: '#5EEAD4' },
  emerald: { fill: '#059669', stroke: '#6EE7B7' },
  indigo: { fill: '#4338CA', stroke: '#A5B4FC' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result.trimEnd()}…`;
}

function drawBrandMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, '#134E4A');
  grad.addColorStop(1, '#0F766E');
  drawRoundedRect(ctx, x, y, size, size, size * 0.24);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Isometric hexagon logistics mark inside emblem
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.3;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner route node
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.45, cy + r * 0.15);
  ctx.lineTo(cx, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.48, cy + r * 0.15);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.35, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#FBBF24';
  ctx.fill();
  ctx.restore();
}

function drawMiniBadgeCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  accent: AchievementAccent,
  unlocked: boolean
) {
  ctx.save();
  const colors = BADGE_ACCENT_HEX[accent];

  // Hex medallion shape
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const px = cx + radius * Math.cos(angle);
    const py = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  if (unlocked) {
    ctx.fillStyle = colors.fill;
    ctx.fill();
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Crisp white checkmark inside
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.35, cy + radius * 0.02);
    ctx.lineTo(cx - radius * 0.08, cy + radius * 0.3);
    ctx.lineTo(cx + radius * 0.38, cy - radius * 0.26);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else {
    ctx.setLineDash([3, 2]);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/**
 * Renders a crisp 2x retina (2400x1350) shareable summary card PNG data URL
 * directly from structured Career Readiness and Achievements data.
 */
export function renderSummaryCardToDataUrl(
  payload: CareerExportPayload,
  theme: SummaryCardTheme
): string {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH * CARD_SCALE;
  canvas.height = CARD_HEIGHT * CARD_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas rendering context.');
  }

  ctx.scale(CARD_SCALE, CARD_SCALE);
  const p = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
  const sansFont = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  // 1. Background canvas gradient
  const bgGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bgGrad.addColorStop(0, p.bgStart);
  bgGrad.addColorStop(1, p.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle architectural outer frame
  drawRoundedRect(ctx, 20, 20, CARD_WIDTH - 40, CARD_HEIGHT - 40, 22);
  ctx.fillStyle = p.surface;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // 2. Top Header Band
  drawBrandMark(ctx, 52, 46, 38);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 18px ${sansFont}`;
  ctx.fillText('LogiSim Pro', 102, 64);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 12px ${sansFont}`;
  ctx.fillText('Supply Chain & Logistics Career Readiness Summary', 102, 81);

  ctx.textAlign = 'right';
  ctx.fillStyle = p.accentText;
  ctx.font = `600 12px ${monoFont}`;
  ctx.fillText(`SNAPSHOT · ${payload.generatedDateLabel.toUpperCase()}`, CARD_WIDTH - 52, 64);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 12px ${monoFont}`;
  ctx.fillText(
    `LEVEL ${payload.level} · ${payload.xp.toLocaleString()} XP · ${payload.levelTitle}`,
    CARD_WIDTH - 52,
    82
  );
  ctx.textAlign = 'left';

  // Header divider
  ctx.beginPath();
  ctx.moveTo(52, 102);
  ctx.lineTo(CARD_WIDTH - 52, 102);
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.stroke();

  // 3. Candidate Identity Row
  ctx.fillStyle = p.textPrimary;
  ctx.font = `800 30px ${sansFont}`;
  ctx.fillText(truncateText(ctx, payload.candidateName, 640), 52, 145);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `500 15px ${sansFont}`;
  ctx.fillText(truncateText(ctx, payload.targetRole, 640), 52, 170);

  // Right-side summary KPI badge (clean unboxed typographic anchor)
  ctx.textAlign = 'right';
  ctx.fillStyle = p.textMuted;
  ctx.font = `600 12px ${sansFont}`;
  ctx.fillText('ACHIEVEMENTS COLLECTION', CARD_WIDTH - 52, 138);
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 22px ${monoFont}`;
  ctx.fillText(
    `${payload.achievements.unlockedCount}/${payload.achievements.totalCount} Unlocked (${payload.achievements.completionPct}%)`,
    CARD_WIDTH - 52,
    166
  );
  ctx.textAlign = 'left';

  // 4. Left Column: Concentric 3-Ring Radial Readiness Dial
  const leftPanelX = 52;
  const leftPanelY = 196;
  const leftPanelW = 340;
  const leftPanelH = 408;

  drawRoundedRect(ctx, leftPanelX, leftPanelY, leftPanelW, leftPanelH, 16);
  ctx.fillStyle = p.surfaceAlt;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  const dialCx = leftPanelX + leftPanelW / 2;
  const dialCy = leftPanelY + 148;

  const rings = [
    {
      pct: payload.overallReadinessPct,
      r: 102,
      w: 13,
      c1: p.tealStart,
      c2: p.tealEnd,
      label: 'Overall',
      ratio: `Lvl ${payload.level}`,
      swatch: p.tealEnd,
    },
    {
      pct: payload.dashboard.modulesAvgPct,
      r: 82,
      w: 12,
      c1: p.emeraldStart,
      c2: p.emeraldEnd,
      label: 'Modules',
      ratio: `${payload.dashboard.completedModulesCount}/${payload.dashboard.totalModulesCount}`,
      swatch: p.emeraldEnd,
    },
    {
      pct: payload.dashboard.crisisPct,
      r: 63,
      w: 11,
      c1: p.amberStart,
      c2: p.amberEnd,
      label: 'Crises',
      ratio: `${payload.dashboard.crisisSolvedCount}/${payload.dashboard.crisisTotalCount}`,
      swatch: p.amberEnd,
    },
  ];

  for (const ring of rings) {
    // Track
    ctx.beginPath();
    ctx.arc(dialCx, dialCy, ring.r, 0, Math.PI * 2);
    ctx.strokeStyle = p.track;
    ctx.lineWidth = ring.w;
    ctx.stroke();

    // Arc
    if (ring.pct > 0) {
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (Math.PI * 2 * Math.min(100, ring.pct)) / 100;
      const arcGrad = ctx.createLinearGradient(
        dialCx - ring.r,
        dialCy - ring.r,
        dialCx + ring.r,
        dialCy + ring.r
      );
      arcGrad.addColorStop(0, ring.c1);
      arcGrad.addColorStop(1, ring.c2);

      ctx.beginPath();
      ctx.arc(dialCx, dialCy, ring.r, startAngle, endAngle);
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = ring.w;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  // Dial center readout
  ctx.textAlign = 'center';
  ctx.fillStyle = p.textPrimary;
  ctx.font = `800 34px ${monoFont}`;
  ctx.fillText(`${payload.overallReadinessPct}%`, dialCx, dialCy + 8);
  ctx.fillStyle = p.accentText;
  ctx.font = `600 12px ${sansFont}`;
  ctx.fillText('Career Readiness', dialCx, dialCy + 28);
  ctx.textAlign = 'left';

  // Ring legend rows below dial
  const legendTop = leftPanelY + 286;
  ctx.beginPath();
  ctx.moveTo(leftPanelX + 20, legendTop - 10);
  ctx.lineTo(leftPanelX + leftPanelW - 20, legendTop - 10);
  ctx.strokeStyle = p.divider;
  ctx.lineWidth = 1;
  ctx.stroke();

  rings.forEach((ring, idx) => {
    const rowY = legendTop + 14 + idx * 34;
    ctx.beginPath();
    ctx.arc(leftPanelX + 28, rowY - 4, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = ring.swatch;
    ctx.fill();

    ctx.fillStyle = p.textSecondary;
    ctx.font = `600 13px ${sansFont}`;
    ctx.fillText(ring.label, leftPanelX + 42, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 13px ${monoFont}`;
    ctx.fillText(`${ring.pct}%`, leftPanelX + leftPanelW - 24, rowY);

    ctx.fillStyle = p.textMuted;
    ctx.font = `500 12px ${monoFont}`;
    ctx.fillText(ring.ratio, leftPanelX + leftPanelW - 76, rowY);
    ctx.textAlign = 'left';
  });

  // 5. Right Column: 4 KPI Strip + Competencies + Unlocked Achievements
  const rightX = 416;
  const rightW = CARD_WIDTH - 52 - rightX;

  // 4-Metric Top Strip
  const kpiGap = 12;
  const kpiW = (rightW - kpiGap * 3) / 4;
  const kpiH = 92;
  const sapMod = payload.dashboard.modules.find((m) => m.id === 'sap');
  const kpis = [
    {
      label: 'Modules Done',
      value: `${payload.dashboard.completedModulesCount}/${payload.dashboard.totalModulesCount}`,
      sub: `Avg ${payload.dashboard.modulesAvgPct}%`,
    },
    {
      label: 'Crisis Cases',
      value: `${payload.dashboard.crisisSolvedCount}/${payload.dashboard.crisisTotalCount}`,
      sub: `${payload.dashboard.directorReadyCount} Director-Ready`,
    },
    {
      label: 'SAP S/4HANA',
      value: `${sapMod?.completedCount ?? 0}/${sapMod?.totalCount ?? 18}`,
      sub: `${sapMod?.pct ?? 0}% verified`,
    },
    {
      label: 'Badges Earned',
      value: `${payload.achievements.unlockedCount}/${payload.achievements.totalCount}`,
      sub: `${payload.achievements.completionPct}% complete`,
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = rightX + idx * (kpiW + kpiGap);
    drawRoundedRect(ctx, x, leftPanelY, kpiW, kpiH, 12);
    ctx.fillStyle = p.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = p.textMuted;
    ctx.font = `600 11px ${sansFont}`;
    ctx.fillText(kpi.label, x + 14, leftPanelY + 24);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 22px ${monoFont}`;
    ctx.fillText(kpi.value, x + 14, leftPanelY + 56);

    ctx.fillStyle = p.accentText;
    ctx.font = `500 11px ${sansFont}`;
    ctx.fillText(truncateText(ctx, kpi.sub, kpiW - 28), x + 14, leftPanelY + 77);
  });

  // Lower Two-Column Split inside Right Side
  const lowerY = leftPanelY + kpiH + 16;
  const lowerH = leftPanelH - kpiH - 16;
  const halfGap = 16;
  const halfW = (rightW - halfGap) / 2;

  // Panel A: Top Core Competencies
  drawRoundedRect(ctx, rightX, lowerY, halfW, lowerH, 14);
  ctx.fillStyle = p.surfaceAlt;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 14px ${sansFont}`;
  ctx.fillText('Top Job Competencies', rightX + 18, lowerY + 28);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 11px ${sansFont}`;
  ctx.fillText('Highest scores across 8 supply chain pillars', rightX + 18, lowerY + 46);

  payload.topCompetencies.forEach((comp, idx) => {
    const rowY = lowerY + 80 + idx * 54;
    ctx.fillStyle = p.textSecondary;
    ctx.font = `600 13px ${sansFont}`;
    ctx.fillText(truncateText(ctx, comp.shortLabel, halfW - 86), rightX + 18, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 13px ${monoFont}`;
    ctx.fillText(`${comp.score}%`, rightX + halfW - 18, rowY);
    ctx.textAlign = 'left';

    const barX = rightX + 18;
    const barY = rowY + 10;
    const barW = halfW - 36;
    drawRoundedRect(ctx, barX, barY, barW, 8, 4);
    ctx.fillStyle = p.track;
    ctx.fill();

    if (comp.score > 0) {
      const fillW = Math.max(8, (barW * comp.score) / 100);
      drawRoundedRect(ctx, barX, barY, fillW, 8, 4);
      ctx.fillStyle =
        comp.score >= 70 ? p.emeraldEnd : comp.score >= 35 ? p.tealEnd : p.amberEnd;
      ctx.fill();
    }
  });

  // Panel B: Unlocked Visual Achievements
  const achX = rightX + halfW + halfGap;
  drawRoundedRect(ctx, achX, lowerY, halfW, lowerH, 14);
  ctx.fillStyle = p.surfaceAlt;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 14px ${sansFont}`;
  ctx.fillText('Earned Milestone Badges', achX + 18, lowerY + 28);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 11px ${sansFont}`;
  ctx.fillText(
    payload.unlockedAchievements.length > 0
      ? `${payload.unlockedAchievements.length} verified operational achievements`
      : 'Complete modules or crises to unlock badges',
    achX + 18,
    lowerY + 46
  );

  const featuredBadges =
    payload.unlockedAchievements.length > 0
      ? payload.unlockedAchievements.slice(0, 4)
      : payload.achievements.achievements.slice(0, 4);

  featuredBadges.forEach((badge, idx) => {
    const rowY = lowerY + 74 + idx * 54;
    drawMiniBadgeCrest(ctx, achX + 33, rowY + 12, 15, badge.accent, badge.unlocked);

    ctx.fillStyle = badge.unlocked ? p.textPrimary : p.textSecondary;
    ctx.font = `700 13px ${sansFont}`;
    ctx.fillText(truncateText(ctx, badge.title, halfW - 78), achX + 58, rowY + 9);

    ctx.fillStyle = badge.unlocked ? p.accentText : p.textMuted;
    ctx.font = `500 11px ${monoFont}`;
    const subMeta = badge.unlocked
      ? `${badge.tier} Tier · Unlocked`
      : `${badge.currentValue}/${badge.targetValue} ${badge.unitLabel} · ${badge.progressPct}%`;
    ctx.fillText(truncateText(ctx, subMeta, halfW - 78), achX + 58, rowY + 26);
  });

  if (payload.unlockedAchievements.length > 4) {
    ctx.textAlign = 'right';
    ctx.fillStyle = p.accentText;
    ctx.font = `600 11px ${monoFont}`;
    ctx.fillText(
      `+${payload.unlockedAchievements.length - 4} more unlocked`,
      achX + halfW - 18,
      lowerY + 28
    );
    ctx.textAlign = 'left';
  }

  // 6. Quiet Footer
  ctx.fillStyle = p.textMuted;
  ctx.font = `500 11px ${sansFont}`;
  ctx.fillText(
    'LogiSim Pro · Offline Supply Chain, ERP & SAP S/4HANA Training Simulator',
    52,
    CARD_HEIGHT - 34
  );

  ctx.textAlign = 'right';
  ctx.font = `600 11px ${monoFont}`;
  ctx.fillText(
    `Next Focus: ${truncateText(ctx, payload.nextRecommendedTitle, 380)}`,
    CARD_WIDTH - 52,
    CARD_HEIGHT - 34
  );
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png', 1.0);
}

/**
 * Generates and downloads a 2x retina PNG Summary Card file.
 */
export function downloadSummaryCardPng(
  payload: CareerExportPayload,
  theme: SummaryCardTheme
): string {
  const dataUrl = renderSummaryCardToDataUrl(payload, theme);
  const filename = sanitizeExportFilename(
    payload.candidateName,
    'summary-card',
    'png',
    payload.generatedDateIso
  );

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}

/**
 * Generates and downloads a structured single-page executive A4 PDF Career Readiness Report.
 */
export function downloadCareerReadinessPdf(payload: CareerExportPayload): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 210;
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = 0;

  // 1. Deep Petrol Executive Header Band
  doc.setFillColor(14, 34, 37);
  doc.rect(0, 0, pageW, 40, 'F');

  // Teal accent rule
  doc.setFillColor(20, 184, 166);
  doc.rect(0, 40, pageW, 1.4, 'F');

  // Brand emblem square
  doc.setFillColor(15, 118, 110);
  doc.roundedRect(margin, 10, 11, 11, 2.2, 2.2, 'F');
  doc.setDrawColor(153, 246, 228);
  doc.setLineWidth(0.5);
  doc.line(margin + 2.8, 17, margin + 5.5, 13.3);
  doc.line(margin + 5.5, 13.3, margin + 8.2, 17);
  doc.setFillColor(251, 191, 36);
  doc.circle(margin + 5.5, 18.2, 0.9, 'F');

  doc.setTextColor(94, 234, 212);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LOGISIM PRO  ·  CAREER READINESS & ACHIEVEMENTS REPORT', margin + 14.5, 14.5);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.text(payload.candidateName, margin + 14.5, 22.5);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `${payload.targetRole}  |  ${payload.levelTitle}  ·  Level ${payload.level} (${payload.xp.toLocaleString()} XP)`,
    margin,
    33
  );

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8.5);
  doc.text(`Generated ${payload.generatedDateLabel}`, pageW - margin, 14.5, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.text(`${payload.overallReadinessPct}%`, pageW - margin, 26, { align: 'right' });
  doc.setTextColor(94, 234, 212);
  doc.setFontSize(7.5);
  doc.text('OVERALL READINESS', pageW - margin, 31.5, { align: 'right' });

  // 2. Executive KPI Summary Strip
  y = 48;
  const kpiW = (contentW - 9) / 4;
  const sapMod = payload.dashboard.modules.find((m) => m.id === 'sap');
  const kpiCards = [
    {
      label: 'MODULES COMPLETED',
      val: `${payload.dashboard.completedModulesCount} / ${payload.dashboard.totalModulesCount}`,
      sub: `Avg ${payload.dashboard.modulesAvgPct}% across tracks`,
    },
    {
      label: 'CRISIS SIMULATIONS',
      val: `${payload.dashboard.crisisSolvedCount} / ${payload.dashboard.crisisTotalCount}`,
      sub: `${payload.dashboard.directorReadyCount} Director-Ready`,
    },
    {
      label: 'SAP S/4HANA LAB',
      val: `${sapMod?.completedCount ?? 0} / ${sapMod?.totalCount ?? 18}`,
      sub: `${sapMod?.pct ?? 0}% workflows & tickets`,
    },
    {
      label: 'ACHIEVEMENTS',
      val: `${payload.achievements.unlockedCount} / ${payload.achievements.totalCount}`,
      sub: `${payload.achievements.completionPct}% badges unlocked`,
    },
  ];

  kpiCards.forEach((item, idx) => {
    const x = margin + idx * (kpiW + 3);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, kpiW, 20, 2.2, 2.2, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.text(item.label, x + 3.2, y + 5.5);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12.5);
    doc.text(item.val, x + 3.2, y + 12.5);

    doc.setTextColor(15, 118, 110);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(item.sub, x + 3.2, y + 17.5);
  });

  // 3. Training Modules Breakdown Table
  y += 28;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('1. Training Modules Progress', margin, y);

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `Average completion: ${payload.dashboard.modulesAvgPct}%`,
    pageW - margin,
    y,
    { align: 'right' }
  );

  y += 3.5;
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentW, 6.5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.3);
  doc.text('MODULE', margin + 2.5, y + 4.4);
  doc.text('STATUS', margin + 84, y + 4.4);
  doc.text('COMPLETED', margin + 114, y + 4.4);
  doc.text('PROGRESS', pageW - margin - 2.5, y + 4.4, { align: 'right' });

  y += 6.5;
  payload.dashboard.modules.forEach((mod, idx) => {
    const rowH = 7.4;
    if (idx % 2 === 1) {
      doc.setFillColor(250, 252, 252);
      doc.rect(margin, y, contentW, rowH, 'F');
    }
    doc.setDrawColor(236, 240, 244);
    doc.setLineWidth(0.2);
    doc.line(margin, y + rowH, pageW - margin, y + rowH);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`${mod.code} · ${mod.title}`, margin + 2.5, y + 4.9);

    if (mod.status === 'Completed') doc.setTextColor(5, 150, 105);
    else if (mod.status === 'In Progress') doc.setTextColor(15, 118, 110);
    else doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(mod.status, margin + 84, y + 4.9);

    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(`${mod.completedCount}/${mod.totalCount} ${mod.unitLabel}`, margin + 114, y + 4.9);

    // Inline progress bar
    const barX = margin + 144;
    const barW = 21;
    doc.setFillColor(226, 232, 240);
    doc.roundedRect(barX, y + 2.8, barW, 2.2, 1, 1, 'F');
    if (mod.pct > 0) {
      if (mod.pct === 100) doc.setFillColor(16, 185, 129);
      else doc.setFillColor(15, 118, 110);
      doc.roundedRect(barX, y + 2.8, Math.max(1.5, (barW * mod.pct) / 100), 2.2, 1, 1, 'F');
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text(`${mod.pct}%`, pageW - margin - 2.5, y + 4.9, { align: 'right' });

    y += rowH;
  });

  // 4. 8 Core Supply Chain & SAP Competencies (2-column grid)
  y += 8.5;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('2. Core Job Competencies (8 Pillars)', margin, y);
  y += 4.5;

  const colW = (contentW - 6) / 2;
  payload.competencies.forEach((comp, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = margin + col * (colW + 6);
    const itemY = y + row * 12;

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(comp.label, x, itemY + 3.2);

    doc.setTextColor(15, 118, 110);
    doc.setFont('helvetica', 'bold');
    doc.text(`${comp.score}%`, x + colW, itemY + 3.2, { align: 'right' });

    doc.setFillColor(226, 232, 240);
    doc.roundedRect(x, itemY + 5, colW, 2.4, 1, 1, 'F');
    if (comp.score > 0) {
      if (comp.score >= 80) doc.setFillColor(5, 150, 105);
      else if (comp.score >= 45) doc.setFillColor(15, 118, 110);
      else doc.setFillColor(217, 119, 6);
      doc.roundedRect(x, itemY + 5, Math.max(2, (colW * comp.score) / 100), 2.4, 1, 1, 'F');
    }

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.text(comp.status, x, itemY + 10.2);
  });

  // 5. Operational Achievements & Milestone Badges (2-column 4x2 grid)
  y += 53;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('3. Operational Achievements & Badges', margin, y);

  doc.setTextColor(15, 118, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(
    `${payload.achievements.unlockedCount} of ${payload.achievements.totalCount} Unlocked (${payload.achievements.completionPct}%)`,
    pageW - margin,
    y,
    { align: 'right' }
  );

  y += 4;
  payload.achievements.achievements.forEach((badge, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = margin + col * (colW + 6);
    const cardY = y + row * 17.5;
    const cardH = 15.2;

    if (badge.unlocked) {
      doc.setFillColor(240, 253, 250);
      doc.setDrawColor(153, 246, 228);
    } else {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
    }
    doc.setLineWidth(0.3);
    doc.roundedRect(x, cardY, colW, cardH, 2, 2, 'FD');

    // Status indicator emblem (vector checkmark for WinAnsi font safety)
    if (badge.unlocked) {
      doc.setFillColor(15, 118, 110);
      doc.circle(x + 4.5, cardY + 5.2, 2.2, 'F');
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.55);
      doc.line(x + 3.5, cardY + 5.2, x + 4.2, cardY + 6.0);
      doc.line(x + 4.2, cardY + 6.0, x + 5.6, cardY + 4.3);
    } else {
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.4);
      doc.circle(x + 4.5, cardY + 5.2, 2.2, 'S');
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    doc.text(badge.title, x + 9, cardY + 5.7);

    if (badge.unlocked) doc.setTextColor(5, 150, 105);
    else doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.text(
      badge.unlocked ? `${badge.tier.toUpperCase()} · UNLOCKED` : `${badge.tier.toUpperCase()} · ${badge.progressPct}%`,
      x + colW - 3,
      cardY + 5.7,
      { align: 'right' }
    );

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    const reqLine = `${badge.requirementLabel} (${badge.currentValue}/${badge.targetValue} ${badge.unitLabel})`;
    doc.text(doc.splitTextToSize(reqLine, colW - 12)[0] ?? reqLine, x + 9, cardY + 11.4);
  });

  // 6. Quiet Footer
  const footerY = 285;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY - 5, pageW - margin, footerY - 5);

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    `Recommended Next Focus: ${payload.nextRecommendedTitle}`,
    margin,
    footerY
  );
  doc.text(
    'LogiSim Pro · Supply Chain & Logistics Academy',
    pageW - margin,
    footerY,
    { align: 'right' }
  );

  const filename = sanitizeExportFilename(
    payload.candidateName,
    'career-readiness-report',
    'pdf',
    payload.generatedDateIso
  );
  doc.save(filename);
  return filename;
}
