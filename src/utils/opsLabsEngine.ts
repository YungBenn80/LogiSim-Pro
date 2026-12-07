import type { ModuleId, UserProgressState } from '../types';
import { FORMULA_QUIZZES, TRADE_DOC_DRILLS } from '../data/labs';
import { ALL_SCENARIOS } from '../data/scenarios';
import { SAP_ERROR_TICKETS } from '../data/sapLab';
import { INTERVIEW_ROLES } from '../data/interviews';
import { parseBackupJson } from './storage';

// ============================================================================
// 1. EXCEL OPERATIONS FORMULA EVALUATOR (100% Local & Offline)
// ============================================================================

export interface ExcelOpsRow {
  rowNum: number;
  sku: string;
  category: string;
  onHand: number;
  unitCost: number;
  leadDays: number;
  reorderPoint: number;
  status: 'OK' | 'REORDER';
}

export const EXCEL_OPS_COLUMNS = [
  { col: 'A', key: 'sku', label: 'SKU' },
  { col: 'B', key: 'category', label: 'Category' },
  { col: 'C', key: 'onHand', label: 'On_Hand' },
  { col: 'D', key: 'unitCost', label: 'Unit_Cost' },
  { col: 'E', key: 'leadDays', label: 'Lead_Days' },
  { col: 'F', key: 'reorderPoint', label: 'ROP' },
  { col: 'G', key: 'status', label: 'Status' },
] as const;

export const EXCEL_OPS_SHEET: ExcelOpsRow[] = [
  { rowNum: 2, sku: 'SKU-101', category: 'Motors', onHand: 120, unitCost: 42, leadDays: 14, reorderPoint: 100, status: 'OK' },
  { rowNum: 3, sku: 'SKU-102', category: 'Sensors', onHand: 45, unitCost: 18, leadDays: 7, reorderPoint: 60, status: 'REORDER' },
  { rowNum: 4, sku: 'SKU-103', category: 'Valves', onHand: 310, unitCost: 25, leadDays: 21, reorderPoint: 250, status: 'OK' },
  { rowNum: 5, sku: 'SKU-104', category: 'Motors', onHand: 80, unitCost: 55, leadDays: 10, reorderPoint: 90, status: 'REORDER' },
  { rowNum: 6, sku: 'SKU-105', category: 'Sensors', onHand: 25, unitCost: 30, leadDays: 5, reorderPoint: 40, status: 'REORDER' },
  { rowNum: 7, sku: 'SKU-106', category: 'Valves', onHand: 190, unitCost: 15, leadDays: 12, reorderPoint: 150, status: 'OK' },
];

export interface ExcelEvalResult {
  ok: boolean;
  value?: string | number;
  formatted?: string;
  error?: string;
}

export interface ExcelChallenge {
  id: string;
  title: string;
  difficulty: 'Core' | 'Intermediate' | 'Hiring Test';
  prompt: string;
  hint: string;
  sampleSolution: string;
  expectedValue: string | number;
  tolerance?: number;
}

export const EXCEL_CHALLENGES: ExcelChallenge[] = [
  {
    id: 'xl-1',
    title: 'Total Warehouse On-Hand Units',
    difficulty: 'Core',
    prompt: 'Calculate total On_Hand units across all 6 SKUs (cells C2 through C7).',
    hint: 'Use =SUM(C2:C7).',
    sampleSolution: '=SUM(C2:C7)',
    expectedValue: 770,
  },
  {
    id: 'xl-2',
    title: 'Conditional Stock by Category (SUMIF)',
    difficulty: 'Core',
    prompt: 'Sum On_Hand units (C2:C7) ONLY for SKUs in the "Motors" category (B2:B7).',
    hint: 'Syntax: =SUMIF(B2:B7, "Motors", C2:C7)',
    sampleSolution: '=SUMIF(B2:B7, "Motors", C2:C7)',
    expectedValue: 200,
  },
  {
    id: 'xl-3',
    title: 'VLOOKUP Unit Cost for SKU-104',
    difficulty: 'Intermediate',
    prompt: 'Look up the Unit_Cost (4th column) for "SKU-104" inside table A2:G7 using an exact match.',
    hint: 'Syntax: =VLOOKUP("SKU-104", A2:G7, 4, FALSE)',
    sampleSolution: '=VLOOKUP("SKU-104", A2:G7, 4, FALSE)',
    expectedValue: 55,
  },
  {
    id: 'xl-4',
    title: 'XLOOKUP Lead Time for SKU-103',
    difficulty: 'Intermediate',
    prompt: 'Use XLOOKUP to return Lead_Days (E2:E7) for "SKU-103" from SKU column A2:A7.',
    hint: 'Syntax: =XLOOKUP("SKU-103", A2:A7, E2:E7)',
    sampleSolution: '=XLOOKUP("SKU-103", A2:A7, E2:E7)',
    expectedValue: 21,
  },
  {
    id: 'xl-5',
    title: 'Automated Reorder Alert (IF)',
    difficulty: 'Hiring Test',
    prompt: 'Write an IF check for SKU-102 (Row 3): if On_Hand (C3) is less than ROP (F3), return "EXPEDITE", else "HOLD".',
    hint: 'Syntax: =IF(C3<F3, "EXPEDITE", "HOLD")',
    sampleSolution: '=IF(C3<F3, "EXPEDITE", "HOLD")',
    expectedValue: 'EXPEDITE',
  },
];

function getCellValue(ref: string, rows: ExcelOpsRow[]): string | number {
  const m = ref.trim().toUpperCase().match(/^([A-G])(\d+)$/);
  if (!m) throw new Error(`Invalid cell reference: ${ref}`);
  const col = m[1];
  const rowNum = Number(m[2]);
  const row = rows.find((r) => r.rowNum === rowNum);
  if (!row) throw new Error(`Row ${rowNum} is outside table rows 2–7.`);
  const colDef = EXCEL_OPS_COLUMNS.find((c) => c.col === col);
  if (!colDef) throw new Error(`Column ${col} is outside A–G.`);
  return row[colDef.key];
}

function expandRange(rangeStr: string, rows: ExcelOpsRow[]): (string | number)[][] {
  const parts = rangeStr.trim().toUpperCase().split(':');
  if (parts.length === 1) {
    return [[getCellValue(parts[0], rows)]];
  }
  const start = parts[0].match(/^([A-G])(\d+)$/);
  const end = parts[1].match(/^([A-G])(\d+)$/);
  if (!start || !end) throw new Error(`Invalid range: ${rangeStr}`);
  const c1 = start[1].charCodeAt(0);
  const c2 = end[1].charCodeAt(0);
  const r1 = Number(start[2]);
  const r2 = Number(end[2]);
  const minC = Math.min(c1, c2);
  const maxC = Math.max(c1, c2);
  const minR = Math.min(r1, r2);
  const maxR = Math.max(r1, r2);

  const matrix: (string | number)[][] = [];
  for (let r = minR; r <= maxR; r++) {
    const rowVals: (string | number)[] = [];
    for (let c = minC; c <= maxC; c++) {
      rowVals.push(getCellValue(`${String.fromCharCode(c)}${r}`, rows));
    }
    matrix.push(rowVals);
  }
  return matrix;
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inQuotes = false;
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (ch === '"' || ch === "'") {
      inQuotes = !inQuotes;
      current += ch;
    } else if (!inQuotes && ch === '(') {
      depth++;
      current += ch;
    } else if (!inQuotes && ch === ')') {
      depth--;
      current += ch;
    } else if (!inQuotes && depth === 0 && ch === ',') {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) args.push(current.trim());
  return args;
}

function stripQuotes(s: string): string {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function matchesCriteria(val: string | number, rawCriteria: string): boolean {
  const crit = stripQuotes(rawCriteria).trim();
  const cmp = crit.match(/^(>=|<=|<>|!=|>|<|=)\s*(.+)$/);
  if (cmp) {
    const op = cmp[1];
    const rhsNum = Number(cmp[2]);
    const lhsNum = Number(val);
    if (!Number.isNaN(rhsNum) && !Number.isNaN(lhsNum)) {
      if (op === '>') return lhsNum > rhsNum;
      if (op === '<') return lhsNum < rhsNum;
      if (op === '>=') return lhsNum >= rhsNum;
      if (op === '<=') return lhsNum <= rhsNum;
      if (op === '=') return lhsNum === rhsNum;
      if (op === '<>' || op === '!=') return lhsNum !== rhsNum;
    }
    const lhsStr = String(val).toLowerCase();
    const rhsStr = cmp[2].toLowerCase();
    return op === '=' ? lhsStr === rhsStr : lhsStr !== rhsStr;
  }
  if (!Number.isNaN(Number(crit)) && typeof val === 'number') {
    return val === Number(crit);
  }
  return String(val).toLowerCase() === crit.toLowerCase();
}

function evalSafeArithmetic(expr: string): number {
  const cleaned = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().]+$/.test(cleaned)) {
    throw new Error('Unsupported formula syntax. Try SUM, SUMIF, AVERAGE, IF, VLOOKUP, XLOOKUP, or cell math.');
  }
  // Recursive descent parser for +, -, *, /, () — zero eval()/Function()
  let pos = 0;
  function parseExpr(): number {
    let val = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm(): number {
    let val = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const rhs = parseFactor();
      if (op === '/' && rhs === 0) throw new Error('#DIV/0! Division by zero.');
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  }
  function parseFactor(): number {
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpr();
      if (cleaned[pos] !== ')') throw new Error('Mismatched parenthesis.');
      pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (start === pos) throw new Error('Expected number.');
    const num = Number(cleaned.slice(start, pos));
    if (Number.isNaN(num)) throw new Error('Invalid numeric literal.');
    return num;
  }
  const result = parseExpr();
  if (pos !== cleaned.length) throw new Error('Unexpected trailing characters.');
  return result;
}

function evalScalarExpr(expr: string, rows: ExcelOpsRow[]): string | number {
  const t = expr.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  if (/^[A-G]\d+$/i.test(t)) {
    return getCellValue(t, rows);
  }
  if (!Number.isNaN(Number(t)) && t !== '') {
    return Number(t);
  }
  const res = evaluateExcelFormula(`=${t}`, rows);
  if (!res.ok || res.value === undefined) throw new Error(res.error ?? 'Evaluation error');
  return res.value;
}

export function evaluateExcelFormula(rawFormula: string, rows: ExcelOpsRow[] = EXCEL_OPS_SHEET): ExcelEvalResult {
  try {
    const trimmed = rawFormula.trim();
    if (!trimmed) return { ok: false, error: 'Enter a formula starting with = (e.g., =SUM(C2:C7)).' };
    if (!trimmed.startsWith('=')) {
      return { ok: false, error: 'Excel formulas must start with "=" (e.g., =SUM(C2:C7)).' };
    }
    const body = trimmed.slice(1).trim();

    // Match top-level function call e.g. FUNC(...)
    const fnMatch = body.match(/^([A-Z0-9_]+)\(([\s\S]*)\)$/i);
    if (fnMatch) {
      // Ensure the closing paren matches the opening paren of fnMatch (not e.g. SUM(C2:C3)+SUM(C4:C5))
      const inner = fnMatch[2];
      let depth = 0;
      let inQ = false;
      let closedEarly = false;
      for (let i = 0; i < inner.length; i++) {
        const ch = inner[i];
        if (ch === '"' || ch === "'") inQ = !inQ;
        else if (!inQ && ch === '(') depth++;
        else if (!inQ && ch === ')') {
          depth--;
          if (depth < 0) {
            closedEarly = true;
            break;
          }
        }
      }
      if (!closedEarly && depth === 0) {
        const fn = fnMatch[1].toUpperCase();
        const args = splitTopLevelArgs(inner);

        if (fn === 'SUM' || fn === 'AVERAGE' || fn === 'MIN' || fn === 'MAX' || fn === 'COUNT') {
          const nums: number[] = [];
          for (const arg of args) {
            if (arg.includes(':') || /^[A-G]\d+$/i.test(arg)) {
              const vals = expandRange(arg, rows).flat();
              for (const v of vals) {
                if (typeof v === 'number') nums.push(v);
              }
            } else {
              const v = evalScalarExpr(arg, rows);
              if (typeof v === 'number') nums.push(v);
            }
          }
          if (nums.length === 0) return { ok: false, error: `#VALUE! No numeric values found for ${fn}.` };
          let value = 0;
          if (fn === 'SUM') value = nums.reduce((a, b) => a + b, 0);
          else if (fn === 'AVERAGE') value = Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
          else if (fn === 'MIN') value = Math.min(...nums);
          else if (fn === 'MAX') value = Math.max(...nums);
          else if (fn === 'COUNT') value = nums.length;
          return { ok: true, value, formatted: typeof value === 'number' ? value.toLocaleString() : String(value) };
        }

        if (fn === 'COUNTIF') {
          if (args.length < 2) return { ok: false, error: 'COUNTIF requires (range, criteria).' };
          const vals = expandRange(args[0], rows).flat();
          const count = vals.filter((v) => matchesCriteria(v, args[1])).length;
          return { ok: true, value: count, formatted: count.toLocaleString() };
        }

        if (fn === 'SUMIF') {
          if (args.length < 2) return { ok: false, error: 'SUMIF requires (criteria_range, criteria, [sum_range]).' };
          const critVals = expandRange(args[0], rows).flat();
          const sumVals = args[2] ? expandRange(args[2], rows).flat() : critVals;
          let total = 0;
          for (let i = 0; i < critVals.length; i++) {
            if (matchesCriteria(critVals[i], args[1])) {
              const sv = Number(sumVals[i]);
              if (!Number.isNaN(sv)) total += sv;
            }
          }
          return { ok: true, value: total, formatted: total.toLocaleString() };
        }

        if (fn === 'VLOOKUP') {
          if (args.length < 3) return { ok: false, error: 'VLOOKUP requires (lookup_value, table_range, col_index, [FALSE]).' };
          const needle = String(evalScalarExpr(args[0], rows)).toLowerCase();
          const table = expandRange(args[1], rows);
          const colIdx = Number(evalScalarExpr(args[2], rows));
          if (!Number.isInteger(colIdx) || colIdx < 1 || colIdx > (table[0]?.length ?? 0)) {
            return { ok: false, error: `#REF! Column index ${colIdx} is out of bounds.` };
          }
          const matchedRow = table.find((r) => String(r[0]).toLowerCase() === needle);
          if (!matchedRow) return { ok: false, error: `#N/A Value "${needle}" not found in first column.` };
          const value = matchedRow[colIdx - 1];
          return { ok: true, value, formatted: typeof value === 'number' ? value.toLocaleString() : String(value) };
        }

        if (fn === 'XLOOKUP') {
          if (args.length < 3) return { ok: false, error: 'XLOOKUP requires (lookup_value, lookup_array, return_array, [if_not_found]).' };
          const needle = String(evalScalarExpr(args[0], rows)).toLowerCase();
          const lookupArr = expandRange(args[1], rows).flat();
          const returnArr = expandRange(args[2], rows).flat();
          const idx = lookupArr.findIndex((v) => String(v).toLowerCase() === needle);
          if (idx === -1) {
            if (args[3]) {
              const fallback = evalScalarExpr(args[3], rows);
              return { ok: true, value: fallback, formatted: String(fallback) };
            }
            return { ok: false, error: `#N/A Value "${needle}" not found.` };
          }
          const value = returnArr[idx];
          return { ok: true, value, formatted: typeof value === 'number' ? value.toLocaleString() : String(value) };
        }

        if (fn === 'IF') {
          if (args.length < 3) return { ok: false, error: 'IF requires (condition, value_if_true, value_if_false).' };
          const condMatch = args[0].match(/^(.+?)(>=|<=|<>|!=|=|>|<)(.+)$/);
          if (!condMatch) return { ok: false, error: 'IF condition must compare two values (e.g., C3<F3).' };
          const lhs = evalScalarExpr(condMatch[1], rows);
          const op = condMatch[2];
          const rhs = evalScalarExpr(condMatch[3], rows);
          let pass = false;
          if (typeof lhs === 'number' && typeof rhs === 'number') {
            if (op === '>') pass = lhs > rhs;
            else if (op === '<') pass = lhs < rhs;
            else if (op === '>=') pass = lhs >= rhs;
            else if (op === '<=') pass = lhs <= rhs;
            else if (op === '=') pass = lhs === rhs;
            else pass = lhs !== rhs;
          } else {
            const l = String(lhs).toLowerCase();
            const r = String(rhs).toLowerCase();
            pass = op === '=' ? l === r : l !== r;
          }
          const value = evalScalarExpr(pass ? args[1] : args[2], rows);
          return { ok: true, value, formatted: typeof value === 'number' ? value.toLocaleString() : String(value) };
        }
      }
    }

    // Substitute nested SUM/AVERAGE calls & cell refs inside arithmetic expressions
    let replaced = body.replace(/\b(SUM|AVERAGE|MIN|MAX|COUNT)\(([^()]+)\)/gi, (full) => {
      const r = evaluateExcelFormula(`=${full}`, rows);
      if (!r.ok || typeof r.value !== 'number') throw new Error(r.error ?? 'Nested function error');
      return String(r.value);
    });
    replaced = replaced.replace(/\b([A-G]\d+)\b/gi, (ref) => {
      const v = getCellValue(ref, rows);
      if (typeof v !== 'number') throw new Error(`Cell ${ref} contains text ("${v}"), not a number.`);
      return String(v);
    });

    const numVal = Math.round(evalSafeArithmetic(replaced) * 100) / 100;
    return { ok: true, value: numVal, formatted: numVal.toLocaleString() };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to evaluate Excel formula.',
    };
  }
}

export function checkExcelChallenge(challenge: ExcelChallenge, formula: string): boolean {
  const res = evaluateExcelFormula(formula);
  if (!res.ok || res.value === undefined) return false;
  if (typeof challenge.expectedValue === 'number' && typeof res.value === 'number') {
    const tol = challenge.tolerance ?? 0.01;
    return Math.abs(res.value - challenge.expectedValue) <= tol;
  }
  return String(res.value).trim().toLowerCase() === String(challenge.expectedValue).trim().toLowerCase();
}

// ============================================================================
// 2. LOCAL READ-ONLY SQL OPERATIONS SANDBOX
// ============================================================================

export type SqlRow = Record<string, string | number>;

export const SQL_OPS_TABLES: Record<string, SqlRow[]> = {
  purchase_orders: [
    { po_id: 'PO-4501', supplier: 'Apex Motors', sku: 'SKU-101', qty: 120, unit_cost: 42, status: 'Open', region: 'APAC', lead_days: 14 },
    { po_id: 'PO-4502', supplier: 'Nordic Sensors', sku: 'SKU-102', qty: 200, unit_cost: 18, status: 'Delayed', region: 'EMEA', lead_days: 19 },
    { po_id: 'PO-4503', supplier: 'Vanguard Valves', sku: 'SKU-103', qty: 300, unit_cost: 25, status: 'Received', region: 'NA', lead_days: 8 },
    { po_id: 'PO-4504', supplier: 'Apex Motors', sku: 'SKU-104', qty: 150, unit_cost: 55, status: 'Delayed', region: 'APAC', lead_days: 22 },
    { po_id: 'PO-4505', supplier: 'Nordic Sensors', sku: 'SKU-105', qty: 400, unit_cost: 30, status: 'Open', region: 'EMEA', lead_days: 11 },
    { po_id: 'PO-4506', supplier: 'Vanguard Valves', sku: 'SKU-106', qty: 250, unit_cost: 15, status: 'Received', region: 'NA', lead_days: 6 },
    { po_id: 'PO-4507', supplier: 'Apex Motors', sku: 'SKU-101', qty: 180, unit_cost: 42, status: 'Received', region: 'APAC', lead_days: 13 },
    { po_id: 'PO-4508', supplier: 'Pacific Seals', sku: 'SKU-103', qty: 100, unit_cost: 24, status: 'Delayed', region: 'APAC', lead_days: 26 },
  ],
  inventory: [
    { sku: 'SKU-101', warehouse: 'Chicago_DC', on_hand: 120, safety_stock: 100, category: 'Motors' },
    { sku: 'SKU-102', warehouse: 'Chicago_DC', on_hand: 45, safety_stock: 60, category: 'Sensors' },
    { sku: 'SKU-103', warehouse: 'Dallas_DC', on_hand: 310, safety_stock: 250, category: 'Valves' },
    { sku: 'SKU-104', warehouse: 'Chicago_DC', on_hand: 80, safety_stock: 90, category: 'Motors' },
    { sku: 'SKU-105', warehouse: 'Newark_DC', on_hand: 25, safety_stock: 40, category: 'Sensors' },
    { sku: 'SKU-106', warehouse: 'Dallas_DC', on_hand: 190, safety_stock: 150, category: 'Valves' },
  ],
  shipments: [
    { shipment_id: 'SHP-901', po_id: 'PO-4501', carrier: 'Maersk', mode: 'Ocean', freight_usd: 3400, on_time: 1 },
    { shipment_id: 'SHP-902', po_id: 'PO-4502', carrier: 'DHL Air', mode: 'Air', freight_usd: 5200, on_time: 0 },
    { shipment_id: 'SHP-903', po_id: 'PO-4503', carrier: 'JB Hunt', mode: 'FTL', freight_usd: 1450, on_time: 1 },
    { shipment_id: 'SHP-904', po_id: 'PO-4504', carrier: 'Hapag-Lloyd', mode: 'Ocean', freight_usd: 4100, on_time: 0 },
    { shipment_id: 'SHP-905', po_id: 'PO-4506', carrier: 'Old Dominion', mode: 'LTL', freight_usd: 890, on_time: 1 },
    { shipment_id: 'SHP-906', po_id: 'PO-4507', carrier: 'Maersk', mode: 'Ocean', freight_usd: 3600, on_time: 1 },
  ],
};

export interface SqlEvalResult {
  ok: boolean;
  columns: string[];
  rows: SqlRow[];
  rowCount: number;
  error?: string;
}

export interface SqlChallenge {
  id: string;
  title: string;
  difficulty: 'Core' | 'Intermediate' | 'Hiring Test';
  prompt: string;
  hint: string;
  sampleSolution: string;
  verify: (res: SqlEvalResult) => boolean;
}

export const SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: 'sql-1',
    title: 'Filter Delayed Purchase Orders',
    difficulty: 'Core',
    prompt: 'Select po_id, supplier, and lead_days from purchase_orders where status is "Delayed", ordered by lead_days DESC.',
    hint: "SELECT po_id, supplier, lead_days FROM purchase_orders WHERE status = 'Delayed' ORDER BY lead_days DESC",
    sampleSolution: "SELECT po_id, supplier, lead_days FROM purchase_orders WHERE status = 'Delayed' ORDER BY lead_days DESC",
    verify: (res) =>
      res.ok &&
      res.rows.length === 3 &&
      res.rows[0]?.po_id === 'PO-4508' &&
      res.rows[2]?.po_id === 'PO-4502',
  },
  {
    id: 'sql-2',
    title: 'Find Stockout-Risk SKUs',
    difficulty: 'Core',
    prompt: 'Query inventory to find every SKU where on_hand is strictly less than safety_stock.',
    hint: 'SELECT sku, warehouse, on_hand, safety_stock FROM inventory WHERE on_hand < safety_stock',
    sampleSolution: 'SELECT sku, warehouse, on_hand, safety_stock FROM inventory WHERE on_hand < safety_stock',
    verify: (res) => {
      if (!res.ok || res.rows.length !== 3) return false;
      const skus = res.rows.map((r) => String(r.sku)).sort();
      return skus.join(',') === 'SKU-102,SKU-104,SKU-105';
    },
  },
  {
    id: 'sql-3',
    title: 'Total Ordered Qty by Supplier (GROUP BY)',
    difficulty: 'Intermediate',
    prompt: 'Group purchase_orders by supplier and return supplier + SUM(qty) AS total_qty ordered from highest to lowest.',
    hint: 'SELECT supplier, SUM(qty) AS total_qty FROM purchase_orders GROUP BY supplier ORDER BY total_qty DESC',
    sampleSolution: 'SELECT supplier, SUM(qty) AS total_qty FROM purchase_orders GROUP BY supplier ORDER BY total_qty DESC',
    verify: (res) =>
      res.ok &&
      res.rows.length === 4 &&
      String(res.rows[0]?.supplier) === 'Nordic Sensors' &&
      Number(Object.values(res.rows[0])[1]) === 600,
  },
  {
    id: 'sql-4',
    title: 'JOIN Purchase Orders with Freight Shipments',
    difficulty: 'Hiring Test',
    prompt: 'JOIN purchase_orders and shipments on po_id to return po_id, supplier, carrier, and freight_usd for late shipments (on_time = 0).',
    hint: 'SELECT po_id, supplier, carrier, freight_usd FROM purchase_orders JOIN shipments ON purchase_orders.po_id = shipments.po_id WHERE on_time = 0',
    sampleSolution: 'SELECT po_id, supplier, carrier, freight_usd FROM purchase_orders JOIN shipments ON purchase_orders.po_id = shipments.po_id WHERE on_time = 0',
    verify: (res) =>
      res.ok &&
      res.rows.length === 2 &&
      res.rows.some((r) => String(r.carrier) === 'DHL Air') &&
      res.rows.some((r) => String(r.carrier) === 'Hapag-Lloyd'),
  },
];

function resolveField(row: SqlRow, fieldRef: string): string | number | undefined {
  const clean = fieldRef.trim();
  if (clean in row) return row[clean];
  const dotIdx = clean.indexOf('.');
  if (dotIdx !== -1) {
    const bare = clean.slice(dotIdx + 1);
    if (bare in row) return row[bare];
  }
  const lower = clean.toLowerCase();
  for (const k of Object.keys(row)) {
    if (k.toLowerCase() === lower) return row[k];
  }
  return undefined;
}

function evalWhereClause(row: SqlRow, whereSql: string): boolean {
  const orGroups = whereSql.split(/\s+OR\s+/i);
  return orGroups.some((orPart) => {
    const andParts = orPart.split(/\s+AND\s+/i);
    return andParts.every((cond) => {
      const m = cond.trim().match(/^([\w.]+)\s*(=|!=|<>|>=|<=|>|<|LIKE)\s*(.+)$/i);
      if (!m) return true;
      const lhsVal = resolveField(row, m[1]);
      const op = m[2].toUpperCase();
      const rawRhs = m[3].trim();

      let rhsVal: string | number;
      if ((rawRhs.startsWith("'") && rawRhs.endsWith("'")) || (rawRhs.startsWith('"') && rawRhs.endsWith('"'))) {
        rhsVal = rawRhs.slice(1, -1);
      } else if (!Number.isNaN(Number(rawRhs))) {
        rhsVal = Number(rawRhs);
      } else {
        const colLookup = resolveField(row, rawRhs);
        rhsVal = colLookup !== undefined ? colLookup : rawRhs;
      }

      if (lhsVal === undefined) return false;
      if (op === 'LIKE') {
        const pattern = '^' + String(rhsVal).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$';
        return new RegExp(pattern, 'i').test(String(lhsVal));
      }
      if (typeof lhsVal === 'number' && typeof rhsVal === 'number') {
        if (op === '=') return lhsVal === rhsVal;
        if (op === '!=' || op === '<>') return lhsVal !== rhsVal;
        if (op === '>') return lhsVal > rhsVal;
        if (op === '<') return lhsVal < rhsVal;
        if (op === '>=') return lhsVal >= rhsVal;
        if (op === '<=') return lhsVal <= rhsVal;
      }
      const ls = String(lhsVal).toLowerCase();
      const rs = String(rhsVal).toLowerCase();
      if (op === '=') return ls === rs;
      if (op === '!=' || op === '<>') return ls !== rs;
      return false;
    });
  });
}

function computeAggregate(fn: string, arg: string, groupRows: SqlRow[]): number {
  if (fn === 'COUNT') {
    if (arg === '*') return groupRows.length;
    return groupRows.filter((r) => resolveField(r, arg) !== undefined).length;
  }
  const nums = groupRows
    .map((r) => Number(resolveField(r, arg)))
    .filter((n) => !Number.isNaN(n));
  if (nums.length === 0) return 0;
  if (fn === 'SUM') return Math.round(nums.reduce((a, b) => a + b, 0) * 100) / 100;
  if (fn === 'AVG') return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
  if (fn === 'MIN') return Math.min(...nums);
  if (fn === 'MAX') return Math.max(...nums);
  return 0;
}

export function executeLocalSql(rawSql: string): SqlEvalResult {
  const sql = rawSql.trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
  if (!sql) return { ok: false, columns: [], rows: [], rowCount: 0, error: 'Enter a SELECT query to run.' };

  if (/^\s*(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE|CREATE)\b/i.test(sql)) {
    return {
      ok: false,
      columns: [],
      rows: [],
      rowCount: 0,
      error: 'Read-only sandbox: only SELECT queries are permitted.',
    };
  }

  const mainMatch = sql.match(
    /^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?(?:\s+(?:(INNER|LEFT)\s+)?JOIN\s+(\w+)(?:\s+(?:AS\s+)?(\w+))?\s+ON\s+([\w.]+)\s*=\s*([\w.]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([\w.,\s]+?))?(?:\s+HAVING\s+(.+?))?(?:\s+ORDER\s+BY\s+([\w.]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
  );

  if (!mainMatch) {
    return {
      ok: false,
      columns: [],
      rows: [],
      rowCount: 0,
      error: 'Syntax error. Use: SELECT cols FROM table [JOIN t2 ON a=b] [WHERE ...] [GROUP BY ...] [ORDER BY ... DESC] [LIMIT n]',
    };
  }

  const [
    ,
    selectClause,
    baseTableRaw,
    ,
    joinType,
    joinTableRaw,
    ,
    joinLeft,
    joinRight,
    whereClause,
    groupByClause,
    havingClause,
    orderCol,
    orderDir,
    limitStr,
  ] = mainMatch;

  const baseTableName = baseTableRaw.toLowerCase();
  const baseRows = SQL_OPS_TABLES[baseTableName];
  if (!baseRows) {
    return {
      ok: false,
      columns: [],
      rows: [],
      rowCount: 0,
      error: `Unknown table "${baseTableRaw}". Available tables: purchase_orders, inventory, shipments.`,
    };
  }

  let workingRows: SqlRow[] = baseRows.map((r) => ({ ...r }));

  if (joinTableRaw) {
    const joinTableName = joinTableRaw.toLowerCase();
    const rightRows = SQL_OPS_TABLES[joinTableName];
    if (!rightRows) {
      return {
        ok: false,
        columns: [],
        rows: [],
        rowCount: 0,
        error: `Unknown JOIN table "${joinTableRaw}".`,
      };
    }
    const leftKey = joinLeft.includes('.') ? joinLeft.split('.')[1] : joinLeft;
    const rightKey = joinRight.includes('.') ? joinRight.split('.')[1] : joinRight;
    const joined: SqlRow[] = [];
    for (const lr of workingRows) {
      const matches = rightRows.filter((rr) => String(lr[leftKey]) === String(rr[rightKey]));
      if (matches.length > 0) {
        for (const rr of matches) {
          joined.push({ ...rr, ...lr });
        }
      } else if (joinType?.toUpperCase() === 'LEFT') {
        joined.push({ ...lr });
      }
    }
    workingRows = joined;
  }

  if (whereClause) {
    workingRows = workingRows.filter((r) => evalWhereClause(r, whereClause));
  }

  const selectItems = selectClause.split(',').map((s) => s.trim());
  const hasAggregate = selectItems.some((item) => /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(item));

  let projectedRows: SqlRow[] = [];
  let columns: string[] = [];

  if (groupByClause || hasAggregate) {
    const groupCols = groupByClause ? groupByClause.split(',').map((g) => g.trim()) : [];
    const buckets = new Map<string, SqlRow[]>();

    if (groupCols.length === 0) {
      buckets.set('__all__', workingRows);
    } else {
      for (const row of workingRows) {
        const key = groupCols.map((c) => String(resolveField(row, c) ?? '')).join('|');
        const arr = buckets.get(key) ?? [];
        arr.push(row);
        buckets.set(key, arr);
      }
    }

    for (const groupRows of buckets.values()) {
      const outRow: SqlRow = {};
      for (const item of selectItems) {
        const aliasMatch = item.match(/^(.+?)\s+AS\s+(\w+)$/i);
        const expr = aliasMatch ? aliasMatch[1].trim() : item;
        const aggMatch = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*([\w.*]+)\s*\)$/i);
        if (aggMatch) {
          const fn = aggMatch[1].toUpperCase();
          const arg = aggMatch[2];
          const colName = aliasMatch ? aliasMatch[2] : `${fn.toLowerCase()}_${arg === '*' ? 'all' : arg}`;
          outRow[colName] = computeAggregate(fn, arg, groupRows);
        } else {
          const bare = expr.includes('.') ? expr.split('.')[1] : expr;
          const colName = aliasMatch ? aliasMatch[2] : bare;
          outRow[colName] = resolveField(groupRows[0] ?? {}, expr) ?? '';
        }
      }
      projectedRows.push(outRow);
    }

    if (havingClause) {
      projectedRows = projectedRows.filter((r) => evalWhereClause(r, havingClause));
    }
    columns = projectedRows.length > 0 ? Object.keys(projectedRows[0]) : [];
  } else {
    if (selectItems.length === 1 && selectItems[0] === '*') {
      projectedRows = workingRows;
      columns = workingRows.length > 0 ? Object.keys(workingRows[0]) : Object.keys(baseRows[0]);
    } else {
      projectedRows = workingRows.map((row) => {
        const out: SqlRow = {};
        for (const item of selectItems) {
          const aliasMatch = item.match(/^(.+?)\s+AS\s+(\w+)$/i);
          const expr = aliasMatch ? aliasMatch[1].trim() : item;
          const bare = expr.includes('.') ? expr.split('.')[1] : expr;
          const colName = aliasMatch ? aliasMatch[2] : bare;
          const val = resolveField(row, expr);
          out[colName] = val !== undefined ? val : '';
        }
        return out;
      });
      columns = projectedRows.length > 0
        ? Object.keys(projectedRows[0])
        : selectItems.map((i) => i.replace(/^.+\s+AS\s+/i, '').trim());
    }
  }

  if (orderCol) {
    const dir = orderDir?.toUpperCase() === 'DESC' ? -1 : 1;
    projectedRows.sort((a, b) => {
      const av = resolveField(a, orderCol);
      const bv = resolveField(b, orderCol);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });
  }

  if (limitStr) {
    projectedRows = projectedRows.slice(0, Number(limitStr));
  }

  return {
    ok: true,
    columns,
    rows: projectedRows,
    rowCount: projectedRows.length,
  };
}

// ============================================================================
// 3. EXECUTIVE ESCALATION EMAIL RUBRIC GRADER
// ============================================================================

export interface EscalationRubricResult {
  score: number;
  grade: 'Executive-Ready' | 'Clear & Actionable' | 'Needs Tightening';
  sentenceCount: number;
  wordCount: number;
  checks: { label: string; passed: boolean; tip: string }[];
}

export function gradeEscalationEmail(draft: string): EscalationRubricResult {
  const cleaned = draft.trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = cleaned
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);
  const sentenceCount = sentences.length;

  const hasBrevity = sentenceCount >= 2 && sentenceCount <= 5 && wordCount >= 30 && wordCount <= 145;
  const hasRootCauseImpact =
    /(\d+|%|\$|otif|delay|shortage|hold|customs|stockout|risk|variance|container|carrier|order|sku|po\b|demurrage|late)/i.test(
      cleaned
    );
  const hasConcreteAction =
    /(rerout|expedit|split|contact|escalat|allocat|book|amend|hold|releas|verif|confirm|propos|switch|authoriz|dispatch|mitigat|shift|resolv)/i.test(
      cleaned
    );
  const hasEtaOrAsk =
    /(eta|by\s+\d|today|tomorrow|pm\b|am\b|hours?|update|next\s+step|approv|sign-off|confirm|align|decision|eod)/i.test(
      cleaned
    );

  const checks = [
    {
      label: 'Executive Brevity (2–5 crisp sentences, 30–145 words)',
      passed: hasBrevity,
      tip: 'VP-level escalations fit in 3–4 tight sentences: Situation/Impact, Action Taken, and Next Update/Ask.',
    },
    {
      label: 'Quantified Operational Impact & Root Cause',
      passed: hasRootCauseImpact,
      tip: 'Include concrete numbers (units, $, days delayed, OTIF %, or PO/container ID) so leaders see the magnitude.',
    },
    {
      label: 'Proactive Mitigation Action Already Underway',
      passed: hasConcreteAction,
      tip: 'State what you have already initiated (e.g., split-shipping, expediting, broker amendment, carrier re-tender).',
    },
    {
      label: 'Explicit ETA, Decision Ask, or Next Checkpoint',
      passed: hasEtaOrAsk,
      tip: 'Always close with a concrete timestamp (e.g., "Next update by 2:00 PM") or the exact approval you need.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const grade =
    score >= 90
      ? 'Executive-Ready'
      : score >= 70
        ? 'Clear & Actionable'
        : 'Needs Tightening';

  return { score, grade, sentenceCount, wordCount, checks };
}

// ============================================================================
// 4. SPACED-REPETITION WEAK-SPOT REVIEW QUEUE
// ============================================================================

export interface WeakSpotItem {
  id: string;
  priority: 'high' | 'medium';
  category: string;
  title: string;
  reason: string;
  targetModule: ModuleId;
  actionLabel: string;
  scenarioId?: string;
  labTab?: 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql';
  sapTab?: 'workflows' | 'flashcards' | 'tickets';
}

export function buildWeakSpotQueue(progress: UserProgressState): WeakSpotItem[] {
  const queue: WeakSpotItem[] = [];

  // 1. Low-scoring scenarios (< 85%) come first for spaced-repetition retry
  const lowScenarios = ALL_SCENARIOS.filter((s) => {
    const rec = progress.completedScenarios[s.id];
    return rec && rec.score < 85;
  }).sort((a, b) => (progress.completedScenarios[a.id]?.score ?? 0) - (progress.completedScenarios[b.id]?.score ?? 0));

  for (const s of lowScenarios.slice(0, 2)) {
    const rec = progress.completedScenarios[s.id];
    queue.push({
      id: `ws-scn-${s.id}`,
      priority: 'high',
      category: 'Crisis Retry',
      title: `#${s.number} ${s.title}`,
      reason: `Previous score ${rec.score}% — retry to reach Director-Ready (85%+).`,
      targetModule: 'scenarios',
      actionLabel: 'Retry Scenario',
      scenarioId: s.id,
    });
  }

  // 2. Unresolved SAP error tickets
  const openTickets = SAP_ERROR_TICKETS.filter((t) => !progress.sapTicketsResolved[t.id]);
  if (openTickets.length > 0) {
    const t = openTickets[0];
    queue.push({
      id: `ws-sap-${t.id}`,
      priority: 'high',
      category: 'SAP S/4HANA Ticket',
      title: `${t.ticketNumber}: ${t.errorCode}`,
      reason: `Unresolved ${t.module} error ticket in ${t.tcode}.`,
      targetModule: 'sap',
      actionLabel: 'Resolve Ticket',
      sapTab: 'tickets',
    });
  }

  // 3. Unpassed Trade Document Drills
  const missedDrills = TRADE_DOC_DRILLS.filter((d) => !progress.completedTradeDrills[d.id]);
  if (missedDrills.length > 0) {
    queue.push({
      id: `ws-drill-${missedDrills[0].id}`,
      priority: 'medium',
      category: 'Trade Compliance',
      title: missedDrills[0].title,
      reason: `${missedDrills.length} of ${TRADE_DOC_DRILLS.length} Customs Redline audits still open.`,
      targetModule: 'labs',
      actionLabel: 'Redline Doc',
      labTab: 'trade',
    });
  }

  // 4. Unpassed Formula Quizzes
  const missedQuiz = FORMULA_QUIZZES.find((q) => !progress.completedFormulaQuizzes[q.id]);
  if (missedQuiz) {
    queue.push({
      id: `ws-quiz-${missedQuiz.id}`,
      priority: 'medium',
      category: 'Operations Math',
      title: `${missedQuiz.formulaUsed}`,
      reason: `Master this ${missedQuiz.labId} calculation drill to boost quantitative readiness.`,
      targetModule: 'labs',
      actionLabel: 'Open Formula Lab',
      labTab: missedQuiz.labId,
    });
  }

  // 5. Low-scoring interview questions (< 80%)
  const allQuestions = INTERVIEW_ROLES.flatMap((r) =>
    r.questions.map((q) => ({ roleTitle: r.title, q }))
  );
  const weakInterview = allQuestions.find(({ q }) => {
    const sc = progress.interviewScores[q.id];
    return sc !== undefined && sc < 80;
  });
  if (weakInterview) {
    queue.push({
      id: `ws-int-${weakInterview.q.id}`,
      priority: 'high',
      category: 'Interview Coaching',
      title: `${weakInterview.roleTitle}: ${weakInterview.q.type}`,
      reason: `Scored ${progress.interviewScores[weakInterview.q.id]}% — practice a tighter STAR answer.`,
      targetModule: 'interviews',
      actionLabel: 'Practice Answer',
    });
  }

  // 6. If user hasn't started scenarios yet, recommend Scenario #1
  if (Object.keys(progress.completedScenarios).length === 0 && ALL_SCENARIOS.length > 0) {
    const first = ALL_SCENARIOS[0];
    queue.push({
      id: `ws-first-scn`,
      priority: 'medium',
      category: 'First Simulation',
      title: `#${first.number} ${first.title}`,
      reason: 'Complete your first branching logistics crisis to unlock the First Crisis Resolved badge.',
      targetModule: 'scenarios',
      actionLabel: 'Launch Sim',
      scenarioId: first.id,
    });
  }

  // 7. Always offer Excel & SQL Ops Lab if queue has room
  if (queue.length < 4) {
    queue.push({
      id: 'ws-excel-sql',
      priority: 'medium',
      category: 'Hiring Test Prep',
      title: 'Excel & SQL Supply Chain Ops Lab',
      reason: 'Practice live VLOOKUP, SUMIF, XLOOKUP, and SQL JOINs commonly tested in ops interviews.',
      targetModule: 'labs',
      actionLabel: 'Open Ops Lab',
      labTab: 'excel_sql',
    });
  }

  return queue.slice(0, 5);
}

// ============================================================================
// 5. ZERO-COST DEVICE TRANSFER SYNC CODE (LSPRO1:...)
// ============================================================================

const SYNC_PREFIX = 'LSPRO1:';

export function encodeSyncCode(progress: UserProgressState): string {
  const json = JSON.stringify(progress);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${SYNC_PREFIX}${base64}`;
}

export function decodeSyncCode(rawCode: string): UserProgressState | null {
  try {
    const trimmed = rawCode.trim();
    if (!trimmed.startsWith(SYNC_PREFIX)) return null;
    const payload = trimmed.slice(SYNC_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (payload.length % 4)) % 4;
    const padded = payload + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return parseBackupJson(json);
  } catch {
    return null;
  }
}
