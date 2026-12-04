import React, { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'motion/react';
import { BookmarkPlus, TrendingUp, RefreshCw } from 'lucide-react';
import {
  generateDemandForecastSeries,
  generateInventoryTurnoverSeries,
} from '../utils/supplyChainMath';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { AnimatedReveal, EASE_OUT_EXPO, SPRING_TAB } from './MotionPrimitives';

interface CustomTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{
    name?: string;
    value?: number;
    dataKey?: string;
    color?: string;
    payload?: Record<string, unknown>;
  }>;
}

function ForecastTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as
    | {
        actualDemand?: number;
        expSmoothingForecast?: number;
        movingAvgForecast?: number;
        absErrorPct?: number;
      }
    | undefined;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md text-xs space-y-1.5 backdrop-blur-sm dark:border-[#2C464B] dark:bg-[#101E21]/95 dark:text-slate-100">
      <p className="font-display font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-[#23393D] pb-1">
        {label} Forecast Breakdown
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Actual Demand</span>
          <span className="font-bold text-teal-700 dark:text-teal-300">
            {Number(row?.actualDemand ?? 0).toLocaleString()} u
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">SES Forecast (α)</span>
          <span className="font-bold text-slate-900 dark:text-sky-300">
            {Number(row?.expSmoothingForecast ?? 0).toLocaleString()} u
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">3-Mo Moving Avg</span>
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            {Number(row?.movingAvgForecast ?? 0).toLocaleString()} u
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 dark:border-[#23393D] pt-1">
          <span className="text-slate-500 dark:text-slate-400">Monthly Error</span>
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {row?.absErrorPct ?? 0}%
          </span>
        </div>
      </div>
    </div>
  );
}

function TurnoverTooltip({
  active,
  payload,
  label,
  mode,
}: CustomTooltipProps & { mode: 'quarterly' | 'sensitivity' }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload as
    | {
        turnoverRate?: number;
        daysOfSupply?: number;
        avgStockUnits?: number;
        annualHoldingCostUsd?: number;
      }
    | undefined;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md text-xs space-y-1.5 backdrop-blur-sm dark:border-[#2C464B] dark:bg-[#101E21]/95 dark:text-slate-100">
      <p className="font-display font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-[#23393D] pb-1">
        {label} Performance
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Inventory Turnover</span>
          <span className="font-bold text-teal-700 dark:text-teal-300">
            {row?.turnoverRate ?? 0}x / yr
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Days of Supply</span>
          <span className="font-bold text-amber-700 dark:text-amber-300">
            {row?.daysOfSupply ?? 0} days
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600 dark:text-slate-300">Avg On-Hand Stock</span>
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {Number(row?.avgStockUnits ?? 0).toLocaleString()} u
          </span>
        </div>
        {mode === 'sensitivity' && row?.annualHoldingCostUsd !== undefined && (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 dark:border-[#23393D] pt-1">
            <span className="text-slate-500 dark:text-slate-400">Carrying Cost</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              ${Number(row.annualHoldingCostUsd).toLocaleString()}/yr
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Dynamic Recharts Demand Forecasting Trends Visualizer (12-Month SES vs. 3-Mo SMA + Safety Band)
 */
export function DemandForecastRechart({
  annualDemand,
  demandStdDevDaily,
  serviceLevelZ,
  guidedMode,
  onSaveSnapshot,
}: {
  annualDemand: number;
  demandStdDevDaily: number;
  serviceLevelZ: number;
  guidedMode: boolean;
  onSaveSnapshot?: (lab: string, title: string, summary: string) => void;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const [smoothingAlpha, setSmoothingAlpha] = useState(0.35);
  const [seasonalityPct, setSeasonalityPct] = useState(25);
  const [annualTrendPct, setAnnualTrendPct] = useState(10);
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [showSafetyBand, setShowSafetyBand] = useState(true);

  const forecast = useMemo(
    () =>
      generateDemandForecastSeries({
        annualDemand,
        demandStdDevDaily,
        serviceLevelZ,
        seasonalityPct,
        annualTrendPct,
        smoothingAlpha,
      }),
    [annualDemand, demandStdDevDaily, serviceLevelZ, seasonalityPct, annualTrendPct, smoothingAlpha]
  );

  const accuracyStatus =
    forecast.mapePct <= 10
      ? { label: 'High Accuracy (≤10%)', cls: 'text-emerald-700 dark:text-emerald-400' }
      : forecast.mapePct <= 18
      ? { label: 'Moderate Error (10–18%)', cls: 'text-amber-700 dark:text-amber-400' }
      : { label: 'High Lag (>18%)', cls: 'text-rose-700 dark:text-rose-400' };

  const gridStroke = isDark ? '#223539' : '#E2E8F0';
  const axisStroke = isDark ? '#324B50' : '#CBD5E1';
  const tickFill = isDark ? '#9CB3B0' : '#475569';
  const actualStroke = isDark ? '#2DD4BF' : '#0F766E';
  const sesStroke = isDark ? '#7DD3FC' : '#1E3A5F';
  const smaStroke = isDark ? '#FBBF24' : '#D97706';
  const bandStroke = isDark ? '#34D399' : '#059669';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
      className="surface-card rounded-2xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-[#213538]">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              12-Month Demand Forecasting Trends (Exponential Smoothing vs. Moving Avg)
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Synced live with Annual Demand ({annualDemand.toLocaleString()} u/yr) &amp;{' '}
            <GlossaryTerm term="Safety Stock" /> Z-buffer. Tune α, seasonality, and growth to test forecast lag.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onSaveSnapshot && (
            <button
              type="button"
              onClick={() =>
                onSaveSnapshot(
                  'Demand Forecast',
                  `MAPE ${forecast.mapePct}% · α=${smoothingAlpha.toFixed(2)}`,
                  `MAD ${forecast.madUnits} u/mo, Peak ${forecast.peakMonth} (${forecast.peakDemand.toLocaleString()} u), Seasonality ${seasonalityPct}%`
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
          )}
        </div>
      </div>

      {/* Interactive Forecasting Controls */}
      <div className="grid gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-[#243B3F] dark:bg-[#17282B]/80 sm:grid-cols-3">
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
            <label htmlFor="forecast-alpha">Smoothing Alpha (α)</label>
            <span className="font-mono font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
              {smoothingAlpha.toFixed(2)}
            </span>
          </div>
          <input
            id="forecast-alpha"
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            value={smoothingAlpha}
            onChange={(e) => setSmoothingAlpha(Number(e.target.value))}
            className="mt-1.5 w-full accent-teal-600"
          />
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Low α = smooth · High α = reactive
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
            <label htmlFor="forecast-seasonality">Seasonality Swing</label>
            <span className="font-mono font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
              ±{seasonalityPct}%
            </span>
          </div>
          <input
            id="forecast-seasonality"
            type="range"
            min={0}
            max={45}
            step={5}
            value={seasonalityPct}
            onChange={(e) => setSeasonalityPct(Number(e.target.value))}
            className="mt-1.5 w-full accent-teal-600"
          />
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Q4 retail surge vs. winter dip
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
            <label htmlFor="forecast-trend">Annual Growth Trend</label>
            <span className="font-mono font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
              {annualTrendPct >= 0 ? `+${annualTrendPct}%` : `${annualTrendPct}%`}
            </span>
          </div>
          <input
            id="forecast-trend"
            type="range"
            min={-15}
            max={30}
            step={5}
            value={annualTrendPct}
            onChange={(e) => setAnnualTrendPct(Number(e.target.value))}
            className="mt-1.5 w-full accent-teal-600"
          />
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Multi-quarter demand slope
          </p>
        </div>
      </div>

      {/* Accuracy KPI Strip + Overlay Checkboxes */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3 text-xs dark:border-[#213538]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 tabular-nums">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Forecast MAPE: </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">{forecast.mapePct}%</span>{' '}
            <span className={`font-semibold ${accuracyStatus.cls}`}>· {accuracyStatus.label}</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">MAD: </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {forecast.madUnits.toLocaleString()} u/mo
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Bias: </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {forecast.forecastBiasPct > 0
                ? `+${forecast.forecastBiasPct}%`
                : `${forecast.forecastBiasPct}%`}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Peak: </span>
            <span className="font-mono font-bold text-teal-800 dark:text-teal-300">
              {forecast.peakMonth} ({forecast.peakDemand.toLocaleString()} u)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showMovingAvg}
              onChange={(e) => setShowMovingAvg(e.target.checked)}
              className="accent-amber-500"
            />
            3-Mo Moving Avg
          </label>
          <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showSafetyBand}
              onChange={(e) => setShowSafetyBand(e.target.checked)}
              className="accent-teal-600"
            />
            Safety Band
          </label>
        </div>
      </div>

      {/* Recharts ComposedChart */}
      <div className="h-[290px] w-full min-w-0" data-testid="recharts-demand-forecast">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={forecast.series}
            margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
          >
            <defs>
              <linearGradient id="actualDemandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={actualStroke} stopOpacity={isDark ? 0.28 : 0.22} />
                <stop offset="95%" stopColor={actualStroke} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 4" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: tickFill }}
              axisLine={{ stroke: axisStroke }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: tickFill }}
              axisLine={false}
              tickLine={false}
              width={52}
              tickFormatter={(v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
            />
            <Tooltip content={<ForecastTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: tickFill }}
              iconType="plainline"
            />

            {showSafetyBand && (
              <Line
                type="monotone"
                dataKey="upperBand"
                name="Upper Safety Band"
                stroke={bandStroke}
                strokeWidth={1.3}
                strokeDasharray="4 4"
                dot={false}
                activeDot={false}
                animationDuration={380}
              />
            )}
            {showSafetyBand && (
              <Line
                type="monotone"
                dataKey="lowerBand"
                name="Lower Safety Band"
                stroke={bandStroke}
                strokeWidth={1.3}
                strokeDasharray="4 4"
                dot={false}
                activeDot={false}
                animationDuration={380}
              />
            )}

            <Area
              type="monotone"
              dataKey="actualDemand"
              name="Actual Demand (u)"
              stroke={actualStroke}
              strokeWidth={2.5}
              fill="url(#actualDemandFill)"
              dot={{ r: 3, fill: actualStroke, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: actualStroke, stroke: '#FFFFFF', strokeWidth: 2 }}
              animationDuration={420}
            />

            <Line
              type="monotone"
              dataKey="expSmoothingForecast"
              name={`SES Forecast (α=${smoothingAlpha.toFixed(2)})`}
              stroke={sesStroke}
              strokeWidth={2.2}
              strokeDasharray="6 3"
              dot={{ r: 2.5, fill: sesStroke }}
              animationDuration={420}
            />

            {showMovingAvg && (
              <Line
                type="monotone"
                dataKey="movingAvgForecast"
                name="3-Mo Moving Avg"
                stroke={smaStroke}
                strokeWidth={2}
                strokeDasharray="2 3"
                dot={false}
                animationDuration={420}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <AnimatedReveal show={guidedMode}>
        <p className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs text-indigo-950 leading-relaxed dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100">
          <span className="font-semibold">Demand Planner Tip:</span> Simple Exponential Smoothing
          calculates <span className="font-mono">F(t) = α · A(t−1) + (1 − α) · F(t−1)</span>.
          Slide <span className="font-mono">α</span> above <span className="font-mono">0.65</span>{' '}
          when launching a promotion so forecasts react fast; keep{' '}
          <span className="font-mono">α</span> near <span className="font-mono">0.20–0.35</span>{' '}
          for mature SKUs to avoid chasing random weekly noise.
        </p>
      </AnimatedReveal>
    </motion.div>
  );
}

/**
 * Dynamic Recharts Inventory Turnover & Days of Supply Analyzer (Quarterly + Stock-Level Sensitivity)
 */
export function InventoryTurnoverRechart({
  annualDemand,
  averageInventoryUnits,
  holdingCostPerUnit,
  guidedMode,
  onSaveSnapshot,
}: {
  annualDemand: number;
  averageInventoryUnits: number;
  holdingCostPerUnit: number;
  guidedMode: boolean;
  onSaveSnapshot?: (lab: string, title: string, summary: string) => void;
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';

  const [viewMode, setViewMode] = useState<'quarterly' | 'sensitivity'>('quarterly');
  const [benchmarkTurns, setBenchmarkTurns] = useState<number>(8);

  const turnover = useMemo(
    () =>
      generateInventoryTurnoverSeries({
        annualDemand,
        averageInventoryUnits,
        holdingCostPerUnit,
        benchmarkTurns,
      }),
    [annualDemand, averageInventoryUnits, holdingCostPerUnit, benchmarkTurns]
  );

  const annualCarryingUsd = Math.round(averageInventoryUnits * holdingCostPerUnit);
  const benchmarkBadge =
    turnover.gapToBenchmark >= 0.25
      ? { text: `+${turnover.gapToBenchmark}x Above Target`, cls: 'text-emerald-700 dark:text-emerald-400' }
      : turnover.gapToBenchmark >= -0.25
      ? { text: 'On Target', cls: 'text-teal-700 dark:text-teal-300' }
      : { text: `${turnover.gapToBenchmark}x Below Target`, cls: 'text-amber-700 dark:text-amber-400' };

  const chartRows = useMemo(
    () =>
      viewMode === 'quarterly'
        ? turnover.quarterly.map((q) => ({
            label: q.quarter,
            turnoverRate: q.turnoverRate,
            daysOfSupply: q.daysOfSupply,
            avgStockUnits: q.avgStockUnits,
            annualHoldingCostUsd: undefined as number | undefined,
            isCurrent: false,
          }))
        : turnover.sensitivity.map((s) => ({
            label: s.scenarioLabel,
            turnoverRate: s.turnoverRate,
            daysOfSupply: s.daysOfSupply,
            avgStockUnits: s.avgInventoryUnits,
            annualHoldingCostUsd: s.annualHoldingCostUsd as number | undefined,
            isCurrent: s.isCurrent,
          })),
    [turnover, viewMode]
  );

  const gridStroke = isDark ? '#223539' : '#E2E8F0';
  const axisStroke = isDark ? '#324B50' : '#CBD5E1';
  const tickFill = isDark ? '#9CB3B0' : '#475569';
  const barPrimary = isDark ? '#14B8A6' : '#0F766E';
  const barSecondary = isDark ? '#375A5E' : '#93B7B2';
  const dosLine = isDark ? '#FBBF24' : '#D97706';
  const refStroke = isDark ? '#34D399' : '#059669';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: 0.05, ease: EASE_OUT_EXPO }}
      className="surface-card rounded-2xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-[#213538]">
        <div>
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Inventory Turnover Rate &amp; Days of Supply (DOS) Analyzer
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Compare <GlossaryTerm term="Inventory Turnover" /> (left axis, bars) against{' '}
            <GlossaryTerm term="DOS" /> (right axis, line) as stock levels or quarterly velocity shift.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Inventory turnover chart view"
            className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-[#0D1A1C] dark:border dark:border-[#23393D]"
          >
            {(['quarterly', 'sensitivity'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`relative rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  viewMode === m
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {viewMode === m && (
                  <motion.span
                    layoutId="turnover-mode-pill"
                    transition={SPRING_TAB}
                    className="absolute inset-0 rounded-md bg-white shadow-xs dark:bg-[#192D30] dark:ring-1 dark:ring-teal-500/30"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {m === 'quarterly' ? 'Quarterly Trend' : 'Stock-Level Sensitivity'}
                </span>
              </button>
            ))}
          </div>

          <label className="sr-only" htmlFor="turnover-benchmark">
            Industry Turnover Benchmark
          </label>
          <select
            id="turnover-benchmark"
            value={benchmarkTurns}
            onChange={(e) => setBenchmarkTurns(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-[#2B4448] dark:bg-[#0F1D20] dark:text-slate-100"
          >
            <option value={6}>Benchmark: 6x (Industrial Mfg)</option>
            <option value={8}>Benchmark: 8x (Wholesale Dist.)</option>
            <option value={12}>Benchmark: 12x (Fast Retail)</option>
          </select>

          {onSaveSnapshot && (
            <button
              type="button"
              onClick={() =>
                onSaveSnapshot(
                  'Turnover Analysis',
                  `${turnover.currentTurnover}x Turns · ${turnover.currentDos}d DOS`,
                  `Benchmark ${benchmarkTurns}x (${benchmarkBadge.text}), Carrying $${annualCarryingUsd.toLocaleString()}/yr`
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save
            </button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-100 pb-3 text-xs tabular-nums dark:border-[#213538]">
        <div>
          <span className="text-slate-500 dark:text-slate-400">Current Turnover: </span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {turnover.currentTurnover}x/yr
          </span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Days of Supply: </span>
          <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
            {turnover.currentDos} days
          </span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">vs. {benchmarkTurns}x Benchmark: </span>
          <span className={`font-mono font-bold ${benchmarkBadge.cls}`}>{benchmarkBadge.text}</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400">Annual Holding Cost: </span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            ${annualCarryingUsd.toLocaleString()}/yr
          </span>
        </div>
      </div>

      {/* Recharts Dual-Axis ComposedChart */}
      <div className="h-[290px] w-full min-w-0" data-testid="recharts-inventory-turnover">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartRows}
            margin={{ top: 14, right: 16, left: 4, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 4" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: tickFill }}
              axisLine={{ stroke: axisStroke }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 11, fill: barPrimary }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v: number) => `${v}x`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11, fill: dosLine }}
              axisLine={false}
              tickLine={false}
              width={48}
              tickFormatter={(v: number) => `${v}d`}
            />
            <Tooltip content={<TurnoverTooltip mode={viewMode} />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px', color: tickFill }} />

            <ReferenceLine
              yAxisId="left"
              y={benchmarkTurns}
              stroke={refStroke}
              strokeWidth={1.6}
              strokeDasharray="5 4"
              label={{
                value: `Target ${benchmarkTurns}x`,
                position: 'insideTopRight',
                fill: refStroke,
                fontSize: 10,
                fontWeight: 700,
              }}
            />

            <Bar
              yAxisId="left"
              dataKey="turnoverRate"
              name="Inventory Turnover (x/yr)"
              fill={barPrimary}
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
              animationDuration={420}
            >
              {chartRows.map((entry, idx) => {
                const fill =
                  viewMode === 'quarterly'
                    ? barPrimary
                    : entry.isCurrent
                    ? barPrimary
                    : barSecondary;
                return <Cell key={`turn-bar-${idx}`} fill={fill} />;
              })}
            </Bar>

            <Line
              yAxisId="right"
              type="monotone"
              dataKey="daysOfSupply"
              name="Days of Supply (days)"
              stroke={dosLine}
              strokeWidth={2.5}
              dot={{ r: 4, fill: dosLine, stroke: isDark ? '#122023' : '#FFFFFF', strokeWidth: 1.5 }}
              activeDot={{ r: 6, fill: dosLine, stroke: '#FFFFFF', strokeWidth: 2 }}
              animationDuration={420}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <AnimatedReveal show={guidedMode}>
        <p className="rounded-lg border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs text-indigo-950 leading-relaxed dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100">
          <span className="font-semibold">Working Capital Insight:</span> Notice the inverse curve
          between Turnover and Days of Supply (<span className="font-mono">DOS = 365 ÷ Turns</span>).
          Switch to <span className="font-semibold">Stock-Level Sensitivity</span> to see how
          trimming average on-hand inventory by 20% lifts turns and cuts annual carrying cost
          immediately—without needing extra sales.
        </p>
      </AnimatedReveal>
    </motion.div>
  );
}
