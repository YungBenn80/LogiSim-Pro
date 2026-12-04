import React, { useMemo, useState } from 'react';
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
import { AnimatedTabs, TabPanelTransition } from './MotionPrimitives';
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
  const { progress, recordErpOrderResult, markCsvTriageCompleted } = useApp();
  const [activeTab, setActiveTab] = useState<'queue' | 'csv'>('queue');
  const [guidedMode, setGuidedMode] = useState(true);

  // Order Queue state
  const [selectedOrderId, setSelectedOrderId] = useState<string>(ERP_ORDER_QUEUE[0].orderId);
  const [orderFeedback, setOrderFeedback] = useState<
    Record<string, { chosen: OrderAction; correct: boolean }>
  >({});

  // CSV Triage Lab state
  const [rows, setRows] = useState<CsvTriageRow[]>(() =>
    CSV_TRIAGE_DATASET.map((r) => ({ ...r }))
  );
  const [csvAnalyzed, setCsvAnalyzed] = useState(false);

  const selectedOrder =
    ERP_ORDER_QUEUE.find((o) => o.orderId === selectedOrderId) ?? ERP_ORDER_QUEUE[0];
  const resolvedCount = Object.values(progress.erpOrdersResolved).filter(Boolean).length;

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
          <p className="text-xs font-semibold text-indigo-700">
            Module C · Daily Coordinator Workspaces
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900">
            ERP / WMS / TMS Hands-On Sandboxes
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Audit 20 live customer orders before warehouse release and clean a corrupted supply chain CSV extract.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setGuidedMode((g) => !g)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              guidedMode
                ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                : 'border-slate-200 bg-white text-slate-600'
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
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Pending Release Queue (20 Orders)
              </h3>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {resolvedCount}/20 Verified
              </span>
            </div>

            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100">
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
                      isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-slate-900">{ord.orderId}</span>
                        <span className="text-slate-400">·</span>
                        <span className="truncate font-medium text-slate-700">{ord.customer}</span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {ord.destination} · {ord.incoterm}
                      </p>
                    </div>
                    <div className="shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Resolved" />
                      ) : fb && !fb.correct ? (
                        <XCircle className="h-4 w-4 text-rose-500" aria-label="Incorrect attempt" />
                      ) : (
                        <span className="font-mono text-[11px] text-slate-400">Review</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Order Inspection & Disposition Console */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-indigo-700">
                    ERP Order Inspection · {selectedOrder.orderId}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                    {selectedOrder.customer}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedOrder.origin} → {selectedOrder.destination} · Planned Ship:{' '}
                    <span className="font-mono">{selectedOrder.shipDate}</span>
                  </p>
                </div>
                {progress.erpOrdersResolved[selectedOrder.orderId] && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Audited Correctly (+15 XP)
                  </span>
                )}
              </div>

              {/* 4-Pillar Compliance Audit Grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    <GlossaryTerm term="Incoterms FOB">Incoterms® 2020</GlossaryTerm> & Mode
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                    {selectedOrder.incoterm}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{selectedOrder.destination}</p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    <GlossaryTerm term="HS Code" /> Classification
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                    {selectedOrder.hsCode || '(BLANK — MISSING)'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    International exports require valid 6–10 digits
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">Weight & Cube vs. Equipment</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {selectedOrder.weightKg.toLocaleString()} /{' '}
                    {selectedOrder.maxContainerKg.toLocaleString()} kg
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                    {selectedOrder.cubeM3} / {selectedOrder.maxCubeM3} CBM
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">AR Credit Verification</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    ${selectedOrder.orderValueUsd.toLocaleString()} / $
                    {selectedOrder.creditLimitUsd.toLocaleString()} limit
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700">
                    Account Status: {selectedOrder.creditStatus}
                  </p>
                </div>
              </div>

              {guidedMode && (
                <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-indigo-950">
                  <span className="font-semibold">Guided Hint: </span>
                  {selectedOrder.hint}
                </div>
              )}

              {/* Disposition Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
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
                          ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950 hover:bg-emerald-100 sm:col-span-2'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant Mentor Feedback */}
              {orderFeedback[selectedOrder.orderId] && (
                <div
                  className={`rounded-xl border p-4 text-xs leading-relaxed ${
                    orderFeedback[selectedOrder.orderId].correct
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-rose-200 bg-rose-50 text-rose-950'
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
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Next Order →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CSV DATA TRIAGE LAB */}
      {activeTab === 'csv' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Spreadsheet / CSV Supply Chain Data Triage Lab
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  This raw ERP export contains <strong>5 hidden data anomalies</strong> (duplicate SKU, negative lead times, a 100× demand typo, and a $0 missing cost). Edit cells directly or use quick-fix tools until 0 anomalies remain, then run ABC & Safety Stock!
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Dataset
                </button>
                <button
                  type="button"
                  disabled={anomalyCount > 0}
                  onClick={handleRunCleanAnalytics}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 whitespace-nowrap"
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
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-950'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {anomalyCount === 0 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Dataset Clean (0 Anomalies Remaining) — Ready to compute ABC & Safety Stock!
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    {anomalyCount} Data Anomalies Detected — Clean all flagged rows before running analytics.
                  </>
                )}
              </span>
              <span className="font-mono tabular-nums">{rows.length} rows</span>
            </div>

            {/* Editable Spreadsheet Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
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
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {rows.map((row) => {
                    const issue = remainingAnomalies[row.rowId];
                    return (
                      <tr
                        key={row.rowId}
                        className={issue ? 'bg-amber-50/50' : 'hover:bg-slate-50/70'}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          {row.sku}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">{row.description}</td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            aria-label={`Annual demand for ${row.sku}`}
                            value={row.annualDemand}
                            onChange={(e) =>
                              handleEditCell(row.rowId, 'annualDemand', Number(e.target.value))
                            }
                            className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs"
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
                            className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs"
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
                            className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          {issue ? (
                            <span className="font-semibold text-rose-700">{issue}</span>
                          ) : (
                            <span className="font-medium text-emerald-700">Valid</span>
                          )}
                          {guidedMode && issue && (
                            <p className="mt-0.5 text-[11px] text-slate-600">
                              {row.issueDescription}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {issue && (
                            <button
                              type="button"
                              onClick={() => handleAutoFixRow(row)}
                              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100 mr-1.5"
                            >
                              <Wrench className="h-3 w-3" />
                              {row.issueType === 'duplicate' ? 'Remove Dup' : 'Apply Fix'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.rowId)}
                            aria-label={`Delete row ${row.sku}`}
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
          {csvAnalyzed && anomalyCount === 0 && (
            <div className="rounded-xl border border-emerald-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Data Triage Passed (+80 XP)
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Verified ABC Classification & 95% Safety Stock Table (Z = 1.65)
                  </h3>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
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
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {cleanedAnalytics.map((item) => (
                      <tr key={item.sku}>
                        <td className="py-2 px-3 font-medium text-slate-900">{item.sku}</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold">
                          ${item.annualUsageValue.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-mono">{item.cumulativeSharePct}%</td>
                        <td className="py-2 px-3 font-mono font-bold text-indigo-700">
                          Class {item.abcClass}
                        </td>
                        <td className="py-2 px-3 text-right font-mono">{item.leadTimeDays} d</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-700">
                          {item.safetyStock} u
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                          {item.rop} u
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
