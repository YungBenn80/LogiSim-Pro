import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  Flame,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { ALL_SCENARIOS } from '../data/scenarios';
import { SAP_TRACKS } from '../data/sapLab';
import type { ModuleId } from '../types';

interface PaletteItem {
  id: string;
  group: 'Module' | 'Crisis Scenario' | 'SAP Transaction' | 'Formula Lab' | 'Glossary';
  title: string;
  subtitle: string;
  keywords: string;
  run: () => void;
}

export function CommandPaletteModal() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveModule,
    setPendingScenarioId,
    setPendingLabTab,
    setPendingSapTab,
    openGlossaryByTerm,
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandPaletteOpen]);

  const allItems: PaletteItem[] = useMemo(() => {
    const items: PaletteItem[] = [];

    const moduleLinks: { id: ModuleId; title: string; subtitle: string }[] = [
      { id: 'dashboard', title: 'Dashboard & Readiness', subtitle: 'Overview, badges, and weak-spot review queue' },
      { id: 'foundations', title: 'Module 0 · Day-1 Foundations', subtitle: '5-stage flow, daily schedule & 85-term glossary' },
      { id: 'labs', title: 'Module A · Formula, Trade & Excel/SQL Labs', subtitle: 'EOQ, Incoterms, visual redlining, Excel & SQL' },
      { id: 'scenarios', title: 'Module B · Crisis Sim & Morning Shift Inbox', subtitle: '20 branching scenarios + 10-min shift triage' },
      { id: 'erp', title: 'Module C · ERP Order Desk & CSV Triage', subtitle: 'Live order release holds and messy SKU data cleaning' },
      { id: 'sap', title: 'Module D · SAP S/4HANA Lab', subtitle: 'MM, SD, EWM, TM workflows, OK-Code bar & Exam Mode' },
      { id: 'interviews', title: 'Module E · Mock Interview Center', subtitle: 'STAR coach, 90s timer & free voice dictation' },
      { id: 'readiness', title: 'Module F · 30-Day Roadmap & Sync', subtitle: 'Career checklist, export summary & sync code' },
    ];

    for (const m of moduleLinks) {
      items.push({
        id: `mod-${m.id}`,
        group: 'Module',
        title: m.title,
        subtitle: m.subtitle,
        keywords: `${m.title} ${m.subtitle}`,
        run: () => setActiveModule(m.id),
      });
    }

    const labShortcuts: {
      tab: 'inventory' | 'freight' | 'trade' | 'warehouse' | 'procurement' | 'excel_sql';
      title: string;
      subtitle: string;
      keywords: string;
    }[] = [
      { tab: 'inventory', title: 'Inventory Control Lab (EOQ, ROP, Safety Stock)', subtitle: 'Module A · Lab 1', keywords: 'eoq rop safety stock abc xyz turnover forecast' },
      { tab: 'freight', title: 'Freight & Container Load Lab (CBM, Chargeable Wt)', subtitle: 'Module A · Lab 2', keywords: 'freight container cbm volumetric chargeable weight' },
      { tab: 'trade', title: 'Incoterms® 2020 & Visual Document Redlining', subtitle: 'Module A · Lab 3', keywords: 'incoterms cif fob ddp customs redline invoice bol' },
      { tab: 'warehouse', title: 'Warehousing & OTIF Lab', subtitle: 'Module A · Lab 4', keywords: 'warehouse otif dock to stock picking slotting' },
      { tab: 'procurement', title: 'Procurement TCO & Bullwhip Simulator', subtitle: 'Module A · Lab 5', keywords: 'procurement tco make buy bullwhip supplier' },
      { tab: 'excel_sql', title: 'Excel Formulas (VLOOKUP/SUMIF) & SQL Ops Lab', subtitle: 'Module A · Lab 6', keywords: 'excel sql vlookup xlookup sumif query database join' },
    ];

    for (const l of labShortcuts) {
      items.push({
        id: `lab-${l.tab}`,
        group: 'Formula Lab',
        title: l.title,
        subtitle: l.subtitle,
        keywords: `${l.title} ${l.subtitle} ${l.keywords}`,
        run: () => {
          setPendingLabTab(l.tab);
          setActiveModule('labs');
        },
      });
    }

    for (const scn of ALL_SCENARIOS) {
      items.push({
        id: `scn-${scn.id}`,
        group: 'Crisis Scenario',
        title: `#${String(scn.number).padStart(2, '0')} ${scn.title}`,
        subtitle: `${scn.difficulty} · ${scn.domain}`,
        keywords: `${scn.title} ${scn.domain} ${scn.summary} ${scn.glossaryTerms.join(' ')}`,
        run: () => {
          setPendingScenarioId(scn.id);
          setActiveModule('scenarios');
        },
      });
    }

    for (const track of SAP_TRACKS) {
      for (const st of track.steps) {
        items.push({
          id: `sap-${st.id}`,
          group: 'SAP Transaction',
          title: `${st.tcode} — ${st.title}`,
          subtitle: `${track.name} · ${st.fioriApp}`,
          keywords: `${st.tcode} ${st.title} ${track.name} ${st.fioriApp} sap`,
          run: () => {
            setPendingSapTab('workflows');
            setActiveModule('sap');
          },
        });
      }
    }

    for (const entry of GLOSSARY_ENTRIES) {
      items.push({
        id: `glo-${entry.id}`,
        group: 'Glossary',
        title: `${entry.term} (${entry.fullName})`,
        subtitle: `${entry.category} · ${entry.definition.slice(0, 80)}`,
        keywords: `${entry.term} ${entry.fullName} ${entry.category} ${entry.definition}`,
        run: () => openGlossaryByTerm(entry.term),
      });
    }

    return items;
  }, [setActiveModule, setPendingScenarioId, setPendingLabTab, setPendingSapTab, openGlossaryByTerm]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const terms = q.split(/\s+/).filter(Boolean);
    return allItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!commandPaletteOpen) return null;

  const executeItem = (item: PaletteItem) => {
    setCommandPaletteOpen(false);
    item.run();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      executeItem(filtered[activeIdx]);
    }
  };

  const iconForGroup = (group: PaletteItem['group']) => {
    switch (group) {
      case 'Module':
        return <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400" />;
      case 'Crisis Scenario':
        return <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'SAP Transaction':
        return <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
      case 'Formula Lab':
        return <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      default:
        return <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-xs p-4 pt-16 sm:pt-24"
      onClick={() => setCommandPaletteOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to any SAP T-Code (MIGO, VA01), glossary term (CIF, OTIF), Excel/SQL lab, or crisis scenario..."
            aria-label="Search modules, scenarios, SAP T-codes, and glossary"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matches found for &ldquo;{query}&rdquo;. Try searching &ldquo;MIGO&rdquo;, &ldquo;EOQ&rdquo;, &ldquo;SQL&rdquo;, or &ldquo;CIF&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-50 dark:bg-teal-950/50 text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0">{iconForGroup(item.group)}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.group} · {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                      selected ? 'opacity-100 text-teal-600 dark:text-teal-400' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>140+ Instant Offline Jumps</span>
        </div>
      </div>
    </div>
  );
}
