import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trash2,
  Wrench,
  XCircle,
} from 'lucide-react';
import { CSV_TRIAGE_DATASET, ERP_ORDER_QUEUE } from '../data/erpSandbox';
import { classifyAbcXyz } from '../utils/supplyChainMath';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import { AnimatedReveal, AnimatedTabs, TabPanelTransition } from './MotionPrimitives';
import { ErpOrderVisualGauges } from './SupplyChainVisuals';
import type { CsvTriageRow, ErpOrderRecord } from '../types';

type OrderAction = ErpOrderRecord['expectedAction'];

const ACTION_OPTIONS: { action: OrderAction; label: string; short: string }[] = [
  { action: 'release', label: 'Release Clean Order to Warehouse', short: 'Release Clean' },
  { action: 'hold_incoterm', label: 'Hold: Invalid Incoterm for Mode', short: 'Incoterm Hold' },
  { action: 'hold_weight_cube', label: 'Hold: Weight / Cube Overflow', short: 'Weight/Cube Hold' },
  { action: 'hold_hs_code', label: 'Hold: Missing / Invalid HS Code', short: 'HS Code Hold' },
  { action: 'hold_credit', label: 'Hold: Credit Limit / AR Block', short: 'Credit Hold' },
];

export function ModuleErpSandbox() {
  const {
    progress,
    recordErpOrderResult,
    markCsvTriageCompleted,
    sessionResume,
    updateModuleWorkspace,
    setLastActivity,
  } = useApp();
  const savedErp = sessionResume.erp;
  const [activeTab, setActiveTab] = useState<'queue' | 'csv'>(() => savedErp.activeTab);
  const [guidedMode, setGuidedMode] = useState(true);

  // Order Queue state
  const [selectedOrderId, setSelectedOrderId] = useState<string>(() => {
    const saved = savedErp.selectedOrderId;
    return ERP_ORDER_QUEUE.some((o) => o.orderId === saved) ? saved : ERP_ORDER_QUEUE[0].orderId;
  });
  const [orderFeedback, setOrderFeedback] = useState<
    Record<string, { chosen: OrderAction; correct: boolean }>
  >(
    () =>
      savedErp.orderFeedback as Record<string, { chosen: OrderAction; correct: boolean }>
  );

  // CSV Triage Lab state
  const [rows, setRows] = useState<CsvTriageRow[]>(() =>
    savedErp.csvRows && savedErp.csvRows.length > 0
      ? savedErp.csvRows.map((r) => ({ ...r }))
      : CSV_TRIAGE_DATASET.map((r) => ({ ...r }))
  );
  const [csvAnalyzed, setCsvAnalyzed] = useState(() => savedErp.csvAnalyzed);

  const selectedOrder =
    ERP_ORDER_QUEUE.find((o) => o.orderId === selectedOrderId) ?? ERP_ORDER_QUEUE[0];
  const resolvedCount = Object.values(progress.erpOrdersResolved).filter(Boolean).length;

  useEffect(() => {
    updateModuleWorkspace('erp', {
      activeTab,
      selectedOrderId,
      orderFeedback,
      csvRows: rows,
      csvAnalyzed,
    });
    if (activeTab === 'queue') {
      setLastActivity({
        module: 'erp',
        moduleBadge: 'Module C · ERP / WMS / TMS',
        title: `Order Audit · ${selectedOrder.orderId} (${selectedOrder.customer})`,
        detail: `${resolvedCount}/${ERP_ORDER_QUEUE.length} orders resolved`,
        inProgress: resolvedCount < ERP_ORDER_QUEUE.length,
      });
    } else {
      setLastActivity({
        module: 'erp',
        moduleBadge: 'Module C · ERP / WMS / TMS',
        title: 'Messy CSV Inventory Triage Lab',
        detail: progress.csvTriageCompleted
          ? 'Dataset cleaned & ABC-XYZ analyzed'
          : `${rows.length} rows in workbench · In progress`,
        inProgress: !progress.csvTriageCompleted,
      });
    }
  }, [
    activeTab,
    selectedOrderId,
    selectedOrder.orderId,
    selectedOrder.customer,
    orderFeedback,
    rows,
    csvAnalyzed,
    resolvedCount,
    progress.csvTriageCompleted,
    updateModuleWorkspace,
    setLastActivity,
  ]);

  const handleOrderDecision = (action: OrderAction) => {
    const correct = action === selectedOrder.expectedAction;
    setOrderFeedback((prev) => ({ ...prev, [selectedOrder.orderId]: { chosen: action, correct } }));
    recordErpOrderResult(selectedOrder.orderId, correct);
  };

  // CSV anomaly detection
  const remainingAnomalies = useMemo(() => {
    const skuSeen = new Set<string>();
    const issues: Record<string, string> = {};
    for (const r of rows) {
      if (skuSeen.has(r.sku)) {
        issues[r.rowId] = 'Duplicate SKU — delete row';
      } else {
        skuSeen.add(r.sku);
        if (r.leadTimeDays <= 0) {
          issues[r.rowId] = `Negative lead time (${r.leadTimeDays}d)`;
        } else if (r.annualDemand > 100000) {
          issues[r.rowId] = `Demand outlier (${r.annualDemand.toLocaleString()})`;
        } else if (r.unitCost <= 0) {
          issues[r.rowId] = 'Missing unit cost ($0)';
        }
      }
    }
    return issues;
  }, [rows]);

  const anomalyCount = Object.keys(remainingAnomalies).length;

  const handleDeleteRow = (rowId: string) => {
    setRows((prev) => prev.filter((r) => r.rowId !== rowId));
    setCsvAnalyzed(false);
  };

  const handleAutoFixRow = (row: CsvTriageRow) => {
    if (row.issueType === 'duplicate') {
      handleDeleteRow(row.rowId);
      return;
    }
    if (!row.fixedValues) return;
    setRows((prev) =>
      prev.map((r) => (r.rowId === row.rowId ? { ...r, ...row.fixedValues } : r))
    );
    setCsvAnalyzed(false);
  };

  const handleEditCell = (
    rowId: string,
    field: 'annualDemand' | 'unitCost' | 'leadTimeDays',
    val: number
  ) => {
    setRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, [field]: val } : r)));
    setCsvAnalyzed(false);
  };

  const cleanedAnalytics = useMemo(() => {
    const classified = classifyAbcXyz(
      rows.map((r) => ({
        sku: `${r.sku} · ${r.description}`,
        annualDemand: Math.max(0, r.annualDemand),
        unitCost: Math.max(0, r.unitCost),
        cv: r.annualDemand > 0 ? (r.dailyDemandStdDev * 365) / r.annualDemand : 0.3,
      }))
    );

    return classified.map((item) => {
      const source = rows.find((r) => item.sku.startsWith(r.sku));
      const lt = Math.max(1, source?.leadTimeDays ?? 7);
      const sd = source?.dailyDemandStdDev ?? 2;
      const safetyStock = Math.ceil(1.65 * sd * Math.sqrt(lt));
      const rop = Math.ceil((item.annualDemand / 365) * lt + safetyStock);
      return {
        ...item,
        leadTimeDays: lt,
        safetyStock,
        rop,
      };
    });
  }, [rows]);

  const handleRunCleanAnalytics = () => {
    if (anomalyCount > 0) return;
    setCsvAnalyzed(true);
    markCsvTriageCompleted();
  };

  const handleResetCsv = () => {
    setRows(CSV_TRIAGE_DATASET.map((r) => ({ ...r })));
    setCsvAnalyzed(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module C · Daily Coordinator Workspaces
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            ERP / WMS / TMS Hands-On Sandboxes
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Audit 20 live customer orders before warehouse release and clean a corrupted supply chain CSV extract.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setGuidedMode((g) => !g)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              guidedMode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-teal-500/50 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-slate-200 bg-white text-slate-600 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Hints: {guidedMode ? 'ON' : 'OFF'}
          </button>

          <AnimatedTabs
            layoutId="erp-sandbox-tabs"
            activeId={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'queue', label: `Order-to-Cash Queue (${resolvedCount}/20)` },
              {
                id: 'csv',
                label: `CSV Data Triage Lab ${progress.csvTriageCompleted ? '✓' : ''}`.trim(),
              },
            ]}
          />
        </div>
      </div>

      <TabPanelTransition panelKey={activeTab}>
      {/* TAB 1: 20-ORDER EXCEPTION QUEUE */}
      {activeTab === 'queue' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Compact Order Queue List */}
          <div className="surface-card lg:col-span-5 rounded-2xl overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between dark:border-[#243B3F] dark:bg-[#152528]">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Pending Release Queue (20 Orders)
              </h3>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                {resolvedCount}/20 Verified
              </span>
            </div>

            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100 dark:divide-[#213538]">
              {ERP_ORDER_QUEUE.map((ord) => {
                const isSelected = ord.orderId === selectedOrder.orderId;
                const done = progress.erpOrdersResolved[ord.orderId];
                const fb = orderFeedback[ord.orderId];
                return (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => setSelectedOrderId(ord.orderId)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-teal-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-[#17282B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {ord.orderId}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500">·</span>
                        <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                          {ord.customer}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {ord.destination} · {ord.incoterm}
                      </p>
                    </div>
                    <div className="shrink-0">
                      {done ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                          aria-label="Resolved"
                        />
                      ) : fb && !fb.correct ? (
                        <XCircle
                          className="h-4 w-4 text-rose-500 dark:text-rose-400"
                          aria-label="Incorrect attempt"
                        />
                      ) : (
                        <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                          Review
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Order Inspection & Disposition Console */}
          <div className="lg:col-span-7 space-y-4">
            <TabPanelTransition panelKey={selectedOrder.orderId}>
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#213538]">
                <div>
                  <p className="font-mono text-xs font-semibold text-indigo-700 dark:text-teal-300">
                    ERP Order Inspection · {selectedOrder.orderId}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {selectedOrder.customer}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.origin} → {selectedOrder.destination} · Planned Ship:{' '}
                    <span className="font-mono">{selectedOrder.shipDate}</span>
                  </p>
                </div>
                {progress.erpOrdersResolved[selectedOrder.orderId] && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Audited Correctly (+15 XP)
                  </span>
                )}
              </div>

              {/* Visual Corridor & Live Load / Credit Gauges */}
              <ErpOrderVisualGauges
                weightKg={selectedOrder.weightKg}
                maxWeightKg={selectedOrder.maxContainerKg}
                cubeM3={selectedOrder.cubeM3}
                maxCubeM3={selectedOrder.maxCubeM3}
                orderValueUsd={selectedOrder.orderValueUsd}
                creditLimitUsd={selectedOrder.creditLimitUsd}
                origin={selectedOrder.origin}
                destination={selectedOrder.destination}
                incoterm={selectedOrder.incoterm}
              />

              {/* 4-Pillar Compliance Audit Grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <GlossaryTerm term="Incoterms FOB">Incoterms® 2020</GlossaryTerm> & Mode
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {selectedOrder.incoterm}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    {selectedOrder.destination}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <GlossaryTerm term="HS Code" /> Classification
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {selectedOrder.hsCode || '(BLANK — MISSING)'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                    International exports require valid 6–10 digits
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Weight & Cube vs. Equipment
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {selectedOrder.weightKg.toLocaleString()} /{' '}
                    {selectedOrder.maxContainerKg.toLocaleString()} kg
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                    {selectedOrder.cubeM3} / {selectedOrder.maxCubeM3} CBM
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    AR Credit Verification
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    ${selectedOrder.orderValueUsd.toLocaleString()} / $
                    {selectedOrder.creditLimitUsd.toLocaleString()} limit
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Account Status: {selectedOrder.creditStatus}
                  </p>
                </div>
              </div>

              <AnimatedReveal show={guidedMode}>
                <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-indigo-950 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-100">
                  <span className="font-semibold">Guided Hint: </span>
                  {selectedOrder.hint}
                </div>
              </AnimatedReveal>

              {/* Disposition Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Select ERP Order Disposition:
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {ACTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.action}
                      type="button"
                      onClick={() => handleOrderDecision(opt.action)}
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                        opt.action === 'release'
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-200 dark:hover:bg-emerald-950/70 sm:col-span-2'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-[#2A4448] dark:bg-[#152528] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:bg-[#1B2F33]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant Mentor Feedback */}
              <AnimatedReveal show={Boolean(orderFeedback[selectedOrder.orderId])}>
                {orderFeedback[selectedOrder.orderId] && (
                  <div
                    className={`rounded-xl border p-4 text-xs leading-relaxed ${
                      orderFeedback[selectedOrder.orderId].correct
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-100'
                        : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/45 dark:text-rose-100'
                    }`}
                  >
                    <p className="font-bold">
                      {orderFeedback[selectedOrder.orderId].correct
                        ? 'Correct Disposition! Mentor Breakdown:'
                        : 'Incorrect Hold/Release — Review the 4 Checks:'}
                    </p>
                    <p className="mt-1">{selectedOrder.explanation}</p>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const curIdx = ERP_ORDER_QUEUE.findIndex(
                            (o) => o.orderId === selectedOrder.orderId
                          );
                          const next = ERP_ORDER_QUEUE[(curIdx + 1) % ERP_ORDER_QUEUE.length];
                          setSelectedOrderId(next.orderId);
                        }}
                        className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                      >
                        Next Order →
                      </button>
                    </div>
                  </div>
                )}
              </AnimatedReveal>
            </div>
            </TabPanelTransition>
          </div>
        </div>
      )}

      {/* TAB 2: CSV DATA TRIAGE LAB */}
      {activeTab === 'csv' && (
        <div className="space-y-5">
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-[#213538]">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Spreadsheet / CSV Supply Chain Data Triage Lab
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  This raw ERP export contains <strong>5 hidden data anomalies</strong> (duplicate SKU, negative lead times, a 100× demand typo, and a $0 missing cost). Edit cells directly or use quick-fix tools until 0 anomalies remain, then run ABC & Safety Stock!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1F3438]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Dataset
                </button>
                <button
                  type="button"
                  disabled={anomalyCount > 0}
                  onClick={handleRunCleanAnalytics}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap dark:bg-teal-600 dark:hover:bg-teal-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Compute Clean ABC & Safety Stock
                </button>
              </div>
            </div>

            {/* Status Strip */}
            <div
              className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-xs font-semibold ${
                anomalyCount === 0
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/45 dark:text-emerald-200'
                  : 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/45 dark:text-amber-200'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {anomalyCount === 0 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    Dataset Clean (0 Anomalies Remaining) — Ready to compute ABC & Safety Stock!
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    {anomalyCount} Data Anomalies Detected — Clean all flagged rows before running analytics.
                  </>
                )}
              </span>
              <span className="font-mono tabular-nums">{rows.length} rows</span>
            </div>

            {/* Editable Spreadsheet Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-slate-200 bg-slate-50 text-slate-600 dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">SKU</th>
                    <th className="py-2.5 px-3 font-semibold">Description</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Annual Demand</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Unit Cost ($)</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Lead Time (d)</th>
                    <th className="py-2.5 px-3 font-semibold">Audit Flag</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#213538] tabular-nums">
                  {rows.map((row) => {
                    const issue = remainingAnomalies[row.rowId];
                    return (
                      <tr
                        key={row.rowId}
                        className={
                          issue
                            ? 'bg-amber-50/50 dark:bg-amber-950/25'
                            : 'hover:bg-slate-50/70 dark:hover:bg-[#17282B]'
                        }
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">
                          {row.sku}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                          {row.description}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            aria-label={`Annual demand for ${row.sku}`}
                            value={row.annualDemand}
                            onChange={(e) =>
                              handleEditCell(row.rowId, 'annualDemand', Number(e.target.value))
                            }
                            className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            aria-label={`Unit cost for ${row.sku}`}
                            value={row.unitCost}
                            step="0.5"
                            onChange={(e) =>
                              handleEditCell(row.rowId, 'unitCost', Number(e.target.value))
                            }
                            className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            aria-label={`Lead time for ${row.sku}`}
                            value={row.leadTimeDays}
                            onChange={(e) =>
                              handleEditCell(row.rowId, 'leadTimeDays', Number(e.target.value))
                            }
                            className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs text-slate-900 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          {issue ? (
                            <span className="font-semibold text-rose-700 dark:text-rose-400">
                              {issue}
                            </span>
                          ) : (
                            <span className="font-medium text-emerald-700 dark:text-emerald-400">
                              Valid
                            </span>
                          )}
                          {guidedMode && issue && (
                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                              {row.issueDescription}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {issue && (
                            <button
                              type="button"
                              onClick={() => handleAutoFixRow(row)}
                              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100 mr-1.5 dark:border-teal-700/60 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900/60"
                            >
                              <Wrench className="h-3 w-3" />
                              {row.issueType === 'duplicate' ? 'Remove Dup' : 'Apply Fix'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.rowId)}
                            aria-label={`Delete row ${row.sku}`}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Computed Clean ABC & Safety Stock Output */}
          <AnimatedReveal show={csvAnalyzed && anomalyCount === 0}>
            <div className="surface-card rounded-2xl border-emerald-200 dark:border-emerald-800/70 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#213538]">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Data Triage Passed (+80 XP)
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Verified ABC Classification & 95% Safety Stock Table (Z = 1.65)
                  </h3>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-y border-slate-200 bg-slate-50 text-slate-600 dark:border-[#243B3F] dark:bg-[#152528] dark:text-slate-300">
                    <tr>
                      <th className="py-2 px-3 font-semibold">SKU & Description</th>
                      <th className="py-2 px-3 text-right font-semibold">Annual Spend</th>
                      <th className="py-2 px-3 text-right font-semibold">Cum. %</th>
                      <th className="py-2 px-3 font-semibold">ABC Class</th>
                      <th className="py-2 px-3 text-right font-semibold">Lead Time</th>
                      <th className="py-2 px-3 text-right font-semibold">Safety Stock (95%)</th>
                      <th className="py-2 px-3 text-right font-semibold">Reorder Point</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#213538] tabular-nums">
                    {cleanedAnalytics.map((item) => (
                      <tr key={item.sku}>
                        <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">
                          {item.sku}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-slate-800 dark:text-slate-200">
                          ${item.annualUsageValue.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                          {item.cumulativeSharePct}%
                        </td>
                        <td className="py-2 px-3 font-mono font-bold text-indigo-700 dark:text-teal-300">
                          Class {item.abcClass}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                          {item.leadTimeDays} d
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {item.safetyStock} u
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                          {item.rop} u
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </AnimatedReveal>
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
