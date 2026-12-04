import type { CompetencyKey, RoadmapTask } from '../types';

export const COMPETENCY_META: Record<
  CompetencyKey,
  { label: string; shortLabel: string; description: string }
> = {
  foundations: {
    label: 'Day-1 Foundations & Terminology',
    shortLabel: 'Foundations',
    description: 'End-to-end physical & document flow, coordinator daily cadence, and 80+ industry terms.',
  },
  inventory: {
    label: 'Inventory Control & Planning',
    shortLabel: 'Inventory',
    description: 'EOQ, Reorder Point, Safety Stock variability, ABC-XYZ segmentation, DOS & Bullwhip.',
  },
  transportation: {
    label: 'Transportation & Freight Ops',
    shortLabel: 'Transportation',
    description: 'LTL/FTL/FCL/LCL, Dim Weight, container cube/weight loading, D&D, and carrier disruption.',
  },
  warehousing: {
    label: 'Warehousing, WMS & Fulfillment',
    shortLabel: 'Warehousing',
    description: 'OTIF root-cause analysis, Wave/Batch picking, Dock-to-Stock, slotting, cycle counts, recalls.',
  },
  procurement: {
    label: 'Procurement, TCO & Sourcing',
    shortLabel: 'Procurement',
    description: 'Total Cost of Ownership, Should-Cost negotiation, RFP normalization, Make-vs-Buy, CAPA.',
  },
  globalTrade: {
    label: 'Global Trade, Incoterms & Customs',
    shortLabel: 'Global Trade',
    description: 'All 11 Incoterms® 2020, landed duty/VAT math, CI/PL/BoL audits, Hazmat DG, FTZs.',
  },
  analytics: {
    label: 'Analytics, Data Triage & S&OP',
    shortLabel: 'Analytics & S&OP',
    description: 'Order exception triage, messy CSV cleaning, S&OP executive alignment, budget variance bridges.',
  },
  sap: {
    label: 'SAP S/4HANA Logistics (MM/SD/EWM/TM)',
    shortLabel: 'SAP S/4HANA',
    description: 'Procure-to-Pay (ME51N–MIRO), Order-to-Cash (VA01–VF01), EWM Waves/PI01, TM & error tickets.',
  },
};

export const ROADMAP_30_DAYS: RoadmapTask[] = [
  // Week 1: Zero-to-Literate Foundations & Core Math
  { day: 1, week: 1, title: 'Walk All 5 End-to-End Supply Chain Stages', competency: 'foundations', moduleTarget: 'foundations', durationMins: 20, description: 'Trace documents (PO, CI, PL, BoL, ASN, POD) from Supplier to Customer.' },
  { day: 2, week: 1, title: 'Study the 8:00 AM–5:00 PM Coordinator Schedule & Glossary', competency: 'foundations', moduleTarget: 'foundations', durationMins: 20, description: 'Bookmark 10 core acronyms (OTIF, D&D, LTL, ATP, MIGO, VL01N).' },
  { day: 3, week: 1, title: 'Master EOQ, ROP & Safety Stock Calculator', competency: 'inventory', moduleTarget: 'labs', durationMins: 25, description: 'Run sensitivity tests in Inventory Lab and pass all 3 Inventory Quizzes.' },
  { day: 4, week: 1, title: 'Run Dimensional Weight & Container Load Visualizer', competency: 'transportation', moduleTarget: 'labs', durationMins: 25, description: 'Compare 20ft vs 40ft HC weigh-out vs cube-out and pass Freight Quizzes.' },
  { day: 5, week: 1, title: 'Master All 11 Incoterms® 2020 & Landed Cost Math', competency: 'globalTrade', moduleTarget: 'labs', durationMins: 25, description: 'Inspect CIF vs DDP risk/cost bars and complete all 3 Trade Doc Error Drills.' },
  { day: 6, week: 1, title: 'Complete Warehouse OTIF & Procurement TCO Labs', competency: 'warehousing', moduleTarget: 'labs', durationMins: 25, description: 'Simulate Bullwhip Effect, Make-vs-Buy, and pass Warehouse & Procurement Quizzes.' },
  { day: 7, week: 1, title: 'Week 1 Checkpoint: Beginner Crisis #1 & #2', competency: 'transportation', moduleTarget: 'scenarios', durationMins: 20, description: 'Beat Ocean Freight Disruption (#1) and Customs Hold (#2).' },

  // Week 2: Daily Operations, ERP Queues & Beginner Crises
  { day: 8, week: 2, title: 'Audit Orders 1–10 in ERP Order-to-Cash Queue', competency: 'analytics', moduleTarget: 'erp', durationMins: 20, description: 'Spot invalid Incoterms, missing HS codes, cube overflows, and credit holds.' },
  { day: 9, week: 2, title: 'Audit Orders 11–20 in ERP Order-to-Cash Queue', competency: 'analytics', moduleTarget: 'erp', durationMins: 20, description: 'Achieve 90%+ release/hold accuracy across all 20 simulated customer orders.' },
  { day: 10, week: 2, title: 'Complete the CSV Supply Chain Data Triage Lab', competency: 'inventory', moduleTarget: 'erp', durationMins: 25, description: 'Clean duplicate SKUs, negative lead times, outliers, and compute clean ABC + Safety Stock.' },
  { day: 11, week: 2, title: 'Crisis Sim: Warehouse Peak (#4) & Cycle Count (#9)', competency: 'warehousing', moduleTarget: 'scenarios', durationMins: 20, description: 'Practice Wave Picking, cross-docking, and transaction tracing before write-offs.' },
  { day: 12, week: 2, title: 'Crisis Sim: Carrier Strike (#7) & Labor Crisis (#19)', competency: 'transportation', moduleTarget: 'scenarios', durationMins: 20, description: 'Pool LTL into multi-stop FTL milk-runs and prioritize LFD detention safely.' },
  { day: 13, week: 2, title: 'Crisis Sim: Supplier Quality (#3) & Bullwhip Promo (#6)', competency: 'procurement', moduleTarget: 'scenarios', durationMins: 20, description: 'Contain defects with chargebacks/CAPA and rebalance inter-DC inventory.' },
  { day: 14, week: 2, title: 'Week 2 Review: Re-test Missed Quizzes & Glossary', competency: 'foundations', moduleTarget: 'foundations', durationMins: 15, description: 'Review bookmarked glossary terms and verify Readiness Score > 40%.' },

  // Week 3: SAP S/4HANA Logistics Mastery
  { day: 15, week: 3, title: 'SAP MM Procure-to-Pay Lab (ME51N → MIRO)', competency: 'sap', moduleTarget: 'sap', durationMins: 25, description: 'Complete every transaction in the MM workflow and review Unrestricted vs QA stock.' },
  { day: 16, week: 3, title: 'SAP SD Order-to-Cash Lab (VA01 → VF01)', competency: 'sap', moduleTarget: 'sap', durationMins: 25, description: 'Execute Sales Order, ATP check, VL01N, Pick/PGI (VL02N), and VF01 Billing.' },
  { day: 17, week: 3, title: 'SAP EWM Execution Lab (HU, Waves, PI01)', competency: 'sap', moduleTarget: 'sap', durationMins: 20, description: 'Master Golden Zone slotting, carrier cutoff waves, and physical inventory recounts.' },
  { day: 18, week: 3, title: 'SAP TM Transportation Lab (FU, Tendering, FSD)', competency: 'sap', moduleTarget: 'sap', durationMins: 20, description: 'Consolidate Freight Units, run waterfall tendering, and audit detention bills.' },
  { day: 19, week: 3, title: 'SAP T-Code Flash Drills & All 4 Error Tickets', competency: 'sap', moduleTarget: 'sap', durationMins: 25, description: 'Score 80%+ on timed T-Code drills and resolve all 4 SAP support tickets.' },
  { day: 20, week: 3, title: 'Crisis Sim: SAP MM (#16) & SAP SD ATP (#17)', competency: 'sap', moduleTarget: 'scenarios', durationMins: 20, description: 'Solve 3-Way Match double variance and V_V2 backorder reallocation.' },
  { day: 21, week: 3, title: 'Crisis Sim: SAP EWM/TM Cutoff Failure (#18)', competency: 'sap', moduleTarget: 'scenarios', durationMins: 15, description: 'Split delayed Freight Units in SAP TM to protect carrier DOT Hours of Service.' },

  // Week 4: Managerial Scenarios & Mock Interview Readiness
  { day: 22, week: 4, title: 'Crisis Sim: Cold Chain (#5) & Hazmat DG (#14)', competency: 'globalTrade', moduleTarget: 'scenarios', durationMins: 20, description: 'Preserve carrier liability on PODs and enforce IATA Lithium-Ion compliance.' },
  { day: 23, week: 4, title: 'Crisis Sim: Price Hike (#8) & RFP Evaluation (#11)', competency: 'procurement', moduleTarget: 'scenarios', durationMins: 20, description: 'Build Should-Cost counteroffers and normalize hidden RFP accessorials.' },
  { day: 24, week: 4, title: 'Crisis Sim: 3PL QBR (#13) & Product Recall (#10)', competency: 'warehousing', moduleTarget: 'scenarios', durationMins: 20, description: 'Enforce contractual SLA credits and run serialized lot recalls cleanly.' },
  { day: 25, week: 4, title: 'Crisis Sim: Tariff Shift (#12), S&OP (#15) & Budget (#20)', competency: 'analytics', moduleTarget: 'scenarios', durationMins: 25, description: 'Master executive FTZ/nearshoring, S&OP trade-offs, and VP variance bridges.' },
  { day: 26, week: 4, title: 'Mock Interview: Logistics Coordinator Track', competency: 'transportation', moduleTarget: 'interviews', durationMins: 25, description: 'Complete STAR, Dim Weight math, and CIF customs questions scoring 75%+.' },
  { day: 27, week: 4, title: 'Mock Interview: Supply Chain / Inventory Analyst', competency: 'inventory', moduleTarget: 'interviews', durationMins: 25, description: 'Nail ROP math, CSV data cleaning STAR story, and ABC-XYZ cash trade-offs.' },
  { day: 28, week: 4, title: 'Mock Interview: Procurement Buyer & Warehouse Supv', competency: 'procurement', moduleTarget: 'interviews', durationMins: 25, description: 'Complete TCO math, OTIF root-cause breakdown, and Monday labor triage.' },
  { day: 29, week: 4, title: 'Mock Interview: SAP Logistics Junior Analyst', competency: 'sap', moduleTarget: 'interviews', durationMins: 25, description: 'Articulate O2C/P2P integration, MMBE vs CO09 ATP debugging, and EWM/TM.' },
  { day: 30, week: 4, title: 'Final Readiness Audit & JSON Portfolio Backup', competency: 'foundations', moduleTarget: 'readiness', durationMins: 15, description: 'Verify 80%+ overall Career Readiness across all 8 competencies and export progress JSON.' },
];
