import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  EXCEL_CHALLENGES,
  EXCEL_OPS_COLUMNS,
  EXCEL_OPS_SHEET,
  SQL_CHALLENGES,
  SQL_OPS_TABLES,
  checkExcelChallenge,
  evaluateExcelFormula,
  executeLocalSql,
} from '../utils/opsLabsEngine';
import { useApp } from '../context/AppContext';

export function ExcelSqlOpsLab() {
  const { awardBonusXp, sessionResume, updateModuleWorkspace } = useApp();
  const savedLabs = sessionResume.labs;
  const [subMode, setSubMode] = useState<'excel' | 'sql'>(() => savedLabs.excelSqlSubMode);

  // Excel State
  const [activeExcelIdx, setActiveExcelIdx] = useState(() =>
    Math.min(Math.max(0, savedLabs.activeExcelIdx), EXCEL_CHALLENGES.length - 1)
  );
  const [formulaInput, setFormulaInput] = useState(() => savedLabs.formulaInput || '=SUM(C2:C7)');
  const [showExcelHint, setShowExcelHint] = useState(false);
  const [solvedExcel, setSolvedExcel] = useState<Record<string, boolean>>(() => ({
    ...savedLabs.solvedExcel,
  }));
  const [excelCheckMsg, setExcelCheckMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // SQL State
  const [activeSqlIdx, setActiveSqlIdx] = useState(() =>
    Math.min(Math.max(0, savedLabs.activeSqlIdx), SQL_CHALLENGES.length - 1)
  );
  const [sqlInput, setSqlInput] = useState(
    () =>
      savedLabs.sqlInput ||
      "SELECT po_id, supplier, lead_days FROM purchase_orders WHERE status = 'Delayed' ORDER BY lead_days DESC"
  );
  const [showSqlHint, setShowSqlHint] = useState(false);
  const [solvedSql, setSolvedSql] = useState<Record<string, boolean>>(() => ({
    ...savedLabs.solvedSql,
  }));
  const [sqlCheckMsg, setSqlCheckMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeSchemaTable, setActiveSchemaTable] = useState<'purchase_orders' | 'inventory' | 'shipments'>(
    'purchase_orders'
  );

  useEffect(() => {
    updateModuleWorkspace('labs', {
      excelSqlSubMode: subMode,
      activeExcelIdx,
      formulaInput,
      solvedExcel,
      activeSqlIdx,
      sqlInput,
      solvedSql,
    });
  }, [
    subMode,
    activeExcelIdx,
    formulaInput,
    solvedExcel,
    activeSqlIdx,
    sqlInput,
    solvedSql,
    updateModuleWorkspace,
  ]);

  const currentExcelChallenge = EXCEL_CHALLENGES[activeExcelIdx];
  const currentSqlChallenge = SQL_CHALLENGES[activeSqlIdx];

  const liveExcelResult = useMemo(() => evaluateExcelFormula(formulaInput), [formulaInput]);
  const liveSqlResult = useMemo(() => executeLocalSql(sqlInput), [sqlInput]);

  const handleSelectExcelChallenge = (idx: number) => {
    setActiveExcelIdx(idx);
    setShowExcelHint(false);
    setExcelCheckMsg(null);
    setFormulaInput('=');
  };

  const handleVerifyExcel = () => {
    const passed = checkExcelChallenge(currentExcelChallenge, formulaInput);
    if (passed) {
      if (!solvedExcel[currentExcelChallenge.id]) {
        setSolvedExcel((prev) => ({ ...prev, [currentExcelChallenge.id]: true }));
        awardBonusXp(25);
      }
      setExcelCheckMsg({
        ok: true,
        text: `Passed! Formula evaluates to ${liveExcelResult.formatted} (+25 XP on first pass).`,
      });
    } else {
      setExcelCheckMsg({
        ok: false,
        text: liveExcelResult.ok
          ? `Formula evaluated to ${liveExcelResult.formatted}, but expected ${currentExcelChallenge.expectedValue}. Check cell ranges and function arguments.`
          : liveExcelResult.error ?? 'Formula error — verify syntax.',
      });
    }
  };

  const handleSelectSqlChallenge = (idx: number) => {
    setActiveSqlIdx(idx);
    setShowSqlHint(false);
    setSqlCheckMsg(null);
    setSqlInput('SELECT * FROM purchase_orders LIMIT 5');
  };

  const handleVerifySql = () => {
    if (!liveSqlResult.ok) {
      setSqlCheckMsg({ ok: false, text: liveSqlResult.error ?? 'Query syntax error.' });
      return;
    }
    const passed = currentSqlChallenge.verify(liveSqlResult);
    if (passed) {
      if (!solvedSql[currentSqlChallenge.id]) {
        setSolvedSql((prev) => ({ ...prev, [currentSqlChallenge.id]: true }));
        awardBonusXp(30);
      }
      setSqlCheckMsg({
        ok: true,
        text: `Query passed hiring-test assertion (${liveSqlResult.rowCount} rows matched, +30 XP on first pass).`,
      });
    } else {
      setSqlCheckMsg({
        ok: false,
        text: `Query ran (${liveSqlResult.rowCount} rows), but didn't match the expected columns, filter, or sort order. Try inspecting the hint.`,
      });
    }
  };

  const excelSolvedCount = Object.keys(solvedExcel).length;
  const sqlSolvedCount = Object.keys(solvedSql).length;

  return (
    <div className="space-y-6">
      {/* Header + Sub-mode Switch */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <Terminal className="w-3.5 h-3.5" />
              <span>100% Offline Technical Hiring-Test Sandbox</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              Excel Formulas & SQL Operations Workbench
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Master the exact spreadsheet formulas (SUMIF, VLOOKUP, XLOOKUP, IF) and SQL queries (WHERE, GROUP BY, JOIN) tested in Supply Chain Analyst & Logistics Coordinator interviews.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
            <button
              onClick={() => setSubMode('excel')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                subMode === 'excel'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Excel Ops ({excelSolvedCount}/{EXCEL_CHALLENGES.length})</span>
            </button>
            <button
              onClick={() => setSubMode('sql')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                subMode === 'sql'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQL Ops ({sqlSolvedCount}/{SQL_CHALLENGES.length})</span>
            </button>
          </div>
        </div>
      </div>

      {subMode === 'excel' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left: Spreadsheet + Live Formula Bar */}
          <div className="xl:col-span-8 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {/* Formula Bar */}
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-1 rounded-md bg-slate-200/80 dark:bg-slate-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                    fx
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
                    Formula Bar
                  </span>
                </div>
                <input
                  type="text"
                  value={formulaInput}
                  onChange={(e) => {
                    setFormulaInput(e.target.value);
                    setExcelCheckMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerifyExcel();
                  }}
                  placeholder='=VLOOKUP("SKU-104", A2:G7, 4, FALSE)'
                  aria-label="Excel formula bar"
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-emerald-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  onClick={handleVerifyExcel}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Check Answer</span>
                </button>
              </div>

              {/* Live Result Strip */}
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Live Preview:
                  </span>
                  {liveExcelResult.ok ? (
                    <span className="font-mono font-bold text-sm text-teal-700 dark:text-teal-300 tabular-nums">
                      {liveExcelResult.formatted}
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-rose-600 dark:text-rose-400">
                      {liveExcelResult.error}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <span>Supported:</span>
                  <span>SUM · SUMIF · COUNTIF · AVERAGE · IF · VLOOKUP · XLOOKUP</span>
                </div>
              </div>

              {/* Spreadsheet Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="w-10 px-2.5 py-2 border-r border-b border-slate-200 dark:border-slate-700 text-center font-mono">
                        #
                      </th>
                      {EXCEL_OPS_COLUMNS.map((col) => (
                        <th
                          key={col.col}
                          className="px-3 py-2 border-r border-b border-slate-200 dark:border-slate-700 font-semibold"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-teal-600 dark:text-teal-400">
                              {col.col}
                            </span>
                            <span className="text-slate-700 dark:text-slate-200">{col.label}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {EXCEL_OPS_SHEET.map((row) => (
                      <tr
                        key={row.sku}
                        className="hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition-colors"
                      >
                        <td className="px-2.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-r border-slate-200 dark:border-slate-800 text-center font-mono text-slate-400">
                          {row.rowNum}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 font-mono font-semibold text-slate-900 dark:text-white">
                          {row.sku}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                          {row.category}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {row.onHand}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {row.unitCost}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {row.leadDays}
                        </td>
                        <td className="px-3 py-2.5 border-r border-slate-200 dark:border-slate-800 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {row.reorderPoint}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-semibold">
                          <span
                            className={
                              row.status === 'REORDER'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {excelCheckMsg && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
                  excelCheckMsg.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                }`}
              >
                {excelCheckMsg.ok ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                )}
                <span>{excelCheckMsg.text}</span>
              </div>
            )}
          </div>

          {/* Right: Hiring-Test Challenges */}
          <div className="xl:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Excel Hiring-Test Drills
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  {activeExcelIdx + 1} / {EXCEL_CHALLENGES.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {EXCEL_CHALLENGES.map((ch, idx) => {
                  const done = !!solvedExcel[ch.id];
                  const active = idx === activeExcelIdx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => handleSelectExcelChallenge(idx)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-teal-600 text-white border-teal-600'
                          : done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                      }`}
                    >
                      #{idx + 1} {done ? '✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    {currentExcelChallenge.difficulty}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {currentExcelChallenge.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentExcelChallenge.prompt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowExcelHint((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showExcelHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
                <button
                  onClick={() => {
                    setFormulaInput(currentExcelChallenge.sampleSolution);
                    setExcelCheckMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-xs font-medium text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/40 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Load Solution</span>
                </button>
              </div>

              {showExcelHint && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-mono text-amber-800 dark:text-amber-200">
                  {currentExcelChallenge.hint}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left: SQL Query Editor + Live Output Table */}
          <div className="xl:col-span-8 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Database className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Local Read-Only SQL Engine (Zero Server / $0)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSqlInput('SELECT * FROM purchase_orders')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                  <button
                    onClick={handleVerifySql}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run & Verify</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-950">
                <textarea
                  value={sqlInput}
                  onChange={(e) => {
                    setSqlInput(e.target.value);
                    setSqlCheckMsg(null);
                  }}
                  rows={4}
                  aria-label="SQL query editor"
                  className="w-full bg-transparent text-emerald-300 font-mono text-sm focus:outline-none resize-y"
                  spellCheck={false}
                />
              </div>

              {/* Result Table */}
              <div className="border-t border-slate-200 dark:border-slate-800">
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    Query Output
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {liveSqlResult.ok ? `${liveSqlResult.rowCount} rows returned` : 'Syntax Error'}
                  </span>
                </div>

                {liveSqlResult.ok ? (
                  <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {liveSqlResult.columns.map((col) => (
                            <th
                              key={col}
                              className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 font-mono font-semibold"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {liveSqlResult.rows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={Math.max(1, liveSqlResult.columns.length)}
                              className="px-4 py-6 text-center text-slate-400"
                            >
                              0 rows matched this filter.
                            </td>
                          </tr>
                        ) : (
                          liveSqlResult.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                            >
                              {liveSqlResult.columns.map((col) => (
                                <td
                                  key={col}
                                  className="px-3 py-2 font-mono text-slate-800 dark:text-slate-200 tabular-nums whitespace-nowrap"
                                >
                                  {String(row[col] ?? '')}
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 text-xs font-mono text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20">
                    {liveSqlResult.error}
                  </div>
                )}
              </div>
            </div>

            {sqlCheckMsg && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
                  sqlCheckMsg.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                }`}
              >
                {sqlCheckMsg.ok ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                )}
                <span>{sqlCheckMsg.text}</span>
              </div>
            )}
          </div>

          {/* Right: SQL Challenges + Schema Browser */}
          <div className="xl:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  SQL Hiring-Test Tasks
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  {activeSqlIdx + 1} / {SQL_CHALLENGES.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SQL_CHALLENGES.map((ch, idx) => {
                  const done = !!solvedSql[ch.id];
                  const active = idx === activeSqlIdx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => handleSelectSqlChallenge(idx)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-teal-600 text-white border-teal-600'
                          : done
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                      }`}
                    >
                      #{idx + 1} {done ? '✓' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  {currentSqlChallenge.difficulty}
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {currentSqlChallenge.title}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentSqlChallenge.prompt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowSqlHint((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showSqlHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
                <button
                  onClick={() => {
                    setSqlInput(currentSqlChallenge.sampleSolution);
                    setSqlCheckMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-xs font-medium text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/40 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Load Solution</span>
                </button>
              </div>

              {showSqlHint && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-mono text-amber-800 dark:text-amber-200 break-all">
                  {currentSqlChallenge.hint}
                </div>
              )}
            </div>

            {/* Schema Explorer */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Available Tables & Columns
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['purchase_orders', 'inventory', 'shipments'] as const).map((tbl) => (
                  <button
                    key={tbl}
                    onClick={() => setActiveSchemaTable(tbl)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono cursor-pointer transition-colors ${
                      activeSchemaTable === tbl
                        ? 'bg-slate-900 dark:bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tbl}
                  </button>
                ))}
              </div>
              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 leading-relaxed">
                {Object.keys(SQL_OPS_TABLES[activeSchemaTable][0]).join(', ')}
                <div className="text-[11px] text-slate-400 mt-1">
                  ({SQL_OPS_TABLES[activeSchemaTable].length} rows)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
