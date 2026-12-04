import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import type { CompetencyKey, CrisisScenario } from '../types';
import { COMPETENCY_META } from '../data/roadmap';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import { useApp } from '../context/AppContext';

export type CrisisArchetype =
  | 'maritime_detour'
  | 'customs_audit'
  | 'thermal_quality'
  | 'warehouse_flow'
  | 'network_rebalance'
  | 'cost_bridge'
  | 'sap_match';

export function getCrisisArchetype(scenario: Pick<CrisisScenario, 'number' | 'domain' | 'title'>): CrisisArchetype {
  switch (scenario.number) {
    case 1:
    case 11:
      return 'maritime_detour';
    case 2:
    case 12:
    case 14:
      return 'customs_audit';
    case 3:
    case 5:
    case 10:
      return 'thermal_quality';
    case 4:
    case 9:
    case 18:
    case 19:
      return 'warehouse_flow';
    case 6:
    case 7:
      return 'network_rebalance';
    case 8:
    case 13:
    case 15:
    case 20:
      return 'cost_bridge';
    case 16:
    case 17:
      return 'sap_match';
    default:
      return 'maritime_detour';
  }
}

const ARCHETYPE_META: Record<
  CrisisArchetype,
  { label: string; bg: string; accent: string; caption: string }
> = {
  maritime_detour: {
    label: 'Maritime Route & ETA Map',
    bg: 'from-[#EFF6F5] to-[#E3F0EE] dark:from-[#0F2427] dark:to-[#132C30]',
    accent: '#0F766E',
    caption: 'Planned corridor vs. disruption detour & stockout runway',
  },
  customs_audit: {
    label: 'Compliance & Document Gate',
    bg: 'from-[#F1F4F8] to-[#E6ECF3] dark:from-[#10202C] dark:to-[#142736]',
    accent: '#1D4ED8',
    caption: '3-document customs audit alignment & regulatory release gate',
  },
  thermal_quality: {
    label: 'Telemetry & Quality Control',
    bg: 'from-[#FDF4F3] to-[#F7EAE6] dark:from-[#26181A] dark:to-[#2E1C1E]',
    accent: '#C2410C',
    caption: 'Operating threshold vs. excursion spike & lot quarantine split',
  },
  warehouse_flow: {
    label: 'Dock & Wave Throughput',
    bg: 'from-[#F2F6F4] to-[#E6EFEA] dark:from-[#0F2320] dark:to-[#142D28]',
    accent: '#047857',
    caption: 'Inbound dock staging, wave release capacity & cutoff clock',
  },
  network_rebalance: {
    label: 'Multi-DC Network Topology',
    bg: 'from-[#F0F6FA] to-[#E3EFF6] dark:from-[#0E212B] dark:to-[#132A36]',
    accent: '#0369A1',
    caption: 'Regional hub stock balance & carrier reroute corridors',
  },
  cost_bridge: {
    label: 'Cost & Variance Waterfall',
    bg: 'from-[#FAF6EE] to-[#F2EBD9] dark:from-[#231E14] dark:to-[#2B2417]',
    accent: '#B45309',
    caption: 'Baseline budget / contract rate vs. surcharge & expedite bridge',
  },
  sap_match: {
    label: 'SAP S/4HANA ERP Ledger',
    bg: 'from-[#EEF3F6] to-[#E1EAF0] dark:from-[#101F29] dark:to-[#152835]',
    accent: '#1E3A5F',
    caption: 'Linked SAP document quantities, ATP availability & posting lock',
  },
};

/**
 * Distinct schematic artwork rendered in both compact (catalog card) and expanded (active crisis) modes.
 */
export function CrisisSchematicVisual({
  scenario,
  variant = 'compact',
}: {
  scenario: Pick<CrisisScenario, 'number' | 'title' | 'domain' | 'baselineKpis'>;
  variant?: 'compact' | 'expanded';
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const archetype = getCrisisArchetype(scenario);
  const meta = ARCHETYPE_META[archetype];
  const isExpanded = variant === 'expanded';

  // Theme-aware SVG tokens
  const cardBg = isDark ? '#152528' : '#FFFFFF';
  const cardStroke = isDark ? '#334E53' : '#94A3B8';
  const gridStroke = isDark ? '#2A4246' : '#CBD5E1';
  const trackBg = isDark ? '#1F3438' : '#E2E8F0';
  const rosePillBg = isDark ? '#3B1822' : '#FFF1F2';
  const rosePillStroke = isDark ? '#FB7185' : '#FDA4AF';
  const amberBoxBg = isDark ? '#2F2413' : '#FFFBEB';
  const greenBoxBg = isDark ? '#112A22' : '#F0FDF4';
  const tealStroke = isDark ? '#2DD4BF' : '#0F766E';
  const amberStroke = isDark ? '#FBBF24' : '#D97706';
  const skyStroke = isDark ? '#38BDF8' : '#0369A1';
  const originFill = isDark ? '#E2E8F0' : '#142325';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${meta.bg} ${
        isExpanded
          ? 'rounded-2xl border border-slate-200/90 dark:border-[#243B3F] p-5'
          : 'h-32 w-full border-b border-slate-200/70 dark:border-[#243B3F] px-4 py-3'
      }`}
    >
      {isExpanded && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-bold text-indigo-700 dark:text-teal-300">
              {meta.label}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{meta.caption}</p>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            Baseline OTIF {scenario.baselineKpis.otif}% · LT {scenario.baselineKpis.leadTimeDays}d
          </span>
        </div>
      )}

      {/* 7 COMPLETELY DIFFERENT SVG VISUAL SCHEMATICS */}
      {archetype === 'maritime_detour' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Maritime route diversion schematic comparing planned transit and detour arc"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* Subtle ocean latitude grid */}
          <line x1="12" y1="30" x2="348" y2="30" stroke={gridStroke} strokeWidth="0.6" strokeDasharray="3 4" />
          <line x1="12" y1="74" x2="348" y2="74" stroke={gridStroke} strokeWidth="0.6" strokeDasharray="3 4" />
          {/* Direct planned canal route */}
          <path d="M 38 48 Q 180 18 322 48" fill="none" stroke={tealStroke} strokeWidth="2" strokeDasharray="5 4" opacity="0.65" />
          {/* Blocked chokepoint X */}
          <circle cx="180" cy="33" r="8" fill={rosePillBg} stroke="#F43F5E" strokeWidth="1.5" />
          <path d="M 176 29 L 184 37 M 184 29 L 176 37" stroke="#F43F5E" strokeWidth="1.6" />
          {/* Rerouted Cape detour arc */}
          <path d="M 38 48 Q 180 114 322 48" fill="none" stroke={amberStroke} strokeWidth="2.8" />
          {/* Origin & Destination Port Nodes */}
          <circle cx="38" cy="48" r="6" fill={originFill} />
          <circle cx="322" cy="48" r="6" fill={tealStroke} />
          {/* Moving vessel dot on detour */}
          <circle cx="145" cy="79" r="5" fill={amberStroke} stroke={isDark ? '#0B1416' : '#FFFFFF'} strokeWidth="2" />
          <text x="38" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono text-[9px] font-bold">ORIGIN PORT</text>
          <text x="322" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono text-[9px] font-bold">DEST. PORT</text>
          <text x="180" y="99" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 font-mono text-[9px] font-bold">
            REROUTED DETOUR (+TRANSIT / STOCKOUT RISK)
          </text>
        </svg>
      )}

      {archetype === 'customs_audit' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Customs three-document compliance comparator diagram"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* 3 Document Cards */}
          {[
            { x: 18, title: 'COMM. INV', sub: 'HS / Value', ok: true },
            { x: 132, title: 'PACKING LIST', sub: 'Wt / Cartons', ok: false },
            { x: 246, title: 'B/L or AWB', sub: 'Carrier Entry', ok: true },
          ].map((doc) => (
            <g key={doc.title}>
              <rect
                x={doc.x}
                y="18"
                width="96"
                height="62"
                rx="8"
                fill={cardBg}
                stroke={doc.ok ? cardStroke : '#F43F5E'}
                strokeWidth={doc.ok ? '1.3' : '2'}
              />
              <rect x={doc.x + 10} y="28" width="46" height="5" rx="2" fill={doc.ok ? tealStroke : '#F43F5E'} opacity="0.85" />
              <rect x={doc.x + 10} y="38" width="74" height="3.5" rx="1.5" fill={gridStroke} />
              <rect x={doc.x + 10} y="46" width="60" height="3.5" rx="1.5" fill={gridStroke} />
              <text x={doc.x + 10} y="64" className="fill-slate-800 dark:fill-slate-100 font-mono text-[8.5px] font-bold">{doc.title}</text>
              <text x={doc.x + 10} y="74" className="fill-slate-500 dark:fill-slate-400 font-mono text-[7.5px]">{doc.sub}</text>
            </g>
          ))}
          {/* Connector audit brackets */}
          <path d="M 114 48 L 132 48" stroke="#F43F5E" strokeWidth="2" strokeDasharray="3 2" />
          <path d="M 228 48 L 246 48" stroke="#F43F5E" strokeWidth="2" strokeDasharray="3 2" />
          <rect x="108" y="88" width="144" height="16" rx="4" fill={rosePillBg} stroke={rosePillStroke} />
          <text x="180" y="99" textAnchor="middle" className="fill-rose-800 dark:fill-rose-200 font-mono text-[8.5px] font-bold">
            CUSTOMS / COMPLIANCE HOLD GATE
          </text>
        </svg>
      )}

      {archetype === 'thermal_quality' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Quality and thermal excursion telemetry waveform"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* Safe green specification band */}
          <rect x="20" y="54" width="320" height="34" rx="4" fill="#10B981" fillOpacity={isDark ? '0.2' : '0.16'} />
          <line x1="20" y1="54" x2="340" y2="54" stroke={isDark ? '#34D399' : '#059669'} strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="26" y="82" className="fill-emerald-800 dark:fill-emerald-300 font-mono text-[8.5px] font-semibold">
            SAFE SPEC / QA TOLERANCE BAND
          </text>
          {/* Excursion waveform */}
          <polyline
            fill="none"
            stroke={isDark ? '#FB923C' : '#C2410C'}
            strokeWidth="2.6"
            strokeLinejoin="round"
            points="20,70 64,68 106,71 138,65 162,24 190,18 220,28 258,62 338,66"
          />
          {/* Excursion callout peak */}
          <circle cx="190" cy="18" r="5" fill="#F43F5E" stroke={isDark ? '#0B1416' : '#FFFFFF'} strokeWidth="1.5" />
          <rect x="204" y="9" width="136" height="18" rx="4" fill={rosePillBg} stroke={rosePillStroke} />
          <text x="272" y="21" textAnchor="middle" className="fill-rose-800 dark:fill-rose-200 font-mono text-[8px] font-bold">
            EXCURSION / DEFECT SPIKE
          </text>
        </svg>
      )}

      {archetype === 'warehouse_flow' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Warehouse dock staging and wave cutoff flow diagram"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* 4 Flow Zones */}
          {[
            { x: 14, w: 68, title: 'DOCKS', val: 'Queue', fill: cardBg, stroke: cardStroke },
            { x: 96, w: 74, title: 'STAGING', val: 'Congested', fill: amberBoxBg, stroke: amberStroke },
            { x: 184, w: 74, title: 'PICK WAVE', val: 'Active', fill: greenBoxBg, stroke: tealStroke },
            { x: 272, w: 74, title: 'CUTOFF', val: 'SLA Clock', fill: rosePillBg, stroke: '#F43F5E' },
          ].map((z, idx) => (
            <g key={z.title}>
              <rect x={z.x} y="20" width={z.w} height="56" rx="8" fill={z.fill} stroke={z.stroke} strokeWidth="1.5" />
              <text x={z.x + z.w / 2} y="41" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 font-mono text-[9px] font-bold">
                {z.title}
              </text>
              <text x={z.x + z.w / 2} y="57" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono text-[8px]">
                {z.val}
              </text>
              {idx < 3 && (
                <path
                  d={`M ${z.x + z.w + 2} 48 L ${z.x + z.w + 11} 48`}
                  stroke={isDark ? '#94A3B8' : '#64748B'}
                  strokeWidth="1.8"
                  markerEnd="none"
                />
              )}
            </g>
          ))}
          {/* Utilization progress track underneath */}
          <rect x="14" y="88" width="332" height="10" rx="5" fill={trackBg} />
          <rect x="14" y="88" width="272" height="10" rx="5" fill={tealStroke} />
          <rect x="286" y="88" width="42" height="10" rx="3" fill={amberStroke} />
        </svg>
      )}

      {archetype === 'network_rebalance' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Multi-DC regional hub stock transfer topology"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* Transfer arcs */}
          <path d="M 68 58 Q 124 18 180 50" fill="none" stroke={skyStroke} strokeWidth="2.2" strokeDasharray="5 3" />
          <path d="M 180 50 Q 236 18 292 58" fill="none" stroke={tealStroke} strokeWidth="2.4" />
          <path d="M 68 62 Q 180 102 292 62" fill="none" stroke={cardStroke} strokeWidth="1.5" strokeDasharray="3 3" />

          {/* 3 Regional Hub Nodes */}
          <circle cx="68" cy="58" r="22" fill={greenBoxBg} stroke={isDark ? '#34D399' : '#059669'} strokeWidth="2" />
          <text x="68" y="55" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 font-mono text-[8.5px] font-bold">WEST DC</text>
          <text x="68" y="66" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[7.5px]">SURPLUS</text>

          <circle cx="180" cy="50" r="20" fill={cardBg} stroke={skyStroke} strokeWidth="2" />
          <text x="180" y="48" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 font-mono text-[8.5px] font-bold">HUB</text>
          <text x="180" y="59" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 font-mono text-[7.5px]">REROUTE</text>

          <circle cx="292" cy="58" r="22" fill={rosePillBg} stroke="#F43F5E" strokeWidth="2" />
          <text x="292" y="55" textAnchor="middle" className="fill-rose-900 dark:fill-rose-200 font-mono text-[8.5px] font-bold">EAST DC</text>
          <text x="292" y="66" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 font-mono text-[7.5px]">SHORTFALL</text>
        </svg>
      )}

      {archetype === 'cost_bridge' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="Cost and variance waterfall bridge chart"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          <line x1="20" y1="88" x2="340" y2="88" stroke={cardStroke} strokeWidth="1" />
          {/* Waterfall Bars: Plan -> Rate -> Expedite -> Mitigation -> Actual */}
          <rect x="30" y="38" width="44" height="50" rx="4" fill={isDark ? '#64748B' : '#334155'} />
          <rect x="96" y="24" width="44" height="18" rx="4" fill={amberStroke} />
          <rect x="162" y="14" width="44" height="14" rx="4" fill="#F43F5E" />
          <rect x="228" y="14" width="44" height="16" rx="4" fill={isDark ? '#34D399' : '#059669'} />
          <rect x="294" y="26" width="44" height="62" rx="4" fill={tealStroke} />
          {/* Connectors */}
          <line x1="74" y1="38" x2="96" y2="38" stroke={cardStroke} strokeDasharray="2 2" />
          <line x1="140" y1="24" x2="162" y2="24" stroke={cardStroke} strokeDasharray="2 2" />
          <line x1="206" y1="14" x2="228" y2="14" stroke={cardStroke} strokeDasharray="2 2" />
          <line x1="272" y1="28" x2="294" y2="28" stroke={cardStroke} strokeDasharray="2 2" />
          {/* Labels */}
          {[
            [52, 'BASE'],
            [118, '+RATE'],
            [184, '+SURGE'],
            [250, '-MITIG'],
            [316, 'NET'],
          ].map(([x, lbl]) => (
            <text key={String(lbl)} x={Number(x)} y="101" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono text-[8.5px] font-bold">
              {lbl}
            </text>
          ))}
        </svg>
      )}

      {archetype === 'sap_match' && (
        <svg
          viewBox="0 0 360 110"
          role="img"
          aria-label="SAP S/4HANA ERP three-way match and ATP ledger schematic"
          className={isExpanded ? 'h-36 w-full' : 'h-full w-full'}
        >
          {/* SAP Fiori Dark Bar Accent */}
          <rect x="16" y="12" width="328" height="20" rx="5" fill={isDark ? '#091113' : '#142325'} />
          <text x="26" y="25" className="fill-teal-300 font-mono text-[8.5px] font-bold">
            SAP S/4HANA · DOCUMENT & ATP CHECK
          </text>
          {/* 3 Linked Ledger Columns */}
          {[
            { x: 16, code: 'PO / SO', bar: 86, color: tealStroke },
            { x: 130, code: 'GR / ATP', bar: 54, color: amberStroke },
            { x: 244, code: 'INV / DELIV', bar: 86, color: '#F43F5E' },
          ].map((col) => (
            <g key={col.code}>
              <rect x={col.x} y="40" width="100" height="56" rx="7" fill={cardBg} stroke={gridStroke} strokeWidth="1.2" />
              <text x={col.x + 10} y="56" className="fill-slate-800 dark:fill-slate-100 font-mono text-[9px] font-bold">
                {col.code}
              </text>
              <rect x={col.x + 10} y="66" width="80" height="8" rx="3" fill={trackBg} />
              <rect x={col.x + 10} y="66" width={col.bar * 0.8} height="8" rx="3" fill={col.color} />
              <text x={col.x + 10} y="87" className="fill-slate-500 dark:fill-slate-400 font-mono text-[7.5px]">
                {col.bar < 80 ? 'VARIANCE BLOCK' : 'POSTED REF'}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

/**
 * 8-Axis Interactive Supply Chain Competency Radar / Spider Chart (Module F)
 */
export function CompetencyRadarChart({
  competencies,
}: {
  competencies: Record<CompetencyKey, number>;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const keys = Object.keys(COMPETENCY_META) as CompetencyKey[];
  const cx = 190;
  const cy = 152;
  const maxR = 88;

  const angleAt = (idx: number) => (Math.PI * 2 * idx) / keys.length - Math.PI / 2;

  const pointAt = (idx: number, pct: number) => {
    const angle = angleAt(idx);
    const r = (Math.max(8, pct) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = keys
    .map((k, idx) => {
      const p = pointAt(idx, competencies[k]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const outerFill = isDark ? '#0E1B1E' : '#F4F8F7';
  const ringStroke = isDark ? '#284347' : '#D5DFDD';
  const spokeStroke = isDark ? '#223A3E' : '#DCE5E3';
  const polyAccent = isDark ? '#2DD4BF' : '#0F766E';
  const dotStroke = isDark ? '#122023' : '#FFFFFF';

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 380 304"
        role="img"
        aria-label="8-competency supply chain mastery radar chart"
        className="mx-auto h-auto w-full max-w-[360px]"
      >
        {/* Concentric octagonal web rings */}
        {[25, 50, 75, 100].map((ring) => {
          const pts = keys
            .map((_, idx) => {
              const p = pointAt(idx, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 100 ? outerFill : 'none'}
              stroke={ringStroke}
              strokeWidth="1"
            />
          );
        })}

        {/* Radial spoke axes */}
        {keys.map((k, idx) => {
          const angle = angleAt(idx);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const outer = pointAt(idx, 100);
          const isVertical = Math.abs(cos) < 0.25;
          const labelR = isVertical ? maxR + 18 : maxR + 12;
          const lx = cx + labelR * cos;
          const ly = cy + labelR * sin + (isVertical ? (sin < 0 ? 0 : 6) : 3);
          const anchor = isVertical ? 'middle' : cos > 0 ? 'start' : 'end';

          return (
            <g key={k}>
              <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke={spokeStroke} strokeWidth="1" />
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                className="fill-slate-700 dark:fill-slate-200 font-sans text-[10px] font-semibold"
              >
                {COMPETENCY_META[k].shortLabel}
              </text>
            </g>
          );
        })}

        {/* Live Mastery Polygon */}
        <motion.polygon
          points={polygonPoints}
          fill={polyAccent}
          fillOpacity={isDark ? '0.26' : '0.22'}
          stroke={polyAccent}
          strokeWidth="2.2"
          strokeLinejoin="round"
          initial={false}
          animate={{ points: polygonPoints }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        />

        {/* Vertex Dots */}
        {keys.map((k, idx) => {
          const p = pointAt(idx, competencies[k]);
          return (
            <circle
              key={k}
              cx={p.x}
              cy={p.y}
              r="3.8"
              fill={polyAccent}
              stroke={dotStroke}
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Live Visual STAR Structure Indicator (Module E — Mock Interviews)
 */
export function InterviewStarVisual({ draft }: { draft: string }) {
  const lower = draft.toLowerCase();
  const hasSituation =
    lower.includes('situation') || lower.includes('when') || lower.includes('during') || draft.trim().length > 45;
  const hasTask =
    lower.includes('task') || lower.includes('goal') || lower.includes('needed to') || lower.includes('responsible');
  const hasAction =
    lower.includes('action') ||
    /\b(created|built|audited|analyzed|coordinated|checked|calculated|escalated|rerouted|posted|verified)\b/.test(lower);
  const hasResult =
    lower.includes('result') || /\d+%|\$\d+|\b(saved|reduced|improved|avoided|achieved|on-time|otif)\b/.test(lower);

  const steps = [
    { letter: 'S', name: 'Situation', cue: 'Context / Trigger', active: hasSituation },
    { letter: 'T', name: 'Task', cue: 'Your Goal / SLA', active: hasTask },
    { letter: 'A', name: 'Action', cue: 'Steps / Tools / T-Codes', active: hasAction },
    { letter: 'R', name: 'Result', cue: 'Quantified Outcome', active: hasResult },
  ];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
      <div className="flex items-center justify-between text-[11px] mb-2.5">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Live STAR Answer Structure Detector (lights up as you write)
        </span>
        <span className="font-mono font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
          {steps.filter((s) => s.active).length} / 4 Pillars Detected
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((s) => (
          <div
            key={s.letter}
            className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors ${
              s.active
                ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-100'
                : 'border-slate-200 bg-white text-slate-500 dark:border-[#2A4448] dark:bg-[#122023] dark:text-slate-400'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                s.active
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-500 dark:bg-[#1B2F33] dark:text-slate-400'
              }`}
            >
              {s.active ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.letter}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-tight truncate">{s.name}</p>
              <p className="text-[10px] leading-tight truncate opacity-80">{s.cue}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
