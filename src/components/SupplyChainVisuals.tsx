import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Anchor,
  CheckCircle2,
  Factory,
  Package,
  Plane,
  Truck,
  Warehouse,
} from 'lucide-react';
import type { IncotermSpec, SapTrack } from '../types';
import type { BullwhipPoint } from '../utils/supplyChainMath';
import { EASE_OUT_EXPO } from './MotionPrimitives';
import { useApp } from '../context/AppContext';
import heroSceneImg from '../assets/images/hero_supply_chain_ops_1796394763633.jpg';
import factorySceneImg from '../assets/images/scene_factory_procurement_1796394767009.jpg';
import portSceneImg from '../assets/images/scene_ocean_port_1796394767504.jpg';
import warehouseSceneImg from '../assets/images/scene_warehouse_wms_1796394767688.jpg';
import freightSceneImg from '../assets/images/scene_freight_air_road_1796394768164.jpg';

export const SCENE_ASSETS = {
  hero: {
    src: heroSceneImg,
    alt: 'Isometric global supply chain network connecting container ships, warehouse, freight highway, and cargo aircraft',
    label: 'End-to-End Global Supply Chain Network',
    gradient: 'from-[#142325] via-[#1B3A3E] to-[#0F766E]',
  },
  factory: {
    src: factorySceneImg,
    alt: 'Modern precision manufacturing plant and export shipping loading dock',
    label: 'Supplier Factory & Procurement Staging',
    gradient: 'from-[#1F2D2F] via-[#284447] to-[#0F766E]',
  },
  port: {
    src: portSceneImg,
    alt: 'Deep-water container port terminal with gantry cranes and ocean vessel',
    label: 'International Ocean Port & Customs Terminal',
    gradient: 'from-[#142325] via-[#1E3B46] to-[#115E59]',
  },
  warehouse: {
    src: warehouseSceneImg,
    alt: 'Modern high-bay fulfillment warehouse with pallet racking, forklifts, and shipping docks',
    label: 'Warehouse Management & Fulfillment Center',
    gradient: 'from-[#1A292B] via-[#264143] to-[#0F766E]',
  },
  freight: {
    src: freightSceneImg,
    alt: 'Multimodal freight corridor with cargo plane, intermodal rail yard, and highway delivery trucks',
    label: 'Air, Intermodal & Last-Mile Distribution',
    gradient: 'from-[#162729] via-[#1F4147] to-[#115E59]',
  },
} as const;

export type SceneKey = keyof typeof SCENE_ASSETS;

export function getStageSceneKey(stageId: string): SceneKey {
  switch (stageId) {
    case 'supplier':
      return 'factory';
    case 'freight':
      return 'port';
    case 'warehouse':
      return 'warehouse';
    case 'lastmile':
      return 'freight';
    case 'customer':
    default:
      return 'hero';
  }
}

export function getScenarioSceneKey(domain: string): SceneKey {
  const d = domain.toLowerCase();
  if (
    d.includes('ocean') ||
    d.includes('port') ||
    d.includes('customs') ||
    d.includes('incoterm') ||
    d.includes('global trade') ||
    d.includes('maritime')
  ) {
    return 'port';
  }
  if (
    d.includes('warehouse') ||
    d.includes('wms') ||
    d.includes('inventory') ||
    d.includes('quality') ||
    d.includes('recall') ||
    d.includes('picking') ||
    d.includes('fulfillment')
  ) {
    return 'warehouse';
  }
  if (
    d.includes('procurement') ||
    d.includes('supplier') ||
    d.includes('sourcing') ||
    d.includes('manufacturing') ||
    d.includes('s&op') ||
    d.includes('demand')
  ) {
    return 'factory';
  }
  return 'freight';
}

/**
 * Resilient editorial scene card with measured scrim & zero-broken-image fallback.
 */
export function VisualSceneBanner({
  sceneKey,
  eyebrow,
  title,
  subtitle,
  heightClass = 'h-48 sm:h-56',
  children,
}: {
  sceneKey: SceneKey;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  heightClass?: string;
  children?: React.ReactNode;
}) {
  const asset = SCENE_ASSETS[sceneKey];
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [sceneKey]);

  return (
    <div
      className={`group relative w-full overflow-hidden rounded-2xl border border-slate-200/90 dark:border-[#243B3F] bg-gradient-to-br ${asset.gradient} ${heightClass}`}
    >
      {!failed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center opacity-25 text-white">
          <Warehouse className="h-16 w-16" />
        </div>
      )}

      {/* Measured contrast scrim for legible overlay text */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1A1C]/90 via-[#0D1A1C]/40 to-[#0D1A1C]/10" />

      {(eyebrow || title || subtitle || children) && (
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-white">
          <div className="min-w-0 max-w-2xl">
            {eyebrow && (
              <p className="font-mono text-[11px] font-semibold tracking-wide text-teal-200">
                {eyebrow}
              </p>
            )}
            {title && (
              <h3 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200">
                {subtitle}
              </p>
            )}
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </div>
      )}
    </div>
  );
}

/**
 * 1. Interactive Live Inventory Sawtooth & ROP/Safety Stock Chart
 */
export function InventorySawtoothChart({
  eoq,
  safetyStock,
  reorderPoint,
  avgDailyDemand,
  leadTimeDays,
}: {
  eoq: number;
  safetyStock: number;
  reorderPoint: number;
  avgDailyDemand: number;
  leadTimeDays: number;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const safeEoq = Math.max(50, eoq);
  const safeDaily = Math.max(1, avgDailyDemand);
  const cycleDays = Math.max(3, Math.round(safeEoq / safeDaily));
  const maxStock = Math.max(safetyStock + safeEoq, reorderPoint + safeEoq * 0.35, 100);

  const W = 560;
  const H = 220;
  const padL = 52;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yOf = (units: number) =>
    padT + plotH - Math.max(0, Math.min(1, units / maxStock)) * plotH;

  const cycles = 3;
  const totalDays = cycleDays * cycles;
  const xOfDay = (day: number) => padL + (day / totalDays) * plotW;

  const points: string[] = [];
  for (let c = 0; c < cycles; c++) {
    const startDay = c * cycleDays;
    const endDay = (c + 1) * cycleDays;
    const peakStock = safetyStock + safeEoq;
    const endStock = c === 1 ? Math.max(safetyStock * 0.45, 0) : safetyStock;
    points.push(`${xOfDay(startDay).toFixed(1)},${yOf(peakStock).toFixed(1)}`);
    points.push(`${xOfDay(endDay).toFixed(1)},${yOf(endStock).toFixed(1)}`);
  }

  const ropY = yOf(reorderPoint);
  const ssY = yOf(safetyStock);
  const ltClamped = Math.min(leadTimeDays, cycleDays * 0.85);
  const triggerDay = Math.max(0.5, cycleDays - ltClamped);
  const triggerX = xOfDay(triggerDay);
  const arriveX = xOfDay(cycleDays);

  return (
    <div className="surface-card rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Live Inventory Sawtooth Cycle (EOQ · ROP · Safety Stock)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reshapes live as you adjust Demand, Lead Time, or Service Level Z. Cycle 2 illustrates Safety Stock absorbing a demand spike.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-xs bg-indigo-600 dark:bg-teal-400" /> On-Hand Stock
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-600 dark:border-amber-400" /> ROP ({reorderPoint}u)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-3 rounded-xs bg-emerald-500/25 border border-emerald-500/50" /> Safety Stock ({safetyStock}u)
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Inventory sawtooth chart showing EOQ ${safeEoq} units, Reorder Point ${reorderPoint} units, and Safety Stock ${safetyStock} units over ${totalDays} days`}
          className="h-auto w-full min-w-[420px]"
        >
          {/* Horizontal grid lines */}
          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const val = Math.round(maxStock * frac);
            const y = yOf(val);
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke={isDark ? '#243B3F' : '#E1E8E7'}
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-400 font-mono text-[10px]"
                >
                  {val.toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Safety Stock Buffer Band */}
          <rect
            x={padL}
            y={ssY}
            width={plotW}
            height={Math.max(2, padT + plotH - ssY)}
            fill="#10B981"
            fillOpacity={isDark ? '0.18' : '0.14'}
          />
          <line
            x1={padL}
            y1={ssY}
            x2={W - padR}
            y2={ssY}
            stroke={isDark ? '#34D399' : '#059669'}
            strokeWidth="1.2"
            strokeOpacity="0.7"
          />

          {/* Lead-Time Highlight Window on Cycle 1 */}
          <rect
            x={triggerX}
            y={padT}
            width={Math.max(4, arriveX - triggerX)}
            height={plotH}
            fill={isDark ? '#2DD4BF' : '#0F766E'}
            fillOpacity={isDark ? '0.1' : '0.07'}
          />
          <text
            x={(triggerX + arriveX) / 2}
            y={padT + 12}
            textAnchor="middle"
            className="fill-indigo-700 dark:fill-teal-300 font-mono text-[9.5px] font-semibold"
          >
            L={leadTimeDays}d
          </text>

          {/* Reorder Point Dashed Line */}
          <line
            x1={padL}
            y1={ropY}
            x2={W - padR}
            y2={ropY}
            stroke={isDark ? '#FBBF24' : '#D97706'}
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <rect
            x={W - padR - 86}
            y={Math.max(padT + 2, ropY - 17)}
            width="84"
            height="14"
            rx="3"
            fill={isDark ? '#2E220F' : '#FFFBEB'}
            stroke="#F59E0B"
            strokeWidth="0.75"
          />
          <text
            x={W - padR - 44}
            y={Math.max(padT + 12, ropY - 7)}
            textAnchor="middle"
            className="fill-amber-800 dark:fill-amber-300 font-mono text-[9px] font-bold"
          >
            ROP: {reorderPoint}u
          </text>

          {/* Sawtooth Stock Polyline */}
          <polyline
            fill="none"
            stroke={isDark ? '#2DD4BF' : '#0F766E'}
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={points.join(' ')}
          />

          {/* Trigger PO dot on Cycle 1 */}
          <circle
            cx={triggerX}
            cy={ropY}
            r="4.5"
            fill={isDark ? '#FBBF24' : '#D97706'}
            stroke={isDark ? '#122023' : '#FFFFFF'}
            strokeWidth="1.5"
          />

          {/* Axes */}
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={padT + plotH}
            stroke={isDark ? '#476469' : '#94A3B8'}
            strokeWidth="1"
          />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={W - padR}
            y2={padT + plotH}
            stroke={isDark ? '#476469' : '#94A3B8'}
            strokeWidth="1"
          />

          {/* X-axis Cycle Labels */}
          {[0, 1, 2, 3].map((c) => {
            const x = xOfDay(c * cycleDays);
            return (
              <text
                key={c}
                x={x}
                y={H - 12}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
              >
                Day {c * cycleDays}
              </text>
            );
          })}
          <text
            x={padL + 6}
            y={Math.min(padT + plotH - 4, ssY + 13)}
            className="fill-emerald-800 dark:fill-emerald-300 font-mono text-[9.5px] font-semibold"
          >
            Safety Stock Buffer ({safetyStock}u)
          </text>
        </svg>
      </div>

      <p className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300">
        <span className="font-semibold text-slate-900 dark:text-white">Visual Takeaway:</span> Each order cycle lasts{' '}
        <span className="font-mono font-semibold text-indigo-700 dark:text-teal-300 tabular-nums">~{cycleDays} days</span>. When on-hand inventory drops to{' '}
        <span className="font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums">{reorderPoint} units</span>, place a PO for{' '}
        <span className="font-mono font-semibold text-indigo-700 dark:text-teal-300 tabular-nums">{safeEoq} units</span> so it arrives right before your{' '}
        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">{safetyStock}-unit</span> Safety Stock buffer is needed.
      </p>
    </div>
  );
}

/**
 * 2. Interactive Ocean Container Elevation Blueprint + Dim vs Actual Weight Scale
 */
export function ContainerBlueprintVisual({
  containerId,
  volumePct,
  weightPct,
  limitingFactor,
  loadableCartons,
  actualWeightKg,
  volumetricWeightKg,
}: {
  containerId: '20ft' | '40ft' | '40hc';
  volumePct: number;
  weightPct: number;
  limitingFactor: string;
  loadableCartons: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const isCubeOut = limitingFactor.toLowerCase().includes('volume') || limitingFactor.toLowerCase().includes('cube');
  const boxW = containerId === '20ft' ? 210 : 320;
  const boxH = containerId === '40hc' ? 114 : 96;
  const startX = containerId === '20ft' ? 95 : 40;
  const startY = containerId === '40hc' ? 30 : 48;

  const cols = containerId === '20ft' ? 7 : 11;
  const rows = containerId === '40hc' ? 4 : 3;
  const totalSlots = cols * rows;
  const filledSlots = Math.max(1, Math.round((Math.min(100, volumePct) / 100) * totalSlots));

  const cellW = (boxW - 14) / cols;
  const cellH = (boxH - 14) / rows;

  const maxWt = Math.max(actualWeightKg, volumetricWeightKg, 1);
  const actPct = Math.round((actualWeightKg / maxWt) * 100);
  const volPct = Math.round((volumetricWeightKg / maxWt) * 100);
  const billedDim = volumetricWeightKg > actualWeightKg;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Container Cross-Section SVG */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 space-y-2.5 dark:border-[#243B3F] dark:bg-[#152528]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-display font-bold text-slate-900 dark:text-white">
            Live Container Elevation Blueprint ({containerId.toUpperCase()})
          </span>
          <span
            className={`font-mono font-semibold ${
              isCubeOut
                ? 'text-indigo-700 dark:text-teal-300'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isCubeOut ? 'Cube-Out (Space Limited)' : 'Weigh-Out (Payload Limited)'}
          </span>
        </div>

        <svg
          viewBox="0 0 400 185"
          role="img"
          aria-label={`${containerId} container blueprint loaded to ${volumePct}% volume and ${weightPct}% weight with ${loadableCartons} cartons`}
          className="h-auto w-full"
        >
          {/* Ground line */}
          <line x1="20" y1="166" x2="380" y2="166" stroke={isDark ? '#334E53' : '#CBD5E1'} strokeWidth="1.5" />

          {/* Subtle 3D top roof bevel */}
          <polygon
            points={`${startX},${startY} ${startX + 16},${startY - 12} ${startX + boxW + 16},${startY - 12} ${startX + boxW},${startY}`}
            fill={isDark ? '#1D3337' : '#D4E3E1'}
            stroke={isDark ? '#476A70' : '#587073'}
            strokeWidth="1.2"
          />
          {/* Subtle 3D right end bevel */}
          <polygon
            points={`${startX + boxW},${startY} ${startX + boxW + 16},${startY - 12} ${startX + boxW + 16},${startY + boxH - 12} ${startX + boxW},${startY + boxH}`}
            fill={isDark ? '#16282B' : '#C2D5D3'}
            stroke={isDark ? '#476A70' : '#587073'}
            strokeWidth="1.2"
          />

          {/* Main Container Cutaway Interior */}
          <rect
            x={startX}
            y={startY}
            width={boxW}
            height={boxH}
            rx="3"
            fill={isDark ? '#0D1A1C' : '#FFFFFF'}
            stroke={isDark ? '#648990' : '#1E3436'}
            strokeWidth="2"
          />

          {/* Stacked Cargo Cartons filling bottom-up, left-to-right */}
          {Array.from({ length: totalSlots }).map((_, idx) => {
            const col = Math.floor(idx / rows);
            const rowFromBottom = idx % rows;
            const isFilled = idx < filledSlots;
            const x = startX + 7 + col * cellW;
            const y = startY + boxH - 7 - (rowFromBottom + 1) * cellH;
            return (
              <rect
                key={idx}
                x={x + 1.2}
                y={y + 1.2}
                width={Math.max(4, cellW - 2.4)}
                height={Math.max(4, cellH - 2.4)}
                rx="2"
                fill={
                  isFilled
                    ? isCubeOut
                      ? isDark
                        ? '#2DD4BF'
                        : '#0F766E'
                      : isDark
                      ? '#FBBF24'
                      : '#D97706'
                    : isDark
                    ? '#17282B'
                    : '#EEF2F1'
                }
                fillOpacity={isFilled ? 0.8 - rowFromBottom * 0.08 : 0.7}
                stroke={isFilled ? (isDark ? '#0D1A1C' : '#FFFFFF') : isDark ? '#243B3F' : '#DDE5E4'}
                strokeWidth="0.9"
              />
            );
          })}

          {/* Chassis & Wheels */}
          <rect
            x={startX + 12}
            y={startY + boxH}
            width={boxW - 24}
            height="7"
            rx="2"
            fill={isDark ? '#476469' : '#3B4D4F'}
          />
          {[startX + 36, startX + 56, startX + boxW - 56, startX + boxW - 36].map((cx, i) => (
            <circle
              key={i}
              cx={cx}
              cy={startY + boxH + 14}
              r="8"
              fill={isDark ? '#0B1416' : '#1E2C2E'}
              stroke={isDark ? '#64748B' : '#94A3B8'}
              strokeWidth="2"
            />
          ))}

          {/* Dimension caption */}
          <text
            x={startX + boxW / 2}
            y={startY - 16}
            textAnchor="middle"
            className="fill-slate-600 dark:fill-slate-300 font-mono text-[10px] font-semibold"
          >
            {loadableCartons.toLocaleString()} cartons · {volumePct}% cube · {weightPct}% payload
          </text>
        </svg>
      </div>

      {/* Dim Weight vs Actual Weight Visual Scale */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 flex flex-col justify-between space-y-3 dark:border-[#243B3F] dark:bg-[#152528]">
        <div>
          <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
            Carrier Billing Basis Comparison
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Carriers always charge whichever bar is longer (Actual vs. Volumetric).
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Actual Scale Weight</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {actualWeightKg.toLocaleString()} kg
              </span>
            </div>
            <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-md bg-slate-200/80 dark:bg-[#213538]">
              <motion.div
                className={`h-full rounded-md ${!billedDim ? 'bg-indigo-600 dark:bg-teal-400' : 'bg-slate-400 dark:bg-slate-500'}`}
                initial={false}
                animate={{ width: `${Math.max(8, actPct)}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Volumetric (Dim) Weight</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {volumetricWeightKg.toLocaleString()} kg
              </span>
            </div>
            <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-md bg-slate-200/80 dark:bg-[#213538]">
              <motion.div
                className={`h-full rounded-md ${billedDim ? 'bg-amber-500' : 'bg-slate-400 dark:bg-slate-500'}`}
                initial={false}
                animate={{ width: `${Math.max(8, volPct)}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              />
            </div>
          </div>
        </div>

        <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] leading-relaxed text-slate-600 dark:border-[#243B3F] dark:bg-[#122023] dark:text-slate-300">
          {billedDim ? (
            <>
              <span className="font-bold text-amber-800 dark:text-amber-300">Dim-Weight Triggered:</span> Your cargo is bulky relative to weight—carriers bill{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                +{(volumetricWeightKg - actualWeightKg).toFixed(1)} kg
              </span>{' '}
              of “air” unless cartons are right-sized.
            </>
          ) : (
            <>
              <span className="font-bold text-emerald-800 dark:text-emerald-300">Dense Cargo:</span> Actual weight governs billing, so you are not paying a dimensional weight penalty.
            </>
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * 3. Interactive 5-Node Incoterms® 2020 Multimodal Journey Map
 */
export function IncotermsJourneyMap({ incoterm }: { incoterm: IncotermSpec }) {
  const costPct = Math.round((incoterm.costTransferStep / 10) * 100);
  const riskPct = Math.round((incoterm.riskTransferStep / 10) * 100);
  const hasCTermSplit = costPct > riskPct;

  const nodes = [
    { label: 'Seller Factory', sub: 'Origin Dock', icon: Factory },
    { label: 'Origin Port', sub: 'Export Customs', icon: Truck },
    { label: 'Main Carriage', sub: 'Vessel / Air', icon: Anchor },
    { label: 'Dest. Port', sub: 'Import Customs', icon: Plane },
    { label: 'Buyer Door', sub: 'Final Unload', icon: Warehouse },
  ];

  return (
    <div className="space-y-4">
      {/* 5-Node Visual Route Diagram */}
      <div className="relative rounded-xl border border-slate-200/90 bg-white p-4 dark:border-[#243B3F] dark:bg-[#122023]">
        <div className="grid grid-cols-5 gap-2">
          {nodes.map((node, idx) => {
            const Icon = node.icon;
            const nodePct = idx * 25;
            const sellerPaysHere = costPct >= nodePct;
            const sellerRiskHere = riskPct >= nodePct;
            return (
              <div key={node.label} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                    sellerPaysHere && sellerRiskHere
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-300'
                      : sellerPaysHere
                      ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-500/70 dark:bg-amber-950/50 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="mt-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {node.label}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  {node.sub}
                </span>
              </div>
            );
          })}
        </div>

        {/* Dual Animated Cost & Risk Tracks */}
        <div className="mt-5 space-y-3.5">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>Freight Cost Responsibility (Seller = Teal · Buyer = Slate)</span>
              <span className="font-mono text-indigo-700 dark:text-teal-300 tabular-nums">
                Seller pays to {costPct}% mark
              </span>
            </div>
            <div className="relative mt-1.5 h-4 w-full overflow-hidden rounded-md border border-slate-200 bg-slate-200/80 dark:border-[#243B3F] dark:bg-[#1E3337]">
              <motion.div
                className="h-full bg-indigo-600 dark:bg-teal-500"
                initial={false}
                animate={{ width: `${costPct}%` }}
                transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>Cargo Loss / Damage Risk (Seller = Amber · Buyer = Emerald)</span>
              <span className="font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                Risk transfers at {riskPct}% mark
              </span>
            </div>
            <div className="relative mt-1.5 h-4 w-full overflow-hidden rounded-md border border-slate-200 bg-emerald-500/75 dark:border-[#243B3F] dark:bg-emerald-600/65">
              <motion.div
                className="h-full bg-amber-500"
                initial={false}
                animate={{ width: `${riskPct}%` }}
                transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
              />
              {hasCTermSplit && (
                <div
                  className="pointer-events-none absolute top-0 bottom-0 border-x-2 border-dashed border-rose-600 bg-rose-500/20"
                  style={{ left: `${riskPct}%`, width: `${costPct - riskPct}%` }}
                  title="C-Term Risk vs Cost Split Zone"
                />
              )}
            </div>
          </div>
        </div>

        {hasCTermSplit && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
            <span className="font-bold">C-Term Split Zone Highlighted ({incoterm.code}):</span>{' '}
            Risk shifts to the <strong>Buyer at Origin ({riskPct}%)</strong> even though the{' '}
            <strong>Seller pays freight to Destination ({costPct}%)</strong>. That gap is the #1 real-world cargo claim trap!
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 4. Interactive Top-Down Warehouse Picking Path Map + OTIF Overlap Funnel
 */
export function WarehousePickingVisual({
  pickingMethod,
  otifPct,
  onTimePct,
  inFullPct,
  spaceUtilizationPct,
}: {
  pickingMethod: 'discrete' | 'batch' | 'zone' | 'wave';
  otifPct: number;
  onTimePct: number;
  inFullPct: number;
  spaceUtilizationPct: number;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const pathMeta: Record<
    typeof pickingMethod,
    { title: string; note: string; paths: { d: string; color: string }[] }
  > = {
    discrete: {
      title: 'Discrete Picking (1 Order = 1 Full Loop)',
      note: 'Picker walks the entire warehouse for every single order — highest travel waste.',
      paths: [
        {
          d: 'M 42 132 L 96 132 L 96 34 L 166 34 L 166 132 L 236 132 L 236 42 L 308 42 L 308 132 L 352 132',
          color: '#F43F5E',
        },
      ],
    },
    batch: {
      title: 'Batch Picking (Multiple Orders in 1 Pass)',
      note: 'One picker sweeps 4–8 orders simultaneously into tote carts, cutting walk distance ~38%.',
      paths: [
        {
          d: 'M 42 132 L 96 132 L 96 50 L 236 50 L 236 132 L 352 132',
          color: isDark ? '#2DD4BF' : '#0F766E',
        },
      ],
    },
    zone: {
      title: 'Zone Picking (Dedicated Pickers per Aisle Zone)',
      note: 'Pickers stay in Zone A / B / C and hand totes across a central conveyor belt.',
      paths: [
        { d: 'M 42 110 L 118 110 L 118 46 L 154 46', color: isDark ? '#2DD4BF' : '#0F766E' },
        { d: 'M 176 46 L 214 46 L 214 118 L 248 118', color: '#38BDF8' },
        { d: 'M 268 118 L 306 118 L 306 54 L 352 54', color: '#F59E0B' },
      ],
    },
    wave: {
      title: 'Wave Picking (Carrier-Cutoff Synchronized Waves)',
      note: 'Groups urgent carrier-cutoff orders into timed multi-zone release waves (~1.52× throughput).',
      paths: [
        { d: 'M 42 54 L 164 54 L 164 90 L 352 90', color: isDark ? '#2DD4BF' : '#0F766E' },
        { d: 'M 42 126 L 234 126 L 234 90 L 352 90', color: '#34D399' },
      ],
    },
  };

  const active = pathMeta[pickingMethod];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Top-down Warehouse Picking Blueprint */}
      <div className="surface-card lg:col-span-7 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-display font-bold text-slate-900 dark:text-white">
            {active.title}
          </span>
          <span className="font-mono text-[11px] text-indigo-700 dark:text-teal-300 capitalize">
            {pickingMethod} mode
          </span>
        </div>

        <svg
          viewBox="0 0 390 165"
          role="img"
          aria-label={`Warehouse top-down picking blueprint illustrating ${pickingMethod} picking path`}
          className="h-auto w-full rounded-xl border border-slate-200/80 bg-slate-50 dark:border-[#243B3F] dark:bg-[#0E1A1C]"
        >
          {/* Inbound & Outbound Docks */}
          <rect
            x="10"
            y="20"
            width="32"
            height="125"
            rx="4"
            fill={isDark ? '#1A3033' : '#DCE8E6'}
            stroke={isDark ? '#476A70' : '#8FA9A6'}
          />
          <text
            x="26"
            y="86"
            textAnchor="middle"
            transform="rotate(-90 26 86)"
            className="fill-slate-700 dark:fill-slate-200 font-mono text-[9px] font-bold"
          >
            STAGING
          </text>

          <rect
            x="348"
            y="20"
            width="32"
            height="125"
            rx="4"
            fill={isDark ? '#11302D' : '#D4ECE8'}
            stroke={isDark ? '#2DD4BF' : '#0F766E'}
          />
          <text
            x="364"
            y="86"
            textAnchor="middle"
            transform="rotate(-90 364 86)"
            className="fill-indigo-800 dark:fill-teal-300 font-mono text-[9px] font-bold"
          >
            PACK/SHIP
          </text>

          {/* 4 Pallet Racking Aisles */}
          {[68, 138, 208, 278].map((rx, i) => (
            <g key={rx}>
              <rect
                x={rx}
                y="24"
                width="20"
                height="116"
                rx="3"
                fill={isDark ? '#152528' : '#FFFFFF'}
                stroke={isDark ? '#334E53' : '#B8C8C6'}
                strokeWidth="1.2"
              />
              <text
                x={rx + 10}
                y="18"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 font-mono text-[8.5px] font-semibold"
              >
                RACK {String.fromCharCode(65 + i)}
              </text>
              {/* Pallet slot marks */}
              {[34, 58, 82, 106, 126].map((py) => (
                <rect
                  key={py}
                  x={rx + 3}
                  y={py}
                  width="14"
                  height="9"
                  rx="1.5"
                  fill={isDark ? '#243B3F' : '#E3ECEA'}
                />
              ))}
            </g>
          ))}

          {/* Animated Picker Route Paths */}
          {active.paths.map((p, idx) => (
            <motion.path
              key={`${pickingMethod}-${idx}`}
              d={p.d}
              fill="none"
              stroke={p.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 4"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            />
          ))}

          {/* Pick target pins */}
          {[
            [96, 50],
            [166, 38],
            [236, 118],
            [306, 54],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="4.5"
              fill={isDark ? '#2DD4BF' : '#0F766E'}
              stroke={isDark ? '#0E1A1C' : '#FFFFFF'}
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
          {active.note}
        </p>
      </div>

      {/* Live OTIF & Space Gauges */}
      <div className="surface-card lg:col-span-5 rounded-2xl p-4 flex flex-col justify-between space-y-3">
        <div>
          <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
            Visual OTIF & Warehouse Capacity Health
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Notice how True OTIF is stricter than On-Time or In-Full alone.
          </p>
        </div>

        <div className="space-y-3">
          {[
            { label: 'On-Time Delivery', pct: onTimePct, target: 95, color: 'bg-indigo-500 dark:bg-teal-400' },
            { label: 'In-Full Fulfillment', pct: inFullPct, target: 95, color: 'bg-sky-600 dark:bg-sky-400' },
            {
              label: 'True Combined OTIF',
              pct: otifPct,
              target: 95,
              color: otifPct >= 95 ? 'bg-emerald-600 dark:bg-emerald-400' : otifPct >= 90 ? 'bg-amber-500' : 'bg-rose-500',
            },
            {
              label: 'Pallet Space Utilization',
              pct: spaceUtilizationPct,
              target: 85,
              color: spaceUtilizationPct > 85 ? 'bg-rose-500' : 'bg-emerald-600 dark:bg-emerald-400',
            },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{bar.label}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {bar.pct}% <span className="font-normal text-slate-400">/ {bar.target}%</span>
                </span>
              </div>
              <div className="relative mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1B2F33]">
                <motion.div
                  className={`h-full rounded-full ${bar.color}`}
                  initial={false}
                  animate={{ width: `${Math.min(100, bar.pct)}%` }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                />
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-slate-900/50 dark:bg-white/70"
                  style={{ left: `${bar.target}%` }}
                  title={`Target: ${bar.target}%`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Procurement Stacked TCO Comparison + Bullwhip Wave Curve
 */
export function TcoBreakdownVisual({
  unitPriceA,
  freightA,
  defectCostPerUnitA,
  unitPriceB,
  freightB,
  defectCostPerUnitB,
}: {
  unitPriceA: number;
  freightA: number;
  defectCostPerUnitA: number;
  unitPriceB: number;
  freightB: number;
  defectCostPerUnitB: number;
}) {
  const totalA = unitPriceA + freightA + defectCostPerUnitA;
  const totalB = unitPriceB + freightB + defectCostPerUnitB;
  const maxVal = Math.max(totalA, totalB, 1);

  const rows = [
    {
      name: 'Supplier A',
      unit: unitPriceA,
      freight: freightA,
      defect: defectCostPerUnitA,
      total: totalA,
      winner: totalA <= totalB,
    },
    {
      name: 'Supplier B',
      unit: unitPriceB,
      freight: freightB,
      defect: defectCostPerUnitB,
      total: totalB,
      winner: totalB < totalA,
    },
  ];

  return (
    <div className="surface-card rounded-2xl p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
          Visual TCO Cost Stack per Unit (Why Cheapest Sticker Price Can Lose)
        </h4>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-700 dark:bg-slate-400" /> Unit Price
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500 dark:bg-teal-400" /> Freight
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" /> Hidden Defect Rework
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                {r.name}{' '}
                {r.winner && (
                  <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    · Lower True TCO
                  </span>
                )}
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                ${r.total.toFixed(2)}/u{' '}
                <span className="font-normal text-slate-500 dark:text-slate-400">
                  (${r.unit.toFixed(2)} + ${r.freight.toFixed(2)} + ${r.defect.toFixed(2)})
                </span>
              </span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-[#1B2F33]">
              <motion.div
                className="h-full bg-slate-700 dark:bg-slate-400"
                initial={false}
                animate={{ width: `${(r.unit / maxVal) * 100}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                title={`Unit Price: $${r.unit.toFixed(2)}`}
              />
              <motion.div
                className="h-full bg-indigo-500 dark:bg-teal-400"
                initial={false}
                animate={{ width: `${(r.freight / maxVal) * 100}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                title={`Freight: $${r.freight.toFixed(2)}`}
              />
              <motion.div
                className="h-full bg-rose-500"
                initial={false}
                animate={{ width: `${(r.defect / maxVal) * 100}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                title={`Defect Rework: $${r.defect.toFixed(2)}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BullwhipWaveChart({ points }: { points: BullwhipPoint[] }) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const W = 520;
  const H = 165;
  const baselineY = 88;
  const maxAmp = Math.max(...points.map((p) => p.varianceMultiplier), 2.5);

  const segments: string[] = [];
  const tierWidth = (W - 60) / points.length;
  points.forEach((pt, idx) => {
    const x0 = 30 + idx * tierWidth;
    const xm1 = x0 + tierWidth * 0.25;
    const xm2 = x0 + tierWidth * 0.5;
    const xm3 = x0 + tierWidth * 0.75;
    const x1 = x0 + tierWidth;
    const amp = Math.min(54, (pt.varianceMultiplier / maxAmp) * 52);
    if (idx === 0) {
      segments.push(`M ${x0} ${baselineY}`);
    }
    segments.push(
      `Q ${xm1} ${baselineY - amp}, ${xm2} ${baselineY} Q ${xm3} ${baselineY + amp}, ${x1} ${baselineY}`
    );
  });

  const lastMult = points[points.length - 1]?.varianceMultiplier ?? 1;
  const strokeColor =
    lastMult >= 2.2 ? '#F43F5E' : lastMult >= 1.5 ? '#F59E0B' : isDark ? '#2DD4BF' : '#0F766E';

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
      <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
        <span>Upstream Order Oscillation Wave (Customer → Factory)</span>
        <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
          Peak: {lastMult.toFixed(2)}× variance
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Bullwhip demand amplification wave reaching ${lastMult.toFixed(2)}x variance at factory`}
        className="h-auto w-full"
      >
        <line
          x1="24"
          y1={baselineY}
          x2={W - 24}
          y2={baselineY}
          stroke={isDark ? '#334E53' : '#CBD5E1'}
          strokeDasharray="4 4"
        />
        <motion.path
          d={segments.join(' ')}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          initial={false}
          animate={{ d: segments.join(' ') }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        />
        {points.map((pt, idx) => {
          const cx = 30 + idx * tierWidth + tierWidth * 0.5;
          return (
            <g key={pt.tier}>
              <circle cx={cx} cy={baselineY} r="3.5" fill={strokeColor} />
              <text
                x={cx}
                y={H - 10}
                textAnchor="middle"
                className="fill-slate-600 dark:fill-slate-300 font-mono text-[9.5px] font-semibold"
              >
                {pt.tier.split(' ')[0]} ({pt.varianceMultiplier.toFixed(1)}×)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * 6. Visual SAP S/4HANA Linked Document Flow Chain
 */
export function SapDocumentFlowVisual({
  track,
  activeStepIdx,
  completedSteps,
  onSelectStep,
}: {
  track: SapTrack;
  activeStepIdx: number;
  completedSteps: Record<string, boolean>;
  onSelectStep: (idx: number) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-[#243B3F] dark:bg-[#0E1A1C]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          SAP S/4HANA Live Document Flow Chain (Click any node to open screen)
        </p>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Linked ERP Audit Trail
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {track.steps.map((step, idx) => {
          const done = Boolean(completedSteps[step.id]);
          const active = idx === activeStepIdx;
          return (
            <div key={step.id} className="relative flex items-center">
              <button
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`flex w-full flex-col rounded-xl border p-3 text-left transition-all ${
                  active
                    ? 'border-indigo-600 bg-white shadow-xs ring-2 ring-indigo-500/15 dark:border-teal-400 dark:bg-[#192D30] dark:ring-teal-400/20'
                    : done
                    ? 'border-emerald-300 bg-emerald-50/70 hover:bg-white dark:border-emerald-700/70 dark:bg-emerald-950/45 dark:hover:bg-[#192D30]'
                    : 'border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white dark:border-[#243B3F] dark:bg-[#152528] dark:hover:border-teal-500/40 dark:hover:bg-[#192D30]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold text-indigo-700 dark:text-teal-300">
                    {step.tcode}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                      0{idx + 1}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-white">
                  {step.title}
                </p>
                <p
                  className={`mt-1 truncate font-mono text-[10px] ${
                    done
                      ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {done ? `Posted: ${step.docOutputPrefix}` : `Next: ${step.fioriApp}`}
                </p>
              </button>
              {idx < track.steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`hidden sm:block h-0.5 w-3 shrink-0 ${
                    done ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-[#2A4448]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 7. ERP Order-to-Cash Visual 4-Gate Pre-Release Inspector
 */
export function ErpOrderVisualGauges({
  weightKg,
  maxWeightKg,
  cubeM3,
  maxCubeM3,
  orderValueUsd,
  creditLimitUsd,
  origin,
  destination,
  incoterm,
}: {
  weightKg: number;
  maxWeightKg: number;
  cubeM3: number;
  maxCubeM3: number;
  orderValueUsd: number;
  creditLimitUsd: number;
  origin: string;
  destination: string;
  incoterm: string;
}) {
  const weightPct = Math.round((weightKg / Math.max(1, maxWeightKg)) * 100);
  const cubePct = Math.round((cubeM3 / Math.max(1, maxCubeM3)) * 100);
  const creditPct = Math.round((orderValueUsd / Math.max(1, creditLimitUsd)) * 100);

  const gauges = [
    { label: 'Payload Weight', pct: weightPct, detail: `${weightKg.toLocaleString()} / ${maxWeightKg.toLocaleString()} kg` },
    { label: 'Container Cube', pct: cubePct, detail: `${cubeM3} / ${maxCubeM3} CBM` },
    { label: 'Credit Limit Usage', pct: creditPct, detail: `$${orderValueUsd.toLocaleString()} / $${creditLimitUsd.toLocaleString()}` },
  ];

  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 space-y-3.5 dark:border-[#243B3F] dark:bg-[#0E1A1C]">
      {/* Mini Route Corridor */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 truncate">
          <Package className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-teal-400" />
          <span className="truncate">{origin}</span>
        </div>
        <div className="flex flex-1 items-center gap-1.5 px-2">
          <div className="h-px flex-1 border-t border-dashed border-slate-400 dark:border-[#334E53]" />
          <span className="font-mono text-[10px] font-bold text-indigo-700 dark:text-teal-300 whitespace-nowrap">
            {incoterm}
          </span>
          <div className="h-px flex-1 border-t border-dashed border-slate-400 dark:border-[#334E53]" />
        </div>
        <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 truncate">
          <span className="truncate">{destination}</span>
          <Truck className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-teal-400" />
        </div>
      </div>

      {/* Live Numeric Load Gauges (neutral visual math so user still makes the call) */}
      <div className="grid gap-3 sm:grid-cols-3">
        {gauges.map((g) => (
          <div
            key={g.label}
            className="rounded-lg border border-slate-200/80 bg-white p-2.5 dark:border-[#243B3F] dark:bg-[#152528]"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-600 dark:text-slate-300">{g.label}</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {g.pct}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#213538]">
              <motion.div
                className="h-full rounded-full bg-indigo-600 dark:bg-teal-400"
                initial={false}
                animate={{ width: `${Math.min(100, g.pct)}%` }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              />
            </div>
            <p className="mt-1 font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
              {g.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
