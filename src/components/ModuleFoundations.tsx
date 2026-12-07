import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  Users,
} from 'lucide-react';
import { COORDINATOR_DAILY_SCHEDULE, SUPPLY_CHAIN_STAGES } from '../data/foundations';
import { GLOSSARY_ENTRIES } from '../data/glossary';
import { useApp } from '../context/AppContext';
import { GlossaryTerm } from './GlossaryTerm';
import {
  AnimatedTabs,
  SPRING_BOUNCY,
  StaggerGroup,
  StaggerItem,
  TabPanelTransition,
} from './MotionPrimitives';
import { getStageSceneKey, VisualSceneBanner } from './SupplyChainVisuals';
import type { GlossaryEntry } from '../types';

const GLOSSARY_CATEGORIES: ('All' | GlossaryEntry['category'])[] = [
  'All',
  'Metrics & KPIs',
  'Inventory',
  'Transportation',
  'Global Trade',
  'Documents',
  'Warehousing',
  'Procurement',
  'SAP S/4HANA',
];

export function ModuleFoundations() {
  const {
    progress,
    foundationsTab: activeTab,
    setFoundationsTab: setActiveTab,
    markFoundationStageVisited,
    toggleGlossaryBookmark,
    sessionResume,
    updateModuleWorkspace,
    setLastActivity,
  } = useApp();
  const [selectedStageId, setSelectedStageId] = useState<string>(() => {
    const saved = sessionResume.foundations.selectedStageId;
    return SUPPLY_CHAIN_STAGES.some((s) => s.id === saved) ? saved : SUPPLY_CHAIN_STAGES[0].id;
  });

  // Glossary state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | GlossaryEntry['category']>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const selectedStage =
    SUPPLY_CHAIN_STAGES.find((s) => s.id === selectedStageId) ?? SUPPLY_CHAIN_STAGES[0];

  useEffect(() => {
    updateModuleWorkspace('foundations', { tab: activeTab, selectedStageId });
    const visitedCount = progress.foundationsVisitedStages.length;
    if (activeTab === 'flow') {
      setLastActivity({
        module: 'foundations',
        moduleBadge: 'Module 0 · Foundations',
        title: `Stage ${selectedStage.order}: ${selectedStage.title}`,
        detail: `${visitedCount}/${SUPPLY_CHAIN_STAGES.length} stages explored`,
        inProgress: visitedCount < SUPPLY_CHAIN_STAGES.length,
      });
    } else if (activeTab === 'schedule') {
      setLastActivity({
        module: 'foundations',
        moduleBadge: 'Module 0 · Foundations',
        title: 'Coordinator 8AM–5PM Routine',
        detail: 'Daily operations timeline walkthrough',
        inProgress: true,
      });
    } else {
      setLastActivity({
        module: 'foundations',
        moduleBadge: 'Module 0 · Foundations',
        title: 'Supply Chain & SAP Glossary',
        detail: `${progress.glossaryBookmarked.length} terms bookmarked`,
        inProgress: false,
      });
    }
  }, [
    activeTab,
    selectedStageId,
    selectedStage.order,
    selectedStage.title,
    progress.foundationsVisitedStages.length,
    progress.glossaryBookmarked.length,
    updateModuleWorkspace,
    setLastActivity,
  ]);

  const handleSelectStage = (stageId: string) => {
    setSelectedStageId(stageId);
    markFoundationStageVisited(stageId);
  };

  const filteredGlossary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (selectedCategory !== 'All' && entry.category !== selectedCategory) return false;
      if (onlyBookmarked && !progress.glossaryBookmarked.includes(entry.id)) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.fullName.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, onlyBookmarked, progress.glossaryBookmarked]);

  return (
    <div className="space-y-6">
      {/* Header + Segmented View Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700 dark:text-teal-300">
            Module 0 · Start From Scratch
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Day-1 Supply Chain Foundations Bootcamp
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Understand how physical goods, shipping documents, and ERP transactions move end-to-end before tackling crises.
          </p>
        </div>

        <AnimatedTabs
          layoutId="foundations-tabs"
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'flow', label: `End-to-End Flow (${progress.foundationsVisitedStages.length}/5)` },
            { id: 'schedule', label: '8:00 AM–5:00 PM Day' },
            { id: 'glossary', label: `Pocket Glossary (${GLOSSARY_ENTRIES.length})` },
          ]}
        />
      </div>

      <TabPanelTransition panelKey={activeTab}>
      {/* TAB 1: Interactive 5-Stage End-to-End Supply Chain Flow */}
      {activeTab === 'flow' && (
        <div className="space-y-6">
          {/* Interactive Visual Pipeline */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Interactive Supply Chain Flow — Click Each Stage to Inspect Documents & Roles
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Explore all 5 stages to earn +100 XP
              </span>
            </div>

            <StaggerGroup className="grid gap-3 md:grid-cols-5" stagger={0.04}>
              {SUPPLY_CHAIN_STAGES.map((stage, idx) => {
                const isSelected = stage.id === selectedStage.id;
                const visited = progress.foundationsVisitedStages.includes(stage.id);
                return (
                  <StaggerItem key={stage.id} className="relative flex items-center">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={SPRING_BOUNCY}
                      onClick={() => handleSelectStage(stage.id)}
                      aria-pressed={isSelected}
                      className={`flex w-full flex-col justify-between rounded-xl border p-3.5 text-left transition-colors ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 shadow-xs dark:border-teal-400 dark:bg-teal-950/45'
                          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-[#243B3F] dark:bg-[#152528] dark:hover:border-teal-500/40 dark:hover:bg-[#192D30]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-xs font-bold ${
                            isSelected
                              ? 'text-indigo-700 dark:text-teal-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          STAGE 0{stage.order}
                        </span>
                        {visited && (
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                            aria-label="Visited"
                          />
                        )}
                      </div>
                      <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                        {stage.shortLabel}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {stage.documentsOut.slice(0, 3).join(' · ')}
                      </div>
                    </motion.button>
                    {idx < SUPPLY_CHAIN_STAGES.length - 1 && (
                      <ArrowRight
                        className="mx-1 hidden h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600 md:block"
                        aria-hidden="true"
                      />
                    )}
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>

          {/* Selected Stage Deep-Dive Panel with Visual Scene Illustration */}
          <TabPanelTransition panelKey={selectedStage.id}>
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="p-4 pb-0">
              <VisualSceneBanner
                sceneKey={getStageSceneKey(selectedStage.id)}
                eyebrow={`Stage ${selectedStage.order} of 5 · Physical & Document Handoff`}
                title={selectedStage.title}
                subtitle={selectedStage.summary}
                heightClass="h-48 sm:h-56"
              >
                <button
                  type="button"
                  onClick={() => {
                    markFoundationStageVisited(selectedStage.id);
                    const nextIdx = selectedStage.order % SUPPLY_CHAIN_STAGES.length;
                    handleSelectStage(SUPPLY_CHAIN_STAGES[nextIdx].id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-sm hover:bg-white whitespace-nowrap shrink-0 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  Next Stage
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </VisualSceneBanner>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              {/* Left Column: Actors & Key Documents */}
              <div className="space-y-5">
                <div>
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Users className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    Who Works Here
                  </h4>
                  <p className="mt-2 text-sm text-slate-800 dark:text-slate-200">
                    {selectedStage.actors.join(' · ')}
                  </p>
                </div>

                <div>
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    Documents Moving at This Step (Click to Inspect)
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm">
                    {selectedStage.documentsOut.map((doc) => (
                      <span
                        key={doc}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-[#2A4448] dark:bg-[#17282B]"
                      >
                        <GlossaryTerm term={doc} />
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    KPIs Measured Here
                  </h4>
                  <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {selectedStage.keyMetrics.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Right Column: Coordinator Actions & Common Failures */}
              <div className="space-y-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#243B3F] dark:bg-[#152528]">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    What an Entry-Level Coordinator Actually Does Here
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {selectedStage.coordinatorActions.map((act) => (
                      <li key={act} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-800/60 dark:bg-amber-950/35">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Most Common Day-1 Pitfalls
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-950 dark:text-amber-100/90">
                    {selectedStage.commonFailures.map((fail) => (
                      <li key={fail}>• {fail}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          </TabPanelTransition>
        </div>
      )}

      {/* TAB 2: 8:00 AM - 5:00 PM Entry-Level Coordinator Daily Schedule */}
      {activeTab === 'schedule' && (
        <div className="surface-card rounded-2xl p-6">
          <div className="border-b border-slate-100 pb-4 dark:border-[#213538]">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              A Realistic 8:00 AM – 5:00 PM Day as a Junior Logistics Coordinator
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Wondering what you actually do once you sit down at your desk on Day 1? Here is the exact rhythm of a high-performing supply chain coordinator.
            </p>
          </div>

          {/* Visual Shift Rhythm Ribbon */}
          <StaggerGroup
            className="mt-5 grid gap-2 sm:grid-cols-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-[#243B3F] dark:bg-[#0E1A1C]"
            stagger={0.05}
          >
            <StaggerItem className="rounded-lg bg-white border border-slate-200/70 p-3 dark:border-[#243B3F] dark:bg-[#152528]">
              <p className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400">
                08:00 – 10:00 AM
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">
                Morning Exception Triage
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Overnight alerts, MD04 scan & 15-min stand-up
              </p>
            </StaggerItem>
            <StaggerItem className="rounded-lg bg-white border border-slate-200/70 p-3 dark:border-[#243B3F] dark:bg-[#152528]">
              <p className="font-mono text-[11px] font-bold text-indigo-700 dark:text-teal-300">
                10:00 AM – 03:00 PM
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">
                Core Execution & Customs
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Order release, drayage LFD & 3-way match
              </p>
            </StaggerItem>
            <StaggerItem className="rounded-lg bg-white border border-slate-200/70 p-3 dark:border-[#243B3F] dark:bg-[#152528]">
              <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                03:30 – 05:00 PM
              </p>
              <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">
                Carrier Cutoff & Closeout
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                VL06O PGI sweep, VF01 billing & OTIF log
              </p>
            </StaggerItem>
          </StaggerGroup>

          <StaggerGroup
            className="mt-5 divide-y divide-slate-100 dark:divide-[#213538]"
            stagger={0.035}
          >
            {COORDINATOR_DAILY_SCHEDULE.map((slot) => (
              <StaggerItem
                key={slot.id}
                className="grid gap-4 py-4 md:grid-cols-12 md:items-start"
              >
                <div className="md:col-span-2">
                  <div className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-700 dark:text-teal-300 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {slot.time}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{slot.system}</p>
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {slot.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {slot.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>Key terms:</span>
                    {slot.glossaryTerms.map((term, idx) => (
                      <React.Fragment key={term}>
                        <GlossaryTerm term={term} />
                        {idx < slot.glossaryTerms.length - 1 && <span aria-hidden="true">·</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#243B3F] dark:bg-[#152528]">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Key Deliverable
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
                    {slot.deliverable}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      )}

      {/* TAB 3: Searchable 85+ Term Pocket Glossary */}
      {activeTab === 'glossary' && (
        <div className="space-y-5">
          {/* Search & Category Controls */}
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <label htmlFor="glossary-search-input" className="sr-only">
                  Search glossary terms or SAP T-codes
                </label>
                <input
                  id="glossary-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search terms, acronyms, or SAP T-codes (e.g., MIGO, OTIF, CIF, D&D, ATP)..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#2C464B] dark:bg-[#0D1A1C] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  onlyBookmarked
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A4448] dark:bg-[#17282B] dark:text-slate-200 dark:hover:bg-[#1E3337]'
                }`}
              >
                <BookmarkCheck className="h-4 w-4" />
                Saved Deck ({progress.glossaryBookmarked.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GLOSSARY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white dark:bg-teal-600 dark:text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-[#17282B] dark:text-slate-300 dark:hover:bg-[#1F3438] dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing{' '}
              <strong className="text-slate-900 dark:text-white tabular-nums">
                {filteredGlossary.length}
              </strong>{' '}
              of {GLOSSARY_ENTRIES.length} real-world supply chain & SAP terms
            </span>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No glossary terms match your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setOnlyBookmarked(false);
                }}
                className="mt-3 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredGlossary.map((entry) => {
                const saved = progress.glossaryBookmarked.includes(entry.id);
                return (
                  <motion.article
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="surface-card-interactive flex flex-col justify-between rounded-xl p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {entry.category}
                          </p>
                          <h4 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                            <span className="font-mono text-indigo-700 dark:text-teal-300">
                              {entry.term}
                            </span>{' '}
                            <span className="font-normal text-slate-400 dark:text-slate-500">·</span>{' '}
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                              {entry.fullName}
                            </span>
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleGlossaryBookmark(entry.id)}
                          aria-label={saved ? `Remove ${entry.term} bookmark` : `Bookmark ${entry.term}`}
                          className={`rounded-lg p-1.5 transition-colors ${
                            saved
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-[#1B2F33] dark:hover:text-slate-200'
                          }`}
                        >
                          {saved ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {entry.definition}
                      </p>

                      <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs dark:border-[#213538]">
                        <p className="text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            Why it matters:{' '}
                          </span>
                          {entry.whyItMatters}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-indigo-700 dark:text-teal-300">
                            Job example:{' '}
                          </span>
                          {entry.example}
                        </p>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      )}
      </TabPanelTransition>
    </div>
  );
}
