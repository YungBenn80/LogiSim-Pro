import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookmarkPlus,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  calculateContainerLoad,
  calculateFreightMetrics,
  calculateInventoryMetrics,
  calculateLandedCost,
  calculateProcurementMetrics,
  calculateWarehouseMetrics,
  classifyAbcXyz,
  CONTAINER_SPECS,
  simulateBullwhip,
} from '../utils/supplyChainMath';
import { FORMULA_QUIZZES, INCOTERMS_2020, TRADE_DOC_DRILLS } from '../data/labs';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import {
  AnimatedReveal,
  AnimatedTabs,
  SPRING_BOUNCY,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import {
  BullwhipWaveChart,
  ContainerBlueprintVisual,
  IncotermsJourneyMap,
  InventorySawtoothChart,
  TcoBreakdownVisual,
  WarehousePickingVisual,
} from './SupplyChainVisuals';
import {
  DemandForecastRechart,
  InventoryTurnoverRechart,
} from './FormulaLabCharts';
import type { FormulaQuiz } from '../types';

type LabTab = 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement';

const SAMPLE_ABC_SKUS = [
  { sku: 'SKU-A1 (Servo Motor)', annualDemand: 2400, unitCost: 185, cv: 0.14 },
  { sku: 'SKU-A2 (PLC Controller)', annualDemand: 1100, unitCost: 310, cv: 0.34 },
  { sku: 'SKU-B1 (Optical Sensor)', annualDemand: 4800, unitCost: 22, cv: 0.21 },
  { sku: 'SKU-B2 (Gearbox Kit)', annualDemand: 950, unitCost: 68, cv: 0.62 },
  { sku: 'SKU-C1 (Stainless Bolts)', annualDemand: 12000, unitCost: 1.8, cv: 0.12 },
  { sku: 'SKU-C2 (Custom Gasket)', annualDemand: 600, unitCost: 11, cv: 0.78 },
];

export function ModuleFormulaLabs() {
  const {
    progress,
    recordFormulaQuiz,
    recordTradeDrill,
    addSavedCalculation,
    deleteSavedCalculation,
  } = useApp();

  const [activeLab, setActiveLab] = useState<LabTab>('inventory');
  const [guidedMode, setGuidedMode] = useState(true);

  // Inventory inputs
  const [invInput, setInvInput] = useState({
    annualDemand: 12000,
    orderingCost: 150,
    holdingCostPerUnit: 4.5,
    avgDailyDemand: 35,
    leadTimeDays: 10,
    demandStdDevDaily: 8,
    leadTimeStdDevDays: 2,
    serviceLevelZ: 1.65,
    averageInventoryUnits: 1400,
  });

  // Freight & Container inputs
  const [freightInput, setFreightInput] = useState({
    lengthCm: 60,
    widthCm: 50,
    heightCm: 40,
    pieces: 25,
    actualWeightKgPerPiece: 12,
    mode: 'air' as 'air' | 'courier' | 'ocean_lcl',
    freightCostUsd: 2400,
    distanceMiles: 1200,
    unitsShipped: 500,
  });
  const [containerId, setContainerId] = useState<'20ft' | '40ft' | '40hc'>('40hc');
  const [cartonDims, setCartonDims] = useState({ l: 58, w: 38, h: 36, wt: 14 });

  // Global Trade & Incoterms inputs
  const [selectedIncotermCode, setSelectedIncotermCode] = useState('CIF');
  const [landedInput, setLandedInput] = useState({
    fobValueUsd: 50000,
    internationalFreightUsd: 4200,
    insuranceUsd: 550,
    dutyRatePct: 8.5,
    vatRatePct: 19,
    brokerageAndLocalUsd: 1150,
    units: 1000,
  });
  const [drillSelections, setDrillSelections] = useState<Record<string, string>>({});

  // Warehouse inputs
  const [whInput, setWhInput] = useState({
    totalOrders: 500,
    onTimeOrders: 480,
    inFullOrders: 472,
    bothOnTimeAndInFull: 458,
    dockToStockHoursTotal: 192,
    receiptsCount: 12,
    usedPalletSlots: 840,
    totalPalletSlots: 1000,
    linesPickedPerHourDiscrete: 42,
    pickingMethod: 'wave' as 'discrete' | 'batch' | 'zone' | 'wave',
  });

  // Procurement & Bullwhip inputs
  const [procInput, setProcInput] = useState({
    annualVolume: 15000,
    unitPriceA: 10.2,
    freightPerUnitA: 1.8,
    defectRatePctA: 6.0,
    reworkCostPerDefectA: 25,
    unitPriceB: 11.9,
    freightPerUnitB: 0.45,
    defectRatePctB: 0.6,
    reworkCostPerDefectB: 25,
    makeFixedCost: 48000,
    makeVariableCost: 7.5,
    buyUnitCost: 11.5,
  });
  const [bullwhipCfg, setBullwhipCfg] = useState({
    shockPct: 15,
    leadTimeWeeks: 4,
    batching: true,
    infoSharing: false,
  });

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [savedToast, setSavedToast] = useState('');

  // Derived calculations
  const invRes = useMemo(() => calculateInventoryMetrics(invInput), [invInput]);
  const abcRows = useMemo(() => classifyAbcXyz(SAMPLE_ABC_SKUS), []);
  const freightRes = useMemo(() => calculateFreightMetrics(freightInput), [freightInput]);
  const containerRes = useMemo(
    () => calculateContainerLoad(containerId, cartonDims.l, cartonDims.w, cartonDims.h, cartonDims.wt),
    [containerId, cartonDims]
  );
  const activeIncoterm =
    INCOTERMS_2020.find((i) => i.code === selectedIncotermCode) ?? INCOTERMS_2020[5];
  const landedRes = useMemo(() => calculateLandedCost(landedInput), [landedInput]);
  const whRes = useMemo(() => calculateWarehouseMetrics(whInput), [whInput]);
  const procRes = useMemo(() => calculateProcurementMetrics(procInput), [procInput]);
  const bullwhipPoints = useMemo(
    () =>
      simulateBullwhip(
        bullwhipCfg.shockPct,
        bullwhipCfg.leadTimeWeeks,
        bullwhipCfg.batching,
        bullwhipCfg.infoSharing
      ),
    [bullwhipCfg]
  );

  const labQuizzes = FORMULA_QUIZZES.filter((q) => q.labId === activeLab);

  const handleSaveSnapshot = (lab: string, title: string, summary: string) => {
    addSavedCalculation({ lab, title, summary });
    setSavedToast('Calculation saved (+10 XP)');
    setTimeout(() => setSavedToast(''), 2500);
  };

  const handleQuizSubmit = (quiz: FormulaQuiz) => {
    const selected = quizAnswers[quiz.id];
    if (selected === undefined) return;
    setQuizSubmitted((prev) => ({ ...prev, [quiz.id]: true }));
    recordFormulaQuiz(quiz.id, selected === quiz.correctIndex);
  };

  return (
    <div className="space-y-6">
      {/* Header & Guided Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module A · Quantitative Mastery
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Interactive Concept & Formula Mastery Labs
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Adjust real operational parameters, inspect every worked formula step, and test your fluency with instant mentor breakdowns.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AnimatedReveal show={Boolean(savedToast)}>
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
              {savedToast}
            </span>
          </AnimatedReveal>
          <button
            type="button"
            onClick={() => setGuidedMode((g) => !g)}
            aria-pressed={guidedMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              guidedMode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-teal-500/50 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300 dark:hover:bg-[#1E3337]'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Guided Mode / Hints: {guidedMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* 5-Lab Gliding Segmented Switcher */}
      <AnimatedTabs
        layoutId="formula-labs-tabs"
        activeId={activeLab}
        onChange={setActiveLab}
        className="w-full"
        tabs={[
          { id: 'inventory', label: '1. Inventory Control' },
          { id: 'freight', label: '2. Transportation & Containers' },
          { id: 'trade', label: '3. Global Trade & Incoterms® 2020' },
          { id: 'warehouse', label: '4. Warehousing & OTIF' },
          { id: 'procurement', label: '5. Procurement, TCO & Bullwhip' },
        ]}
      />

      <TabPanelTransition panelKey={activeLab}>
      {/* LAB 1: INVENTORY CONTROL */}
      {activeLab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Inputs */}
            <div className="surface-card lg:col-span-5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  <GlossaryTerm term="EOQ" />, <GlossaryTerm term="ROP" /> &{' '}
                  <GlossaryTerm term="Safety Stock" /> Parameters
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSnapshot(
                      'Inventory',
                      `EOQ ${invRes.eoq} · ROP ${invRes.reorderPoint}`,
                      `SS=${invRes.safetyStock} units, Turns=${invRes.inventoryTurnover}x, DOS=${invRes.daysOfSupply}d`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  label="Annual Demand (D, units)"
                  value={invInput.annualDemand}
                  min={100}
                  step={500}
                  onChange={(v) => setInvInput((p) => ({ ...p, annualDemand: v }))}
                />
                <NumberField
                  label="Ordering Cost (S, $/PO)"
                  value={invInput.orderingCost}
                  min={10}
                  step={10}
                  onChange={(v) => setInvInput((p) => ({ ...p, orderingCost: v }))}
                />
                <NumberField
                  label="Holding Cost (H, $/unit/yr)"
                  value={invInput.holdingCostPerUnit}
                  min={0.5}
                  step={0.5}
                  onChange={(v) => setInvInput((p) => ({ ...p, holdingCostPerUnit: v }))}
                />
                <NumberField
                  label="Avg Daily Demand (d)"
                  value={invInput.avgDailyDemand}
                  min={1}
                  step={1}
                  onChange={(v) => setInvInput((p) => ({ ...p, avgDailyDemand: v }))}
                />
                <NumberField
                  label="Supplier Lead Time (L, days)"
                  value={invInput.leadTimeDays}
                  min={1}
                  step={1}
                  onChange={(v) => setInvInput((p) => ({ ...p, leadTimeDays: v }))}
                />
                <NumberField
                  label="Daily Demand Std Dev (σ_d)"
                  value={invInput.demandStdDevDaily}
                  min={0}
                  step={1}
                  onChange={(v) => setInvInput((p) => ({ ...p, demandStdDevDaily: v }))}
                />
                <NumberField
                  label="Lead-Time Std Dev (σ_L, days)"
                  value={invInput.leadTimeStdDevDays}
                  min={0}
                  step={0.5}
                  onChange={(v) => setInvInput((p) => ({ ...p, leadTimeStdDevDays: v }))}
                />
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Target Service Level (Z-Score)
                  </label>
                  <select
                    value={invInput.serviceLevelZ}
                    onChange={(e) =>
                      setInvInput((p) => ({ ...p, serviceLevelZ: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                  >
                    <option value={1.28}>90% CSL (Z = 1.28)</option>
                    <option value={1.65}>95% CSL (Z = 1.65)</option>
                    <option value={1.96}>97.5% CSL (Z = 1.96)</option>
                    <option value={2.33}>99% CSL (Z = 2.33)</option>
                  </select>
                </div>
                <NumberField
                  label="Avg On-Hand Inventory (units)"
                  value={invInput.averageInventoryUnits}
                  min={50}
                  step={100}
                  onChange={(v) => setInvInput((p) => ({ ...p, averageInventoryUnits: v }))}
                />
              </div>
            </div>

            {/* Live Results & Worked Math */}
            <div className="lg:col-span-7 space-y-4">
              <StaggerGroup className="grid gap-3 sm:grid-cols-3" stagger={0.035}>
                <StaggerItem><MetricBox label="Optimal EOQ" value={`${invRes.eoq.toLocaleString()} u`} sub={`${invRes.ordersPerYear} POs/yr`} /></StaggerItem>
                <StaggerItem><MetricBox label="Safety Stock" value={`${invRes.safetyStock.toLocaleString()} u`} sub={`Z = ${invInput.serviceLevelZ}`} /></StaggerItem>
                <StaggerItem><MetricBox label="Reorder Point (ROP)" value={`${invRes.reorderPoint.toLocaleString()} u`} sub="Trigger PR/PO here" highlight /></StaggerItem>
                <StaggerItem><MetricBox label="Inventory Turnover" value={`${invRes.inventoryTurnover}x`} sub="Turns per year" /></StaggerItem>
                <StaggerItem><MetricBox label="Days of Supply" value={`${invRes.daysOfSupply} d`} sub="365 ÷ Turns" /></StaggerItem>
                <StaggerItem><MetricBox label="Annual Order+Hold" value={`$${invRes.totalRelevantCost.toLocaleString()}`} sub="Minimized at EOQ" /></StaggerItem>
              </StaggerGroup>

              <div className="surface-card rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Step-by-Step Worked Math Breakdown
                </h4>
                <ol className="mt-3 space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {invRes.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100 dark:bg-[#152528] dark:border-[#243B3F]"
                    >
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Live Interactive Inventory Sawtooth & ROP Visualizer */}
          <InventorySawtoothChart
            eoq={invRes.eoq}
            safetyStock={invRes.safetyStock}
            reorderPoint={invRes.reorderPoint}
            avgDailyDemand={invInput.avgDailyDemand}
            leadTimeDays={invInput.leadTimeDays}
          />

          {/* Dynamic Recharts Visualizations: Demand Forecasting Trends & Inventory Turnover */}
          <DemandForecastRechart
            annualDemand={invInput.annualDemand}
            demandStdDevDaily={invInput.demandStdDevDaily}
            serviceLevelZ={invInput.serviceLevelZ}
            guidedMode={guidedMode}
            onSaveSnapshot={handleSaveSnapshot}
          />

          <InventoryTurnoverRechart
            annualDemand={invInput.annualDemand}
            averageInventoryUnits={invInput.averageInventoryUnits}
            holdingCostPerUnit={invInput.holdingCostPerUnit}
            guidedMode={guidedMode}
            onSaveSnapshot={handleSaveSnapshot}
          />

          {/* ABC-XYZ Matrix Reference Table */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Live <GlossaryTerm term="ABC-XYZ" /> Classification Matrix
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  A = Top 80% annual spend · B = Next 15% · C = Bottom 5% | X = Stable (CV ≤ 0.25) · Y = Moderate · Z = Volatile
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-slate-200 bg-slate-50 text-slate-600 dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">SKU</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Annual Demand</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Unit Cost</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Annual Value</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Cum. Share</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Demand CV</th>
                    <th className="py-2.5 px-3 font-semibold">Class</th>
                    <th className="py-2.5 px-3 font-semibold">Recommended Policy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#213538] tabular-nums">
                  {abcRows.map((row) => (
                    <tr
                      key={row.sku}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#17282B]"
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">
                        {row.sku}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {row.annualDemand.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        ${row.unitCost.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 dark:text-slate-100">
                        ${row.annualUsageValue.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {row.cumulativeSharePct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {row.cv.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-700 dark:text-teal-300">
                        {row.combinedClass}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {row.combinedClass === 'AX'
                          ? 'Automated JIT / tight ROP + monthly cycle count'
                          : row.abcClass === 'A'
                          ? 'High-attention planner review + calibrated safety stock'
                          : row.xyzClass === 'Z'
                          ? 'Switch to Make-to-Order / minimize on-hand stock'
                          : 'Standard automated min-max replenishment'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: TRANSPORTATION & CONTAINERS */}
      {activeLab === 'freight' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  <GlossaryTerm term="Dim Weight" /> & <GlossaryTerm term="NMFC Class" /> Calculator
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSnapshot(
                      'Freight',
                      `${freightRes.chargeableWeightKg} kg (${freightRes.estimatedNmfcClass})`,
                      `Mode=${freightInput.mode.toUpperCase()}, $${freightRes.costPerUnit}/unit, $${freightRes.costPerTonMile}/ton-mile`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Freight Mode (Dim Divisor)
                </label>
                <select
                  value={freightInput.mode}
                  onChange={(e) =>
                    setFreightInput((p) => ({
                      ...p,
                      mode: e.target.value as 'air' | 'courier' | 'ocean_lcl',
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                >
                  <option value="air">Air Freight (IATA Divisor 6,000 cm³/kg)</option>
                  <option value="courier">Express Courier (Divisor 5,000 cm³/kg)</option>
                  <option value="ocean_lcl">Ocean LCL W/M (1,000 kg per 1 CBM)</option>
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField label="Carton Length (cm)" value={freightInput.lengthCm} min={5} onChange={(v) => setFreightInput((p) => ({ ...p, lengthCm: v }))} />
                <NumberField label="Carton Width (cm)" value={freightInput.widthCm} min={5} onChange={(v) => setFreightInput((p) => ({ ...p, widthCm: v }))} />
                <NumberField label="Carton Height (cm)" value={freightInput.heightCm} min={5} onChange={(v) => setFreightInput((p) => ({ ...p, heightCm: v }))} />
                <NumberField label="Number of Cartons" value={freightInput.pieces} min={1} onChange={(v) => setFreightInput((p) => ({ ...p, pieces: v }))} />
                <NumberField label="Actual Weight / Carton (kg)" value={freightInput.actualWeightKgPerPiece} min={0.5} step={0.5} onChange={(v) => setFreightInput((p) => ({ ...p, actualWeightKgPerPiece: v }))} />
                <NumberField label="Total Freight Bill ($)" value={freightInput.freightCostUsd} min={50} step={100} onChange={(v) => setFreightInput((p) => ({ ...p, freightCostUsd: v }))} />
                <NumberField label="Transit Distance (miles)" value={freightInput.distanceMiles} min={10} step={50} onChange={(v) => setFreightInput((p) => ({ ...p, distanceMiles: v }))} />
                <NumberField label="Total Units Shipped" value={freightInput.unitsShipped} min={1} step={50} onChange={(v) => setFreightInput((p) => ({ ...p, unitsShipped: v }))} />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <StaggerGroup className="grid gap-3 sm:grid-cols-3" stagger={0.035}>
                <StaggerItem><MetricBox label="Actual Weight" value={`${freightRes.totalActualWeightKg} kg`} sub={`${freightRes.totalCbm} CBM`} /></StaggerItem>
                <StaggerItem><MetricBox label="Volumetric Weight" value={`${freightRes.volumetricWeightKg} kg`} sub={`Mode: ${freightInput.mode.toUpperCase()}`} /></StaggerItem>
                <StaggerItem><MetricBox label="Chargeable Weight" value={`${freightRes.chargeableWeightKg} kg`} sub={freightRes.chargeableBasis} highlight /></StaggerItem>
                <StaggerItem><MetricBox label="Cargo Density" value={`${freightRes.densityLbsPerCuFt} PCF`} sub="lbs per cu ft" /></StaggerItem>
                <StaggerItem><MetricBox label="Est. NMFC Class" value={freightRes.estimatedNmfcClass} sub="Density-based LTL" /></StaggerItem>
                <StaggerItem><MetricBox label="Cost / Unit · Ton-Mile" value={`$${freightRes.costPerUnit}`} sub={`$${freightRes.costPerTonMile} / ton-mi`} /></StaggerItem>
              </StaggerGroup>

              <div className="surface-card rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Worked Freight Billing Math
                </h4>
                <ol className="mt-3 space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {freightRes.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100 dark:bg-[#152528] dark:border-[#243B3F]"
                    >
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Container Load Visualizer (20ft, 40ft, 40ft HC) */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#213538]">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Ocean Container Load Visualizer (20ft · 40ft · 40ft HC)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Detect whether your cartons will <strong>Cube-Out</strong> (run out of space) or <strong>Weigh-Out</strong> (hit max payload) before booking an FCL.
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-[#0E1A1C] dark:border dark:border-[#243B3F]">
                {(['20ft', '40ft', '40hc'] as const).map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setContainerId(cid)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      containerId === cid
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#192D30] dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {CONTAINER_SPECS[cid].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                <NumberField label="Carton L (cm)" value={cartonDims.l} min={10} onChange={(v) => setCartonDims((p) => ({ ...p, l: v }))} />
                <NumberField label="Carton W (cm)" value={cartonDims.w} min={10} onChange={(v) => setCartonDims((p) => ({ ...p, w: v }))} />
                <NumberField label="Carton H (cm)" value={cartonDims.h} min={10} onChange={(v) => setCartonDims((p) => ({ ...p, h: v }))} />
                <NumberField label="Carton Wt (kg)" value={cartonDims.wt} min={1} onChange={(v) => setCartonDims((p) => ({ ...p, wt: v }))} />
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <MetricBox label="Loadable Cartons" value={containerRes.loadableCartons.toLocaleString()} sub={`Limiting: ${containerRes.limitingFactor}`} highlight />
                  <MetricBox label="Loaded Volume" value={`${containerRes.totalLoadCbm} CBM`} sub={`${containerRes.volumeUtilizationPct}% of ${CONTAINER_SPECS[containerId].maxCbm} CBM`} />
                  <MetricBox label="Loaded Payload" value={`${containerRes.totalLoadWeightKg.toLocaleString()} kg`} sub={`${containerRes.weightUtilizationPct}% of ${CONTAINER_SPECS[containerId].maxPayloadKg.toLocaleString()} kg`} />
                </div>

                {/* Live Container Blueprint + Actual vs Volumetric Weight Scale */}
                <ContainerBlueprintVisual
                  containerId={containerId}
                  volumePct={containerRes.volumeUtilizationPct}
                  weightPct={containerRes.weightUtilizationPct}
                  limitingFactor={containerRes.limitingFactor}
                  loadableCartons={containerRes.loadableCartons}
                  actualWeightKg={freightRes.totalActualWeightKg}
                  volumetricWeightKg={freightRes.volumetricWeightKg}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: GLOBAL TRADE & INCOTERMS 2020 */}
      {activeLab === 'trade' && (
        <div className="space-y-6">
          {/* Interactive 11 Incoterms Risk vs Cost Bar */}
          <div className="surface-card rounded-2xl p-5 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Incoterms® 2020 Interactive Risk & Cost Transfer Bar (All 11 Rules)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any rule below. Watch how C-terms (CFR, CIF, CPT, CIP) split Cost Transfer vs. Risk Transfer!
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {INCOTERMS_2020.map((term) => (
                <motion.button
                  key={term.code}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_BOUNCY}
                  onClick={() => setSelectedIncotermCode(term.code)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-colors whitespace-nowrap ${
                    selectedIncotermCode === term.code
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-teal-400 dark:bg-teal-600 dark:text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-white dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-300 dark:hover:border-teal-500/50 dark:hover:bg-[#1B2F33]'
                  }`}
                >
                  {term.code}
                </motion.button>
              ))}
            </div>

            {/* Visual Transfer Bars */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4 dark:border-[#243B3F] dark:bg-[#0E1A1C]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-mono text-lg font-bold text-indigo-700 dark:text-teal-300">
                    {activeIncoterm.code}
                  </span>{' '}
                  <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                    — {activeIncoterm.name}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Mode: {activeIncoterm.mode} · Export: {activeIncoterm.exportClearance} · Import:{' '}
                  {activeIncoterm.importClearance}
                </span>
              </div>

              <IncotermsJourneyMap incoterm={activeIncoterm} />

              <div className="grid gap-3 pt-2 md:grid-cols-2 text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="font-semibold text-slate-900 dark:text-white">Seller Obligations</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeIncoterm.sellerDuties}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="font-semibold text-slate-900 dark:text-white">Buyer Obligations</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeIncoterm.buyerDuties}
                  </p>
                </div>
                <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-teal-800/60 dark:bg-teal-950/40">
                  <p className="font-semibold text-indigo-900 dark:text-teal-200">
                    Beginner Takeaway & Insurance
                  </p>
                  <p className="mt-1 text-indigo-950 dark:text-teal-100/90 leading-relaxed">
                    {activeIncoterm.beginnerTip} {activeIncoterm.insuranceObligation}
                  </p>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 dark:border-amber-800/60 dark:bg-amber-950/35">
                  <p className="font-semibold text-amber-900 dark:text-amber-300">
                    Common Day-1 Trap
                  </p>
                  <p className="mt-1 text-amber-950 dark:text-amber-100/90 leading-relaxed">
                    {activeIncoterm.commonTrap}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Landed Cost Calculator */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-5 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  <GlossaryTerm term="Landed Cost" /> (Duty + VAT) Calculator
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSnapshot(
                      'Global Trade',
                      `Landed $${landedRes.landedCostPerUnitUsd}/u (+${landedRes.markupOverFobPct}%)`,
                      `Total $${landedRes.totalLandedCostUsd.toLocaleString()}, Duty $${landedRes.customsDutyUsd}, VAT $${landedRes.vatTaxUsd}`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField label="FOB Goods Value ($)" value={landedInput.fobValueUsd} min={100} step={1000} onChange={(v) => setLandedInput((p) => ({ ...p, fobValueUsd: v }))} />
                <NumberField label="Intl Freight ($)" value={landedInput.internationalFreightUsd} min={0} step={200} onChange={(v) => setLandedInput((p) => ({ ...p, internationalFreightUsd: v }))} />
                <NumberField label="Marine Insurance ($)" value={landedInput.insuranceUsd} min={0} step={50} onChange={(v) => setLandedInput((p) => ({ ...p, insuranceUsd: v }))} />
                <NumberField label="Customs Duty Rate (%)" value={landedInput.dutyRatePct} min={0} step={0.5} onChange={(v) => setLandedInput((p) => ({ ...p, dutyRatePct: v }))} />
                <NumberField label="Import VAT / GST (%)" value={landedInput.vatRatePct} min={0} step={1} onChange={(v) => setLandedInput((p) => ({ ...p, vatRatePct: v }))} />
                <NumberField label="Brokerage & Drayage ($)" value={landedInput.brokerageAndLocalUsd} min={0} step={100} onChange={(v) => setLandedInput((p) => ({ ...p, brokerageAndLocalUsd: v }))} />
                <NumberField label="Units Imported" value={landedInput.units} min={1} step={100} onChange={(v) => setLandedInput((p) => ({ ...p, units: v }))} />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricBox label="Customs CIF Value" value={`$${landedRes.cifValueUsd.toLocaleString()}`} sub="FOB + Freight + Ins." />
                <MetricBox label="Customs Duty" value={`$${landedRes.customsDutyUsd.toLocaleString()}`} sub={`${landedInput.dutyRatePct}% of CIF`} />
                <MetricBox label="Import VAT/GST" value={`$${landedRes.vatTaxUsd.toLocaleString()}`} sub={`${landedInput.vatRatePct}% of (CIF+Duty)`} />
                <MetricBox label="Total Landed Cost" value={`$${landedRes.totalLandedCostUsd.toLocaleString()}`} sub="Door-to-door total" highlight />
                <MetricBox label="Landed Cost / Unit" value={`$${landedRes.landedCostPerUnitUsd.toFixed(2)}`} sub={`+${landedRes.markupOverFobPct}% over FOB`} />
              </div>

              <div className="surface-card rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Worked Landed Cost Steps
                </h4>
                <ol className="mt-3 space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {landedRes.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100 dark:bg-[#152528] dark:border-[#243B3F]"
                    >
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Commercial Invoice / Bill of Lading Error-Spotting Drills */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Bill of Lading & Commercial Invoice Error-Spotting Drills
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click the ONE defective field on each shipping document that would trigger a Customs Hold.
              </p>
            </div>

            <StaggerGroup className="grid gap-4 lg:grid-cols-3" stagger={0.05}>
              {TRADE_DOC_DRILLS.map((drill) => {
                const picked = drillSelections[drill.id];
                const isCorrect = picked === drill.errorFieldKey;
                const alreadyPassed = progress.completedTradeDrills[drill.id];
                return (
                  <StaggerItem
                    key={drill.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 dark:border-[#243B3F] dark:bg-[#152528]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-indigo-700 dark:text-teal-300">
                          {drill.docType}
                        </span>
                        {alreadyPassed && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Passed
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {drill.title}
                      </h4>
                      <p className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-600 dark:border-[#243B3F] dark:bg-[#0E1A1C] dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Reference:{' '}
                        </span>
                        {drill.referenceNote}
                      </p>

                      <AnimatedReveal show={guidedMode && !picked}>
                        <p className="text-[11px] text-indigo-700 dark:text-teal-300">
                          <span className="font-semibold">Hint: </span>
                          {drill.hint}
                        </p>
                      </AnimatedReveal>

                      <div className="space-y-1.5 pt-1">
                        {drill.fields.map((field) => {
                          const selectedThis = picked === field.fieldKey;
                          const correctThis = field.fieldKey === drill.errorFieldKey;
                          let style =
                            'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-[#2A4448] dark:bg-[#122023] dark:text-slate-200 dark:hover:border-teal-400';
                          if (selectedThis && correctThis) {
                            style =
                              'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                          } else if (selectedThis && !correctThis) {
                            style =
                              'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
                          }
                          return (
                            <button
                              key={field.fieldKey}
                              type="button"
                              onClick={() => {
                                setDrillSelections((prev) => ({
                                  ...prev,
                                  [drill.id]: field.fieldKey,
                                }));
                                recordTradeDrill(drill.id, field.fieldKey === drill.errorFieldKey);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${style}`}
                            >
                              <span className="text-slate-500 dark:text-slate-400">{field.label}</span>
                              <span className="font-mono font-semibold text-right">
                                {field.value}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <AnimatedReveal show={Boolean(picked)}>
                      <div
                        className={`rounded-lg border p-3 text-xs leading-relaxed ${
                          isCorrect
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100'
                            : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-100'
                        }`}
                      >
                        <p className="font-semibold">
                          {isCorrect ? 'Correct Catch! (+35 XP)' : 'Not that field — inspect the mismatch again.'}
                        </p>
                        {isCorrect && <p className="mt-1">{drill.explanation}</p>}
                      </div>
                    </AnimatedReveal>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </div>
      )}

      {/* LAB 4: WAREHOUSING & OTIF */}
      {activeLab === 'warehouse' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  <GlossaryTerm term="OTIF" />, <GlossaryTerm term="Dock-to-Stock" /> & Picking Lab
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSnapshot(
                      'Warehousing',
                      `OTIF ${whRes.otifPct}% · D2S ${whRes.avgDockToStockHours}h`,
                      `Space ${whRes.spaceUtilizationPct}% (${whRes.spaceStatus}), ${whRes.projectedLinesPerHour} lines/hr`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField label="Total Orders Shipped" value={whInput.totalOrders} min={10} onChange={(v) => setWhInput((p) => ({ ...p, totalOrders: v }))} />
                <NumberField label="Orders On-Time" value={whInput.onTimeOrders} min={0} onChange={(v) => setWhInput((p) => ({ ...p, onTimeOrders: v }))} />
                <NumberField label="Orders In-Full" value={whInput.inFullOrders} min={0} onChange={(v) => setWhInput((p) => ({ ...p, inFullOrders: v }))} />
                <NumberField label="BOTH On-Time & In-Full" value={whInput.bothOnTimeAndInFull} min={0} onChange={(v) => setWhInput((p) => ({ ...p, bothOnTimeAndInFull: v }))} />
                <NumberField label="Total Dock-to-Stock Hrs" value={whInput.dockToStockHoursTotal} min={1} onChange={(v) => setWhInput((p) => ({ ...p, dockToStockHoursTotal: v }))} />
                <NumberField label="Inbound Receipts Count" value={whInput.receiptsCount} min={1} onChange={(v) => setWhInput((p) => ({ ...p, receiptsCount: v }))} />
                <NumberField label="Occupied Pallet Slots" value={whInput.usedPalletSlots} min={0} onChange={(v) => setWhInput((p) => ({ ...p, usedPalletSlots: v }))} />
                <NumberField label="Total Pallet Slots" value={whInput.totalPalletSlots} min={10} onChange={(v) => setWhInput((p) => ({ ...p, totalPalletSlots: v }))} />
                <NumberField label="Discrete Pick Rate (lines/hr)" value={whInput.linesPickedPerHourDiscrete} min={10} onChange={(v) => setWhInput((p) => ({ ...p, linesPickedPerHourDiscrete: v }))} />
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Picking Strategy
                  </label>
                  <select
                    value={whInput.pickingMethod}
                    onChange={(e) =>
                      setWhInput((p) => ({
                        ...p,
                        pickingMethod: e.target.value as 'discrete' | 'batch' | 'zone' | 'wave',
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                  >
                    <option value="discrete">Discrete (1x baseline)</option>
                    <option value="batch">Batch Picking (~1.38x)</option>
                    <option value="zone">Zone Picking (~1.45x)</option>
                    <option value="wave">Wave Picking (~1.52x)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricBox label="True OTIF %" value={`${whRes.otifPct}%`} sub={`On-Time ${whRes.onTimePct}% · In-Full ${whRes.inFullPct}%`} highlight />
                <MetricBox label="Avg Dock-to-Stock" value={`${whRes.avgDockToStockHours} hrs`} sub="Target < 12 hrs" />
                <MetricBox label="Space Utilization" value={`${whRes.spaceUtilizationPct}%`} sub={whRes.spaceStatus} />
                <MetricBox label="Projected Pick Speed" value={`${whRes.projectedLinesPerHour} lph`} sub={`+${whRes.pickingGainPct}% vs Discrete`} />
              </div>

              <div className="surface-card rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Warehouse KPI & OTIF Root-Cause Breakdown
                </h4>
                <ol className="mt-3 space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {whRes.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100 dark:bg-[#152528] dark:border-[#243B3F]"
                    >
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Interactive Top-Down Warehouse Picking Path Map + OTIF Gauges */}
          <WarehousePickingVisual
            pickingMethod={whInput.pickingMethod}
            otifPct={whRes.otifPct}
            onTimePct={whRes.onTimePct}
            inFullPct={whRes.inFullPct}
            spaceUtilizationPct={whRes.spaceUtilizationPct}
          />
        </div>
      )}

      {/* LAB 5: PROCUREMENT, TCO, MAKE-VS-BUY & BULLWHIP */}
      {activeLab === 'procurement' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card lg:col-span-5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  <GlossaryTerm term="TCO" /> Supplier Scorecard & Make-vs-Buy
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    handleSaveSnapshot(
                      'Procurement',
                      `Winner: ${procRes.winner} (Saves $${procRes.annualSavings.toLocaleString()})`,
                      `Make-vs-Buy Break-even: ${procRes.makeVsBuyBreakEvenUnits.toLocaleString()} units`
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 dark:text-teal-300 dark:hover:text-teal-200 whitespace-nowrap"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField label="Annual Volume (units)" value={procInput.annualVolume} min={100} step={1000} onChange={(v) => setProcInput((p) => ({ ...p, annualVolume: v }))} />
                <NumberField label="Rework Cost / Defect ($)" value={procInput.reworkCostPerDefectA} min={1} onChange={(v) => setProcInput((p) => ({ ...p, reworkCostPerDefectA: v, reworkCostPerDefectB: v }))} />
                <NumberField label="Supplier A Price ($)" value={procInput.unitPriceA} min={0.5} step={0.5} onChange={(v) => setProcInput((p) => ({ ...p, unitPriceA: v }))} />
                <NumberField label="Supplier B Price ($)" value={procInput.unitPriceB} min={0.5} step={0.5} onChange={(v) => setProcInput((p) => ({ ...p, unitPriceB: v }))} />
                <NumberField label="Supplier A Freight ($/u)" value={procInput.freightPerUnitA} min={0} step={0.1} onChange={(v) => setProcInput((p) => ({ ...p, freightPerUnitA: v }))} />
                <NumberField label="Supplier B Freight ($/u)" value={procInput.freightPerUnitB} min={0} step={0.1} onChange={(v) => setProcInput((p) => ({ ...p, freightPerUnitB: v }))} />
                <NumberField label="Supplier A Defects (%)" value={procInput.defectRatePctA} min={0} step={0.5} onChange={(v) => setProcInput((p) => ({ ...p, defectRatePctA: v }))} />
                <NumberField label="Supplier B Defects (%)" value={procInput.defectRatePctB} min={0} step={0.2} onChange={(v) => setProcInput((p) => ({ ...p, defectRatePctB: v }))} />
                <NumberField label="Make Fixed Tooling ($)" value={procInput.makeFixedCost} min={1000} step={2000} onChange={(v) => setProcInput((p) => ({ ...p, makeFixedCost: v }))} />
                <NumberField label="Make Variable ($/u)" value={procInput.makeVariableCost} min={0.5} step={0.5} onChange={(v) => setProcInput((p) => ({ ...p, makeVariableCost: v }))} />
                <NumberField label="Buy Outsourced ($/u)" value={procInput.buyUnitCost} min={0.5} step={0.5} onChange={(v) => setProcInput((p) => ({ ...p, buyUnitCost: v }))} />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <MetricBox label="Supplier A TCO/Unit" value={`$${procRes.tcoPerUnitA.toFixed(2)}`} sub={`$${procRes.tcoTotalA.toLocaleString()}/yr`} />
                <MetricBox label="Supplier B TCO/Unit" value={`$${procRes.tcoPerUnitB.toFixed(2)}`} sub={`$${procRes.tcoTotalB.toLocaleString()}/yr`} />
                <MetricBox label="TCO Winner" value={procRes.winner} sub={`Saves $${procRes.annualSavings.toLocaleString()}/yr`} highlight />
                <MetricBox label="Make-vs-Buy Break-Even" value={Number.isFinite(procRes.makeVsBuyBreakEvenUnits) ? `${procRes.makeVsBuyBreakEvenUnits.toLocaleString()} u` : 'N/A'} sub={procRes.makeVsBuyRecommendation} />
              </div>

              <TcoBreakdownVisual
                unitPriceA={procInput.unitPriceA}
                freightA={procInput.freightPerUnitA}
                defectCostPerUnitA={(procInput.defectRatePctA / 100) * procInput.reworkCostPerDefectA}
                unitPriceB={procInput.unitPriceB}
                freightB={procInput.freightPerUnitB}
                defectCostPerUnitB={(procInput.defectRatePctB / 100) * procInput.reworkCostPerDefectB}
              />

              <div className="surface-card rounded-2xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  TCO & Make-vs-Buy Math
                </h4>
                <ol className="mt-3 space-y-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {procRes.steps.map((s) => (
                    <li
                      key={s}
                      className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100 dark:bg-[#152528] dark:border-[#243B3F]"
                    >
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Interactive Bullwhip Effect Simulator */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#213538]">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Interactive <GlossaryTerm term="Bullwhip Effect" /> Simulator
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle POS Information Sharing and Order Batching to watch upstream factory demand spikes collapse.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={bullwhipCfg.batching}
                    onChange={(e) => setBullwhipCfg((p) => ({ ...p, batching: e.target.checked }))}
                    className="accent-indigo-600 dark:accent-teal-400"
                  />
                  Order Batching
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={bullwhipCfg.infoSharing}
                    onChange={(e) => setBullwhipCfg((p) => ({ ...p, infoSharing: e.target.checked }))}
                    className="accent-emerald-600 dark:accent-emerald-400"
                  />
                  Share POS Data Upstream
                </label>
              </div>
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                    <label htmlFor="bullwhip-shock">Retail Promo Shock (%)</label>
                    <span className="font-mono font-semibold tabular-nums">+{bullwhipCfg.shockPct}%</span>
                  </div>
                  <input
                    id="bullwhip-shock"
                    type="range"
                    min={5}
                    max={40}
                    step={5}
                    value={bullwhipCfg.shockPct}
                    onChange={(e) => setBullwhipCfg((p) => ({ ...p, shockPct: Number(e.target.value) }))}
                    className="mt-1 w-full accent-indigo-600 dark:accent-teal-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                    <label htmlFor="bullwhip-lt">Tier Lead Time (weeks)</label>
                    <span className="font-mono font-semibold tabular-nums">{bullwhipCfg.leadTimeWeeks} wks</span>
                  </div>
                  <input
                    id="bullwhip-lt"
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={bullwhipCfg.leadTimeWeeks}
                    onChange={(e) =>
                      setBullwhipCfg((p) => ({ ...p, leadTimeWeeks: Number(e.target.value) }))
                    }
                    className="mt-1 w-full accent-indigo-600 dark:accent-teal-400"
                  />
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <BullwhipWaveChart points={bullwhipPoints} />
                <div className="space-y-3">
                  {bullwhipPoints.map((pt) => {
                    const maxOrder = Math.max(...bullwhipPoints.map((b) => b.orderQty), 160);
                    const pctWidth = Math.min(100, Math.round((pt.orderQty / maxOrder) * 100));
                    return (
                      <div key={pt.tier} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {pt.tier}
                          </span>
                          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {pt.orderQty} units ({pt.varianceMultiplier.toFixed(2)}× amplification)
                          </span>
                        </div>
                        <div className="h-3.5 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-[#1B2F33]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pctWidth}%` }}
                            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                            className={`h-full rounded-md ${
                              pt.varianceMultiplier >= 2.2
                                ? 'bg-rose-500'
                                : pt.varianceMultiplier >= 1.5
                                ? 'bg-amber-500'
                                : 'bg-indigo-600 dark:bg-teal-500'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </TabPanelTransition>

      {/* PRACTICE QUIZZES FOR ACTIVE LAB */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#213538]">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Instant Concept Mastery Quiz (+30 XP Each)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lock in what you just calculated with interview-style applied math questions.
            </p>
          </div>
        </div>

        <StaggerGroup className="grid gap-4 lg:grid-cols-3" stagger={0.05}>
          {labQuizzes.map((quiz) => {
            const chosen = quizAnswers[quiz.id];
            const isSub = quizSubmitted[quiz.id];
            const passed = progress.completedFormulaQuizzes[quiz.id];
            const isRight = chosen === quiz.correctIndex;
            return (
              <StaggerItem
                key={quiz.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 dark:border-[#243B3F] dark:bg-[#152528]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                      {quiz.formulaUsed}
                    </span>
                    {passed && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mastered
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold leading-relaxed text-slate-900 dark:text-white">
                    {quiz.question}
                  </p>
                  <AnimatedReveal show={guidedMode && !isSub}>
                    <p className="flex items-start gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/60 p-2 text-[11px] text-indigo-900 dark:border-teal-800/60 dark:bg-teal-950/45 dark:text-teal-200">
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-teal-400" />
                      <span>{quiz.hint}</span>
                    </p>
                  </AnimatedReveal>

                  <div className="space-y-1.5">
                    {quiz.options.map((opt, idx) => (
                      <label
                        key={opt}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 text-xs transition-colors ${
                          chosen === idx
                            ? 'border-indigo-500 bg-indigo-50/70 text-slate-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A4448] dark:bg-[#122023] dark:text-slate-200 dark:hover:bg-[#192D30]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`quiz-${quiz.id}`}
                          checked={chosen === idx}
                          onChange={() => {
                            setQuizAnswers((prev) => ({ ...prev, [quiz.id]: idx }));
                            setQuizSubmitted((prev) => ({ ...prev, [quiz.id]: false }));
                          }}
                          className="mt-0.5 accent-indigo-600 dark:accent-teal-400"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    disabled={chosen === undefined}
                    onClick={() => handleQuizSubmit(quiz)}
                    className="w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-teal-600 dark:hover:bg-teal-500"
                  >
                    Check Answer
                  </button>

                  <AnimatedReveal show={Boolean(isSub)}>
                    <div
                      className={`rounded-lg border p-3 text-xs leading-relaxed ${
                        isRight
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100'
                          : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-100'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold">
                        {isRight ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            Correct! Step-by-Step Mentor Breakdown:
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                            Not quite — Mentor Breakdown:
                          </>
                        )}
                      </div>
                      <p className="mt-1">{quiz.mentorBreakdown}</p>
                    </div>
                  </AnimatedReveal>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* Saved Calculations Log */}
      {progress.savedCalculations.length > 0 && (
        <section className="surface-card rounded-2xl p-5">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Saved Calculation Snapshots ({progress.savedCalculations.length})
          </h3>
          <div className="mt-3 divide-y divide-slate-100 dark:divide-[#213538]">
            {progress.savedCalculations.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-2.5 text-xs">
                <div>
                  <span className="font-semibold text-indigo-700 dark:text-teal-300">
                    {item.lab}
                  </span>{' '}
                  <span className="text-slate-400 dark:text-slate-500">·</span>{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">{item.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSavedCalculation(item.id)}
                  aria-label={`Delete saved calculation ${item.title}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  step?: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <input
        type="number"
        value={value}
        min={min}
        step={step}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (!Number.isNaN(parsed)) onChange(parsed);
        }}
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100 dark:focus:border-teal-400"
      />
    </div>
  );
}

function MetricBox({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={SPRING_BOUNCY}
      className={`rounded-2xl border p-4 shadow-[0_1px_2px_rgba(20,34,35,0.03)] ${
        highlight
          ? 'border-indigo-200/90 bg-indigo-50/60 dark:border-teal-500/40 dark:bg-teal-950/45'
          : 'border-slate-200/90 bg-white dark:border-[#243B3F] dark:bg-[#122023]'
      }`}
    >
      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p
        className={`mt-1 font-mono text-lg font-bold tabular-nums ${
          highlight ? 'text-indigo-900 dark:text-teal-200' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
    </motion.div>
  );
}
