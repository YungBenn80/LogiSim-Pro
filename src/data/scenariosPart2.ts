import type { CrisisScenario } from '../types';

export const SCENARIOS_PART_2: CrisisScenario[] = [
  // 11. RFP / Carrier Tender Evaluation
  {
    id: 'scn-11-rfp-tender',
    number: 11,
    title: 'RFP / Carrier Tender Evaluation (Hidden Accessorials)',
    difficulty: 'Intermediate',
    competency: 'procurement',
    domain: 'Freight Sourcing & RFP Normalization',
    estimatedMinutes: 6,
    summary:
      'You are evaluating 4 ocean freight forwarder RFP bids for 150 annual 40ft containers from Shanghai to Chicago. Forwarder A looks $450 cheaper on base ocean freight, but hides chassis splits, short free days, and peak surcharges.',
    glossaryTerms: ['RFP / RFQ', 'D&D', 'Chassis Split', 'TCO', 'Landed Cost'],
    baselineKpis: { otif: 93, leadTimeDays: 32, complianceRisk: 10, budgetReserve: 60000 },
    stages: [
      {
        stageTitle: 'Stage 1: Apple-to-Apple Total Landed Bid Comparison',
        situationBrief:
          'Normalize all 4 quotes per container assuming your Chicago DC averages 6 days to unload/return empty containers (so any quote with only 3 free days incurs 3 days of detention @ $220/day = $660!).',
        hint: 'Add Base Ocean + BAF/GRI + Chassis Split + Expected Detention/Demurrage per container! Forwarder B ($3,980 all-in with 10 free days) beats Forwarder A ($3,450 base + $250 BAF + $180 chassis + $660 detention = $4,540).',
        documents: [
          {
            type: 'erp',
            title: 'Annual Ocean RFP Bid Matrix (150 × 40ft Containers)',
            subtitle: 'Shanghai → Chicago Door-to-Door',
            fields: [
              { label: 'Bid A (Low-Ball Ocean)', value: '$3,450 base + $250 BAF + $180 chassis + 3 Free Days ($660 est D&D) = $4,540', highlight: 'critical' },
              { label: 'Bid B (Balanced All-In)', value: '$3,890 all-in + $90 doc fee + 10 Free Days ($0 D&D) = $3,980', highlight: 'normal' },
              { label: 'Bid C (Premium Carrier)', value: '$4,320 all-in + 12 Free Days + Guaranteed Space = $4,320', highlight: 'normal' },
              { label: 'Bid D (Unproven Broker)', value: '$3,620 base + "Subject to GRI" + 2 Free Days = $4,680+ risk', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Award 75% core volume to Bid B ($3,980 all-in, 10 free days) and 25% backup/peak space to Bid C ($4,320 guaranteed allocation)',
            rationaleTag: 'Normalized TCO + Dual Allocation',
            kpiDelta: { costImpact: 72000, otifDelta: 4, leadTimeDelta: -2, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'Blended landed cost is $4,065/container—saving $71k+/yr vs Bid A while protecting peak-season vessel space.',
            mentorExplanation:
              'Never award an RFP on base ocean rate alone! Normalizing accessorials (chassis split, BAF, GRI caps) and free days reveals true Total Landed Cost, and a 75/25 split keeps carriers competitive.',
          },
          {
            id: 'opt-1b',
            label: 'Award 100% to Bid A because its $3,450 headline ocean rate looks lowest',
            rationaleTag: 'Headline Rate Trap',
            kpiDelta: { costImpact: -84000, otifDelta: -4, leadTimeDelta: 3, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'Accessorials and 3-day detention traps inflate actual invoices to $4,540/box—blowing the annual freight budget by $84,000.',
            mentorExplanation:
              'Low-ball headline bids rely on hidden accessorials and short free-time windows to recover profit after you sign.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Locking Contractual Rate Protections',
        situationBrief:
          'Before signing with Forwarder B, their draft contract omits a GRI (General Rate Increase) cap and leaves fuel surcharge (BAF) undefined.',
        hint: 'Require a fixed quarterly BAF index formula and 30-day advance written notice before any Peak Season Surcharge (PSS).',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Draft Master Freight Agreement — Redline Review',
            subtitle: 'Legal & Procurement Review',
            fields: [
              { label: 'Fuel Clause', value: 'BAF adjustable monthly at carrier discretion', highlight: 'critical' },
              { label: 'Free Time Clause', value: '10 Combined Detention/Demurrage Free Days', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Redline contract to tie BAF to published DOE/bunker index quarterly, cap PSS with 30-day notice, and lock 10 free days in writing',
            rationaleTag: 'Disciplined Rate Card Lock',
            kpiDelta: { costImpact: 14000, otifDelta: 1, leadTimeDelta: 0, complianceRisk: -5 },
            quality: 'optimal',
            outcomeSummary: 'Zero surprise mid-year invoice add-ons and clean freight bill auditing.',
            mentorExplanation:
              'If a rate card promise is not written into the executed addendum, carrier billing teams will invoice tariff rates automatically.',
          },
          {
            id: 'opt-2b',
            label: 'Sign the carrier’s standard template immediately without redlining fuel/surcharge clauses',
            rationaleTag: 'Open Surcharge Exposure',
            kpiDelta: { costImpact: -19000, otifDelta: 0, leadTimeDelta: 0, complianceRisk: 8 },
            quality: 'acceptable',
            outcomeSummary: 'Carrier adds discretionary $180/container BAF bumps during Q3 peak.',
            mentorExplanation:
              'Always tie surcharges to public objective indices.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Normalize every freight RFP to all-in door-to-door landed cost including free days, chassis splits, and indexed fuel clauses—then split volume 75/25.',
  },

  // 12. Cross-Border Tariff Shift
  {
    id: 'scn-12-tariff-shift',
    number: 12,
    title: 'Cross-Border Tariff Shift (25% Duty Hike)',
    difficulty: 'Managerial',
    competency: 'globalTrade',
    domain: 'Trade Strategy & Network Design',
    estimatedMinutes: 7,
    summary:
      'A sudden 25% import tariff hits your sub-assemblies sourced from Asia ($4.2M annual FOB spend). 30% of those finished goods are ultimately re-exported to Canada and Europe.',
    glossaryTerms: ['Bonded Warehouse / FTZ', 'HS Code', 'COO', 'Nearshoring', 'Landed Cost'],
    baselineKpis: { otif: 95, leadTimeDays: 34, complianceRisk: 18, budgetReserve: 80000 },
    stages: [
      {
        stageTitle: 'Stage 1: Immediate 90-Day Duty Mitigation',
        situationBrief:
          'Paying 25% upfront on $4.2M = $1,050,000/yr cash drain—including $315,000 paid on units that are immediately re-exported to Canada/EU! You have 30 days before the tariff takes effect.',
        hint: 'Using a Customs Bonded Warehouse / Foreign Trade Zone (FTZ) lets you defer duties until domestic release AND pay 0% US duty on the 30% re-exported volume!',
        documents: [
          {
            type: 'erp',
            title: 'Tariff Impact Assessment — HS 8504.40',
            subtitle: 'Global Trade Compliance Team',
            fields: [
              { label: 'Annual Asian Import FOB', value: '$4,200,000 (New Tariff: +25% = $1.05M)', highlight: 'critical' },
              { label: 'Re-Exported to Canada/EU', value: '30% of volume ($315k avoidable duty!)', highlight: 'warning' },
              { label: 'FTZ / Bonded WH Setup Cost', value: '$48,000/yr incremental storage/admin', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Route imports into a Foreign Trade Zone (FTZ) / Bonded Warehouse to eliminate 25% duty on the 30% re-exports and defer cash outflow on US stock, while auditing HS classification',
            rationaleTag: 'FTZ Deferral + Re-Export Elimination',
            kpiDelta: { costImpact: 267000, otifDelta: 1, leadTimeDelta: 1, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: 'Saves $315k in re-export duties minus $48k FTZ cost = +$267,000 immediate net savings plus improved working capital!',
            mentorExplanation:
              'Never pay import tariffs on goods destined for re-export! Bonded Warehouses and FTZs legally defer duties until US consumption and charge 0% on re-exported shipments.',
          },
          {
            id: 'opt-1b',
            label: 'Ask your supplier to mislabel the Country of Origin as "Vietnam" via transshipment without substantial transformation',
            rationaleTag: 'Illegal Tariff Evasion',
            kpiDelta: { costImpact: -250000, otifDelta: -10, leadTimeDelta: 10, complianceRisk: 65 },
            quality: 'risky',
            outcomeSummary: 'CBP catches illegal transshipment; company faces treble damages, shipment seizures, and criminal liability.',
            mentorExplanation:
              'Illegal transshipment to dodge tariffs is a serious federal felony. Origin only changes after documented "substantial transformation."',
          },
          {
            id: 'opt-1c',
            label: 'Pay the full 25% tariff on everything and raise customer prices 25% tomorrow',
            rationaleTag: 'Unmitigated Margin Hit',
            kpiDelta: { costImpact: -315000, otifDelta: -4, leadTimeDelta: 0, complianceRisk: 0 },
            quality: 'acceptable',
            outcomeSummary: 'Compliant, but you lose major Canadian/EU accounts to competitors and waste $315k in avoidable duties.',
            mentorExplanation:
              'Always exhaust legal trade levers (FTZ, Duty Drawback, Tariff Engineering, Nearshoring) before passing raw tariff shock to customers.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: 12-Month Structural Network Redesign',
        situationBrief:
          'FTZ bought you breathing room. Now the CFO wants a structural plan for the remaining 70% US domestic volume.',
        hint: 'Compare Total Landed Cost of a USMCA nearshore supplier in Mexico (12% higher unit price, 0% USMCA tariff, 4-day transit vs. 34-day ocean + 25% tariff).',
        documents: [
          {
            type: 'erp',
            title: 'Nearshoring TCO Model (US Domestic Share)',
            subtitle: 'Strategic Network Analysis',
            fields: [
              { label: 'Asia Landed (w/ 25% Tariff + Ocean)', value: '$13.40 / unit (34-day LT)', highlight: 'critical' },
              { label: 'Monterrey, Mexico (USMCA 0% Duty)', value: '$11.65 / unit (4-day truck LT)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Transition 70% US domestic volume to a USMCA-certified Monterrey supplier with verified Certificate of Origin, keeping Asia strictly for EU/APAC',
            rationaleTag: 'Regionalized USMCA Nearshoring',
            kpiDelta: { costImpact: 320000, otifDelta: 4, leadTimeDelta: -20, complianceRisk: -8 },
            quality: 'optimal',
            outcomeSummary: 'Landed cost drops 13%, lead time shrinks from 34 to 4 days, cutting required safety stock in half!',
            mentorExplanation:
              'Even when nearshore unit manufacturing costs slightly more, 0% USMCA duty + 30 fewer days of transit & safety stock often yields far lower Total Landed Cost.',
          },
          {
            id: 'opt-2b',
            label: 'Keep 100% of US volume in Asia hoping the tariff disappears next quarter',
            rationaleTag: 'Passive Policy Hope',
            kpiDelta: { costImpact: -180000, otifDelta: -2, leadTimeDelta: 0, complianceRisk: 6 },
            quality: 'acceptable',
            outcomeSummary: 'Tariff remains in force all year, steadily eroding gross margin.',
            mentorExplanation:
              'Hope is not a supply chain strategy—build a regionalized network that wins under multiple tariff scenarios.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Use Bonded Warehouses / FTZs for immediate duty deferral and re-export exemption, then evaluate USMCA nearshoring on full Total Landed Cost + safety stock reduction.',
  },

  // 13. 3PL SLA Breach & QBR Review
  {
    id: 'scn-13-3pl-sla',
    number: 13,
    title: '3PL SLA Breach & Quarterly Business Review (QBR)',
    difficulty: 'Intermediate',
    competency: 'warehousing',
    domain: '3PL Governance & SLA Management',
    estimatedMinutes: 6,
    summary:
      'Your West Coast 3PL warehouse missed Dock-to-Stock SLA (<24h target; actual 51h) and dropped inventory accuracy to 96.8% (target 99.5%) for two straight months. Your QBR starts in 1 hour.',
    glossaryTerms: ['3PL', 'SLA', 'QBR', 'Dock-to-Stock', 'CAPA'],
    baselineKpis: { otif: 89, leadTimeDays: 5, complianceRisk: 18, budgetReserve: 15000 },
    stages: [
      {
        stageTitle: 'Stage 1: Quantifying Service Credits & Driving the QBR',
        situationBrief:
          'Your monthly 3PL management fee is $65,000. Contract Schedule C grants a 5% monthly service credit for Dock-to-Stock >36h and 3% for Inventory Accuracy <99.0% (capped at 8%/month). The 3PL blames "unpredictable inbound volume."',
        hint: 'Bring verified timestamp data proving your inbound volume stayed within the ±15% contractual forecast band, claim the contractual $10,400 (2 mos × 8%) credit, and demand a dated 30-day CAPA.',
        documents: [
          {
            type: 'erp',
            title: 'Q3 3PL KPI Scorecard — Pacific 3PL LLC',
            subtitle: 'Monthly Fee: $65,000 × 2 Breach Months',
            fields: [
              { label: 'Dock-to-Stock (SLA ≤ 24h)', value: '51 hours avg (Breach → 5% credit)', highlight: 'critical' },
              { label: 'Inventory Accuracy (SLA ≥ 99.5%)', value: '96.8% (Breach → 3% credit)', highlight: 'critical' },
              { label: 'Your Inbound Forecast Variance', value: '+8% (Inside ±15% contract band!)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Present objective WMS timestamp proof that volume stayed inside ±15% band, enforce the $10,400 SLA credit, and co-sign a 30-day milestone CAPA with weekly audits',
            rationaleTag: 'Data-Backed SLA Enforcement + CAPA',
            kpiDelta: { costImpact: 10400, otifDelta: 5, leadTimeDelta: -2, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: '3PL VP acknowledges staffing shortfalls, issues $10,400 credit, assigns a dedicated site lead, and restores Dock-to-Stock to 18h within 3 weeks.',
            mentorExplanation:
              'Never walk into a QBR with vague complaints. Objective contract math + forecast proof removes excuses and turns SLA credits into genuine operational turnaround.',
          },
          {
            id: 'opt-1b',
            label: 'Threaten to pull all 4,000 pallets out of the warehouse next Monday without a backup facility',
            rationaleTag: 'Empty Threat / High Switching Risk',
            kpiDelta: { costImpact: -35000, otifDelta: -12, leadTimeDelta: 7, complianceRisk: 14 },
            quality: 'risky',
            outcomeSummary: '3PL knows a warehouse move takes 90+ days; relationship turns toxic and service degrades further.',
            mentorExplanation:
              'Moving a 3PL warehouse is expensive and risky—always use structured CAPA + SLA remedies first while quietly benchmarking backups if failure continues.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Preventing Silent KPI Drift',
        situationBrief:
          'You only discovered the Dock-to-Stock collapse after two full months had already passed. How do you fix visibility?',
        hint: 'Replace quarterly backward-looking Excel summaries with a weekly automated EDI/WMS dashboard shared every Monday morning.',
        documents: [
          {
            type: 'email',
            title: 'Governance Cadence Proposal',
            subtitle: 'Internal Ops Review',
            fields: [
              { label: 'Previous Reporting Lag', value: 'Monthly PDF sent 15 days late', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Institute automated Monday morning WMS KPI extracts (Dock-to-Stock, Open Picks, Cycle Count) + bi-weekly ops check-ins with cure triggers',
            rationaleTag: 'Weekly Leading-Indicator Cadence',
            kpiDelta: { costImpact: 2000, otifDelta: 3, leadTimeDelta: -1, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'Early amber alerts catch staffing dips in 48 hours instead of 60 days.',
            mentorExplanation:
              'QBRs are for strategic alignment—day-to-day 3PL execution must be monitored weekly with raw timestamp data.',
          },
          {
            id: 'opt-2b',
            label: 'Wait until the next QBR in 90 days to check how they did',
            rationaleTag: 'Lagging Oversight',
            kpiDelta: { costImpact: -6000, otifDelta: -4, leadTimeDelta: 2, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: '3PL slips back into 45-hour Dock-to-Stock once leadership stops watching.',
            mentorExplanation:
              'What gets measured weekly gets fixed.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Manage 3PLs with weekly raw WMS data, objective contract SLA credit calculations, and time-bound CAPA milestones rather than emotional threats.',
  },

  // 14. Hazardous Materials (DG) Rejection
  {
    id: 'scn-14-hazmat-dg',
    number: 14,
    title: 'Hazardous Materials (DG) Lithium-Ion Air Rejection',
    difficulty: 'Intermediate',
    competency: 'globalTrade',
    domain: 'Dangerous Goods Compliance',
    estimatedMinutes: 6,
    summary:
      'An airline cargo desk at Frankfurt rejected your urgent 450 kg shipment of standalone Lithium-Ion Battery Packs (UN3480) due to missing UN-certified packaging, >30% state-of-charge, and no Shipper’s Declaration.',
    glossaryTerms: ['DG / IATA DGR', 'AWB', 'FCL', 'LCL', 'Incoterms DAP'],
    baselineKpis: { otif: 94, leadTimeDays: 6, complianceRisk: 62, budgetReserve: 14000 },
    stages: [
      {
        stageTitle: 'Stage 1: IATA DGR Compliance Remediation',
        situationBrief:
          'Standalone lithium-ion batteries (UN3480, IATA Packing Instruction 965) are STRICTLY forbidden on passenger aircraft and require Cargo Aircraft Only (CAO) labels, ≤30% State of Charge (SoC), UN-spec 4G boxes, and a certified Shipper’s Declaration for Dangerous Goods (DGD).',
        hint: 'NEVER attempt to re-label batteries as "general electronics" to sneak onto a plane! Hire a DG-certified packer at the airport to discharge to ≤30% SoC, repack in UN-spec boxes, and book Cargo Aircraft Only (or split urgent air + ocean DG).',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Lufthansa Cargo DG Rejection Notice — AWB #020-7741902',
            subtitle: 'IATA DGR Section 1.5 / PI 965 Violation',
            fields: [
              { label: 'UN Number & Class', value: 'UN3480 — Class 9 Lithium-Ion Batteries', highlight: 'critical' },
              { label: 'Rejection Cause 1', value: 'Booked on Passenger Flight (Must be CAO!)', highlight: 'critical' },
              { label: 'Rejection Cause 2', value: '55% State of Charge (Max allowed: ≤30%) + No DGD', highlight: 'critical' },
              { label: 'Certified DG Repack + CAO Air', value: '$3,900 (3-day transit)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Engage a certified airport DG packing specialist to verify ≤30% SoC, repack into UN-certified cartons with Class 9/CAO labels, issue signed DGD, and rebook Cargo Aircraft Only ($3,900)',
            rationaleTag: 'Full IATA DGR Compliance',
            kpiDelta: { costImpact: -3900, otifDelta: 1, leadTimeDelta: 2, complianceRisk: -55 },
            quality: 'optimal',
            outcomeSummary: 'Shipment passes airline acceptance inspection cleanly, flies Cargo Aircraft Only, and arrives safely 2 days later.',
            mentorExplanation:
              'Lithium-ion battery fires are a catastrophic aviation hazard. Using certified DG packers, UN boxes, ≤30% SoC, and CAO freighters keeps you 100% legal and safe.',
          },
          {
            id: 'opt-1b',
            label: 'Switch forwarders and describe the cargo as "Electronic Replacement Parts" to bypass the DG check',
            rationaleTag: 'Illegal Undeclared Hazmat',
            kpiDelta: { costImpact: -85000, otifDelta: -20, leadTimeDelta: 14, complianceRisk: 80 },
            quality: 'risky',
            outcomeSummary: 'X-ray security detects undeclared lithium cells; aviation authorities levy $85k+ fines and blacklist your company.',
            mentorExplanation:
              'Undeclared dangerous goods on aircraft carry severe civil fines (up to $100k+ per violation) and criminal penalties.',
          },
          {
            id: 'opt-1c',
            label: 'Reroute 100% of the urgent shipment via Ocean LCL (32 days) even though the customer line stops in 5 days',
            rationaleTag: 'Overly Slow Pivot',
            kpiDelta: { costImpact: -14000, otifDelta: -16, leadTimeDelta: 26, complianceRisk: -45 },
            quality: 'acceptable',
            outcomeSummary: 'Compliant under IMDG ocean rules, but misses the urgent customer deadline by 3 weeks.',
            mentorExplanation:
              'Ocean DG (IMDG) is great for planned stock, but for an active 5-day emergency, compliant CAO air repackaging saves the customer.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Master Data & Supplier Certification Fix',
        situationBrief:
          'Why did this happen? Because SKU-BATT-3480 was never flagged as Hazmat/DG in your ERP Material Master, so the warehouse printed a normal air label.',
        hint: 'Update ERP Material Master with UN3480, MSDS/SDS, and UN38.3 test summary so TMS automatically blocks passenger air booking.',
        documents: [
          {
            type: 'erp',
            title: 'Material Master Compliance Audit',
            subtitle: 'SAP EHS / TMS Integration',
            fields: [
              { label: 'DG Indicator in ERP', value: 'BLANK (Not configured!)', highlight: 'critical' },
              { label: 'UN38.3 Test Report', value: 'Missing from supplier file', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Flag UN3480 DG attributes + UN38.3 certificate in ERP Material Master and configure TMS auto-block against passenger air',
            rationaleTag: 'Systemic ERP Compliance Lock',
            kpiDelta: { costImpact: 2500, otifDelta: 2, leadTimeDelta: -1, complianceRisk: -15 },
            quality: 'optimal',
            outcomeSummary: 'Every future lithium battery order automatically triggers DG paperwork and routes via compliant ocean or CAO.',
            mentorExplanation:
              'Fixing master data prevents human error permanently across all future shipments.',
          },
          {
            id: 'opt-2b',
            label: 'Tape a sticky note on the shipping desk reminding clerks about batteries',
            rationaleTag: 'Fragile Manual Control',
            kpiDelta: { costImpact: -3000, otifDelta: -2, leadTimeDelta: 1, complianceRisk: 18 },
            quality: 'risky',
            outcomeSummary: 'Next temp clerk misses the sticky note and triggers a second rejection.',
            mentorExplanation:
              'Compliance must live inside ERP/TMS master data, never on sticky notes.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Never compromise on Dangerous Goods compliance: certify UN packaging, ≤30% SoC, DGD declarations, and Cargo Aircraft Only—then lock DG attributes into ERP master data.',
  },

  // 15. S&OP Executive Consensus Conflict
  {
    id: 'scn-15-sop-consensus',
    number: 15,
    title: 'S&OP Executive Consensus Conflict (Sales vs. Finance vs. Ops)',
    difficulty: 'Managerial',
    competency: 'analytics',
    domain: 'Sales & Operations Planning (S&OP)',
    estimatedMinutes: 7,
    summary:
      'In this month’s Executive S&OP meeting: Sales demands a +30% Q4 forecast build, Finance demands a -15% inventory cash reduction, and Operations says factory capacity caps out at +12% unless you pre-build or outsource.',
    glossaryTerms: ['S&OP', 'DOS', 'Safety Stock', 'ABC-XYZ', 'Bullwhip Effect'],
    baselineKpis: { otif: 94, leadTimeDays: 14, complianceRisk: 10, budgetReserve: 50000 },
    stages: [
      {
        stageTitle: 'Stage 1: Bridging Competing Executive Mandates with Data',
        situationBrief:
          'You analyzed historical forecast accuracy: Sales has a +14% optimistic bias on C-items, while top A-items genuinely grew +22% last Q4. Factory runs 88% utilized today.',
        hint: 'Use ABC-XYZ segmentation! Build constrained inventory ONLY on high-margin, high-velocity A-items (meeting +22% validated demand), trim bloated slow-moving C-item stock to give Finance its working-capital cash win, and use selective overtime/pre-build for the capacity gap.',
        documents: [
          {
            type: 'erp',
            title: 'Pre-S&OP Financial & Capacity Model',
            subtitle: 'Q4 Consensus Deck · Executive Review',
            fields: [
              { label: 'Sales Unconstrained Forecast', value: '+30% across all SKUs (Hist. bias +14%)', highlight: 'warning' },
              { label: 'Finance Cash Target', value: '-15% total inventory $ (-$1.8M)', highlight: 'critical' },
              { label: 'Slow-Moving C/Z Obsolete Stock', value: '$2.4M sitting > 180 DOS!', highlight: 'warning' },
              { label: 'Factory Capacity Limit', value: 'Max +12% straight time (+22% w/ weekend shift)', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Propose a segmented plan: fund +22% pre-build + weekend shift strictly for validated A-items, liquidate $2.1M of slow C/Z inventory to beat Finance’s cash target, and hold B/C items flat',
            rationaleTag: 'Segmented Consensus S&OP',
            kpiDelta: { costImpact: 115000, otifDelta: 5, leadTimeDelta: -2, complianceRisk: -5 },
            quality: 'optimal',
            outcomeSummary: 'All three VPs sign off! Sales gets full Q4 stock on top sellers, Finance hits net -16% inventory cash, and Operations stays within safe capacity.',
            mentorExplanation:
              'Great S&OP leaders never pick one department over another—they use ABC-XYZ data to shift working capital OUT of dead C-stock and INTO revenue-driving A-stock.',
          },
          {
            id: 'opt-1b',
            label: 'Agree to Finance’s blanket -15% inventory cut across every SKU including top A-sellers',
            rationaleTag: 'Blanket Peanut-Butter Cut',
            kpiDelta: { costImpact: -90000, otifDelta: -18, leadTimeDelta: 5, complianceRisk: 6 },
            quality: 'risky',
            outcomeSummary: 'Cash looks great in October, then your top 20 bestsellers stock out completely in November, losing $900k in gross margin.',
            mentorExplanation:
              'Blanket inventory cuts starve fast-moving A-items while leaving dead C-items collecting dust.',
          },
          {
            id: 'opt-1c',
            label: 'Rubber-stamp Sales’ +30% forecast across all SKUs and promise Operations will figure it out',
            rationaleTag: 'Unconstrained Fantasy Plan',
            kpiDelta: { costImpact: -75000, otifDelta: -8, leadTimeDelta: 6, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'Factory misses schedules, overtime explodes, and Finance freezes purchasing mid-quarter.',
            mentorExplanation:
              'An S&OP plan that exceeds physical plant capacity is a wish list, not an executable operating plan.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Locking Forecast Bias Accountability',
        situationBrief:
          'Sales asks how we will handle upside if Q4 actually hits +30% on a hero SKU.',
        hint: 'Establish an upside trigger (e.g., if Week-2 POS exceeds plan by >15%, authorize pre-priced raw material buffer) and track Forecast Value Added (FVA) & Bias monthly.',
        documents: [
          {
            type: 'email',
            title: 'Executive Sign-Off Notes',
            subtitle: 'CFO & VP Sales',
            fields: [
              { label: 'Upside Risk', value: 'Hero SKU could spike +8% above consensus', highlight: 'warning' },
              { label: 'Governance Tool', value: 'Monthly Forecast Bias & Risk-Adjusted Buffer', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Hold strategic raw-material buffer (postponement) for hero SKUs with pre-agreed POS trigger + monthly Forecast Bias scorecard',
            rationaleTag: 'Postponement Buffer + Bias Tracking',
            kpiDelta: { costImpact: 24000, otifDelta: 2, leadTimeDelta: -1, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Captured +26% hero SKU surge smoothly without overbuilding finished goods.',
            mentorExplanation:
              'Holding lower-cost raw materials instead of finished goods ("postponement") gives upside agility at a fraction of the working capital.',
          },
          {
            id: 'opt-2b',
            label: 'Skip formal tracking and rely on ad-hoc Slack messages if sales surge',
            rationaleTag: 'Ad-Hoc Chaos',
            kpiDelta: { costImpact: -12000, otifDelta: -4, leadTimeDelta: 2, complianceRisk: 4 },
            quality: 'acceptable',
            outcomeSummary: 'Late reactions force expensive weekend expediting.',
            mentorExplanation:
              'Pre-agreed triggers eliminate political debate when demand actually moves.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Resolve S&OP conflicts with segmented ABC-XYZ trade-offs: cut dead C/Z inventory to satisfy Finance while funding validated A-item capacity for Sales.',
  },

  // 16. SAP MM Three-Way Match & Goods Receipt Block (MIGO / MIRO)
  {
    id: 'scn-16-sap-mm-block',
    number: 16,
    title: 'SAP MM Three-Way Match & Invoice Block (MIGO / MIRO)',
    difficulty: 'Beginner',
    competency: 'sap',
    domain: 'SAP S/4HANA MM (Procure-to-Pay)',
    estimatedMinutes: 6,
    summary:
      'Vendor Apex Metals is threatening to put your account on credit hold unless Invoice #INV-7721 is paid today. SAP MIRO blocked the invoice because PO ordered 500 units @ $40, MIGO received 450 units, and Vendor billed 500 units @ $43!',
    glossaryTerms: ['MIGO', 'MIRO', '3-Way Match', 'PO', 'ME21N'],
    baselineKpis: { otif: 95, leadTimeDays: 10, complianceRisk: 28, budgetReserve: 10000 },
    stages: [
      {
        stageTitle: 'Stage 1: Auditing the Double Variance (Quantity + Price)',
        situationBrief:
          'You open SAP MIRO and see TWO active blocking indicators: "DQ" (Quantity Variance: 500 billed vs. 450 received in MIGO) and "PP" (Price Variance: $43 billed vs. $40 on PO #45000918). Receiving confirms only 450 physical units arrived on the truck.',
        hint: 'Never force-release a blocked MIRO invoice or fake a MIGO receipt for 50 units you did not receive! Pay only the verified 450 units at the contracted $40 PO price ($18,000) via invoice reduction/credit memo request.',
        documents: [
          {
            type: 'erp',
            title: 'SAP MIRO — 3-Way Match Variance Screen',
            subtitle: 'PO #45000918 · Vendor: Apex Metals (V-10422)',
            fields: [
              { label: 'PO (ME21N)', value: '500 units @ $40.00 = $20,000.00', highlight: 'normal' },
              { label: 'Goods Receipt (MIGO 101)', value: '450 units physically received = $18,000.00', highlight: 'warning' },
              { label: 'Vendor Invoice (MIRO)', value: '500 units @ $43.00 = $21,500.00', highlight: 'critical' },
              { label: 'SAP Block Codes', value: 'DQ (Qty +50) & PP (Price +$3/unit = +7.5%)', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Hold payment on the $3,500 variance, email PO + signed MIGO delivery receipt showing 450 units @ $40, and post MIRO Vendor Error Reduction for $18,000 + request Credit Memo',
            rationaleTag: 'Strict 3-Way Match Enforcement',
            kpiDelta: { costImpact: 3500, otifDelta: 2, leadTimeDelta: 0, complianceRisk: -22 },
            quality: 'optimal',
            outcomeSummary: 'Apex Metals apologizes for the billing typo, ships the missing 50 units on next truck, and accepts $18,000 payment for the 450 received units.',
            mentorExplanation:
              'SAP’s 3-Way Match exists precisely to catch short-ships and unapproved price hikes. Posting an Invoice Reduction (or requesting a Credit Memo) pays the vendor fairly for verified receipts while protecting $3,500.',
          },
          {
            id: 'opt-1b',
            label: 'Post a fake MIGO Goods Receipt for the missing 50 units and update PO price to $43 so MIRO clears quickly',
            rationaleTag: 'SOX Audit Violation & Phantom Stock',
            kpiDelta: { costImpact: -3500, otifDelta: -6, leadTimeDelta: 3, complianceRisk: 55 },
            quality: 'risky',
            outcomeSummary: 'You overpaid $3,500 AND injected 50 phantom units into SAP inventory—causing an immediate stockout next week and failing SOX audit!',
            mentorExplanation:
              'NEVER post MIGO for goods not physically received. That corrupts inventory records and violates internal financial controls.',
          },
          {
            id: 'opt-1c',
            label: 'Ignore the vendor’s email for 3 weeks until month-end close',
            rationaleTag: 'Credit Hold Escalation',
            kpiDelta: { costImpact: -4200, otifDelta: -10, leadTimeDelta: 7, complianceRisk: 10 },
            quality: 'risky',
            outcomeSummary: 'Vendor places your account on credit hold and halts your next critical raw-material shipment.',
            mentorExplanation:
              'Always resolve MIRO blocks proactively with clear documentation so legitimate vendor relationships stay smooth.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Receiving the Backordered 50 Units Cleanly',
        situationBrief:
          'Three days later, the missing 50 units arrive at Dock 2 referencing the same PO #45000918.',
        hint: 'Post MIGO Movement Type 101 against PO #45000918 for the 50 arriving units (completing 500/500), which lets AP cleanly match the vendor’s $2,000 balance invoice.',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Receiving Dock Ticket — PO #45000918 (Balance)',
            subtitle: 'Dock 2 · Verified Count',
            fields: [
              { label: 'Physical Count Arrived', value: '50 units (Good Condition)', highlight: 'normal' },
              { label: 'Open PO Balance', value: '50 units @ $40.00', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Post MIGO (Movement Type 101) for 50 units against PO #45000918, verify PO history shows 500/500, and notify AP to clear final $2,000 invoice',
            rationaleTag: 'Clean Partial-Receipt Closeout',
            kpiDelta: { costImpact: 0, otifDelta: 2, leadTimeDelta: -1, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'GR/IR clearing account balances to $0.00 with a spotless audit trail.',
            mentorExplanation:
              'SAP handles multi-delivery POs cleanly when each physical arrival gets its own MIGO 101 receipt against the original PO line.',
          },
          {
            id: 'opt-2b',
            label: 'Put the 50 units on the shelf without posting MIGO since they were "from last week"',
            rationaleTag: 'Unrecorded Receipt',
            kpiDelta: { costImpact: -2000, otifDelta: -4, leadTimeDelta: 2, complianceRisk: 15 },
            quality: 'risky',
            outcomeSummary: 'System stays short 50 units and AP blocks the vendor’s $2,000 invoice again.',
            mentorExplanation:
              'Every physical unit entering the building must be posted in MIGO.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Respect SAP 3-Way Match (ME21N ↔ MIGO ↔ MIRO): never fake a Goods Receipt, pay only verified qty × PO price, and post partial arrivals cleanly with Mvt 101.',
  },

  // 17. SAP SD ATP Shortfall & Backorder Rescheduling (VA01 / V_V2)
  {
    id: 'scn-17-sap-sd-atp',
    number: 17,
    title: 'SAP SD ATP Shortfall & Backorder Rescheduling (VA01 / V_V2)',
    difficulty: 'Intermediate',
    competency: 'sap',
    domain: 'SAP S/4HANA SD (Order-to-Cash)',
    estimatedMinutes: 6,
    summary:
      'An inbound plant transfer of 500 surgical sensors was delayed 4 days. You now have 300 Unrestricted units on hand, already confirmed to a low-priority stock order, while a Priority-1 Hospital VIP order for 250 units just entered VA01 with zero ATP.',
    glossaryTerms: ['VA01', 'V_V2', 'ATP', 'MMBE', 'VL01N'],
    baselineKpis: { otif: 94, leadTimeDays: 3, complianceRisk: 15, budgetReserve: 8000 },
    stages: [
      {
        stageTitle: 'Stage 1: Diagnosing Stock & Reallocating ATP via V_V2',
        situationBrief:
          'You check MMBE: Plant 1000 has 300 Unrestricted units + 150 units in Quality Inspection (Q). Sales Order #100488 (Priority 3 — Regional Distributor replenishment, flexible date) holds all 300 confirmed ATP units. New VIP Hospital Order #100512 (Priority 1, $15k SLA fine) needs 250 units shipped today.',
        hint: 'Do NOT touch uninspected Quality Inspection stock! Run SAP V_V2 (Backorder Processing / Rescheduling) sorted by Delivery Priority so VIP Order #100512 gets 250 confirmed ATP units today and Distributor Order #100488 gets 50 today + 250 from the arriving transfer.',
        documents: [
          {
            type: 'erp',
            title: 'SAP MMBE & CO09 (ATP Overview) — SKU-MED-500',
            subtitle: 'Plant 1000 · Shipping Point 1000',
            fields: [
              { label: 'Unrestricted Stock', value: '300 units (100% allocated to SO #100488)', highlight: 'warning' },
              { label: 'Quality Inspection Stock', value: '150 units (Lab release pending 24h)', highlight: 'critical' },
              { label: 'SO #100512 (Priority 1 VIP)', value: '250 units needed TODAY (ATP = 0)', highlight: 'critical' },
              { label: 'SO #100488 (Priority 3 Stock)', value: '300 units (Flexible +5 day window)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Execute SAP V_V2 Backorder Rescheduling by Delivery Priority to reallocate 250 ATP units to VIP SO #100512, immediately run VL01N, and notify Distributor #100488 of split delivery',
            rationaleTag: 'SAP V_V2 Priority Reallocation',
            kpiDelta: { costImpact: 14500, otifDelta: 5, leadTimeDelta: -1, complianceRisk: -8 },
            quality: 'optimal',
            outcomeSummary: 'VIP Hospital receives 250 units on time (avoiding $15k fine); Distributor accepts 50 today + 250 in 4 days with zero penalties.',
            mentorExplanation:
              'SAP V_V2 (or S/4HANA aATP BOP) is built specifically to re-sort scarce inventory by business priority without deleting or corrupting existing sales orders.',
          },
          {
            id: 'opt-1b',
            label: 'Force-move the 150 Quality Inspection units to Unrestricted stock without QA sign-off',
            rationaleTag: 'Medical QA Violation',
            kpiDelta: { costImpact: -50000, otifDelta: -10, leadTimeDelta: 0, complianceRisk: 60 },
            quality: 'risky',
            outcomeSummary: 'Unverified medical sensors ship to a hospital—severe FDA compliance violation and emergency recall.',
            mentorExplanation:
              'Never bypass Quality Inspection stock status, especially on regulated healthcare items.',
          },
          {
            id: 'opt-1c',
            label: 'Leave SO #100488 untouched and tell the VIP Hospital to wait 4 days',
            rationaleTag: 'Missed VIP SLA',
            kpiDelta: { costImpact: -15000, otifDelta: -12, leadTimeDelta: 4, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'Hospital assesses $15,000 SLA penalty and escalates to your VP of Sales.',
            mentorExplanation:
              'When stock is constrained, Delivery Priority must govern allocation.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Removing Delivery Block & Completing O2C',
        situationBrief:
          'VIP Order #100512 now has 250 confirmed ATP units, but VL01N refuses to create an Outbound Delivery due to Delivery Block "02 — Export/Special Handling Review."',
        hint: 'Verify special handling requirements (domestic hospital, no export needed), clear the delivery block in VA02, then run VL01N → VL02N (Pick & PGI) → VF01.',
        documents: [
          {
            type: 'erp',
            title: 'SAP VL01N Error Log — SO #100512',
            subtitle: 'Message VL 015',
            fields: [
              { label: 'Error Message', value: 'Order blocked for delivery (Block 02)', highlight: 'critical' },
              { label: 'Ship-To Party', value: 'Metro General Hospital (Domestic US)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Verify domestic compliance, remove Delivery Block 02 in VA02, create delivery in VL01N, execute Pick + PGI in VL02N, and bill in VF01',
            rationaleTag: 'Complete O2C Execution',
            kpiDelta: { costImpact: 0, otifDelta: 3, leadTimeDelta: -1, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Delivery #80009122 departs before cutoff and Invoice #90008411 posts cleanly to Finance.',
            mentorExplanation:
              'Knowing how blocks flow between VA02 → VL01N → VL02N → VF01 is the core daily skill of an SAP SD/Logistics Coordinator.',
          },
          {
            id: 'opt-2b',
            label: 'Tell the warehouse to physically put 250 units on a courier truck without creating a VL01N delivery',
            rationaleTag: 'Off-System Shipment',
            kpiDelta: { costImpact: -8000, otifDelta: -4, leadTimeDelta: 0, complianceRisk: 20 },
            quality: 'risky',
            outcomeSummary: 'Inventory stays overstated by 250 units in SAP and Finance never bills the customer!',
            mentorExplanation:
              'Never ship physical stock outside SAP VL01N/VL02N—no PGI means broken inventory and unbilled revenue.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Use SAP V_V2 to reallocate scarce Unrestricted ATP to Priority-1 orders without touching QA stock, then clear VA02 blocks so VL01N → VL02N (PGI) → VF01 completes cleanly.',
  },

  // 18. SAP EWM / TM Outbound Wave & Carrier Cutoff Failure
  {
    id: 'scn-18-sap-ewm-tm',
    number: 18,
    title: 'SAP EWM / TM Outbound Wave & Carrier Cutoff Failure',
    difficulty: 'Managerial',
    competency: 'sap',
    domain: 'SAP EWM & TM Execution',
    estimatedMinutes: 7,
    summary:
      'It is 3:15 PM and the 4:30 PM FTL trailer for Freight Order #61000842 (20 pallets) is docked. SAP EWM Monitor (/SCWM/MON) shows 14 pallets picked & staged, but 6 pallets are stuck on an unstarted wave due to a broken reach truck.',
    glossaryTerms: ['/SCWM/MON', 'SAP TM Freight Order', 'Wave Picking', 'VL06O', 'LTL'],
    baselineKpis: { otif: 95, leadTimeDays: 2, complianceRisk: 10, budgetReserve: 7500 },
    stages: [
      {
        stageTitle: 'Stage 1: Splitting Freight Units vs. Delaying the Entire FTL',
        situationBrief:
          'If the FTL driver waits past 4:45 PM, his DOT Hours-of-Service expire and ALL 20 pallets miss tomorrow’s retail DC appointment ($8,000 full-load penalty). You can split the 6 delayed pallets off the Freight Order in SAP TM and ship the 14 ready pallets now.',
        hint: 'Never hold 14 ready pallets hostage for 6 late ones! Split the 6 delayed Freight Units in SAP TM, PGI and dispatch the 14 ready pallets before 4:30 PM, and re-tender the 6 pallets to an overnight expedited LTL/box truck.',
        documents: [
          {
            type: 'erp',
            title: 'SAP /SCWM/MON & TM Cockpit — FO #61000842',
            subtitle: 'Carrier Cutoff: 4:30 PM (75 mins left)',
            fields: [
              { label: 'Staged & Ready Pallets', value: '14 Pallets (Orders A–D = $140k)', highlight: 'normal' },
              { label: 'Delayed Wave Pallets', value: '6 Pallets (Order E — ETA Ready 6:15 PM)', highlight: 'critical' },
              { label: 'FTL Driver HOS Cutoff', value: '4:45 PM Hard Departure', highlight: 'critical' },
              { label: 'Overnight Box Truck Quote', value: '$1,350 for the 6 pallets (Arrives on time!)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Split the 6 delayed Freight Units off FO #61000842 in SAP TM, PGI & depart the 14-pallet FTL at 4:25 PM, and tender the 6 pallets onto a 6:30 PM overnight box truck ($1,350)',
            rationaleTag: 'TM Freight Unit Split + Dedicated Recovery',
            kpiDelta: { costImpact: -1350, otifDelta: 4, leadTimeDelta: 0, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: '14 pallets make the main FTL and all 6 recovery pallets arrive at the retail DC before the morning window—100% OTIF for $1,350!',
            mentorExplanation:
              'SAP TM Freight Unit splitting lets you rescue the majority of a load before driver Hours-of-Service expire, while a targeted box truck saves the remaining 6 pallets.',
          },
          {
            id: 'opt-1b',
            label: 'Force the FTL driver to wait until 6:30 PM for all 20 pallets',
            rationaleTag: 'HOS Collapse / Full Load Miss',
            kpiDelta: { costImpact: -9200, otifDelta: -18, leadTimeDelta: 2, complianceRisk: 14 },
            quality: 'risky',
            outcomeSummary: 'Driver runs out of legal DOT driving hours, lays over overnight, incurs $650 layover + $8,000 retail missed-appointment fine.',
            mentorExplanation:
              'Respecting carrier cutoff times and DOT Hours of Service is non-negotiable in transportation execution.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Synchronizing EWM Wave Release & TM Cutoff',
        situationBrief:
          'Why was Order E still unpicked at 3:15 PM? EWM released the wave only 90 minutes before truck departure, leaving zero buffer for forklift downtime.',
        hint: 'Adjust EWM Wave Templates to release FTL waves at least 4 hours prior to SAP TM Loading End Time.',
        documents: [
          {
            type: 'erp',
            title: 'EWM Wave Template Configuration',
            subtitle: 'Continuous Improvement Audit',
            fields: [
              { label: 'Current Wave Lead Buffer', value: '90 mins before carrier cutoff', highlight: 'critical' },
              { label: 'Recommended Buffer', value: '4 hours before TM cutoff', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Update EWM Wave Templates to trigger 4 hours ahead of TM cutoff and add automated /SCWM/MON Amber alerts at T-2 hours',
            rationaleTag: 'EWM-TM Cutoff Buffer Alignment',
            kpiDelta: { costImpact: 2200, otifDelta: 3, leadTimeDelta: -1, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Carrier on-time departure rate rises from 88% to 99.1% across the next quarter.',
            mentorExplanation:
              'Synchronizing EWM wave release windows with SAP TM carrier appointment schedules prevents daily 4:00 PM firefighting.',
          },
          {
            id: 'opt-2b',
            label: 'Keep the 90-minute wave release and budget for weekly emergency box trucks',
            rationaleTag: 'Normalized Firefighting',
            kpiDelta: { costImpact: -5400, otifDelta: -2, leadTimeDelta: 0, complianceRisk: 4 },
            quality: 'acceptable',
            outcomeSummary: 'Emergency expedite spend quietly drains $5,400/month.',
            mentorExplanation:
              'Fix the upstream wave schedule instead of paying for recurring expedites.',
          },
        ],
      },
    ],
    keyTakeaway:
      'When a warehouse wave runs late, split delayed Freight Units in SAP TM so the primary truck meets DOT cutoffs, then realign EWM wave buffers upstream.',
  },

  // 19. Shift Supervisor Labor & Overtime Crisis
  {
    id: 'scn-19-labor-crisis',
    number: 19,
    title: 'Shift Supervisor Labor & Overtime Crisis (Monday Call-Outs)',
    difficulty: 'Beginner',
    competency: 'warehousing',
    domain: 'Warehouse Workforce & Dock Scheduling',
    estimatedMinutes: 5,
    summary:
      'Monday 6:30 AM: Two certified forklift operators just called out sick. Fourteen inbound containers are scheduled today (4 face port detention if not unloaded), alongside normal outbound shipping.',
    glossaryTerms: ['Cross-Docking', 'D&D', 'Dock-to-Stock', 'SLA', 'OTIF'],
    baselineKpis: { otif: 94, leadTimeDays: 2, complianceRisk: 12, budgetReserve: 6000 },
    stages: [
      {
        stageTitle: 'Stage 1: Prioritizing the 14 Containers & Rebalancing Labor',
        situationBrief:
          'Your remaining 4 forklift drivers can unload at most 9 containers on straight time (or 11 with 2 hours overtime @ $1,100). Four containers hit Last Free Day detention tomorrow ($280/day each), 3 hold urgent outbound backorders, and 7 have 5+ free days remaining.',
        hint: 'Unloading containers by "Detention Urgency + Backorder Priority" lets you clear all 7 critical boxes immediately while rescheduling 4 non-urgent boxes to Tuesday—using targeted overtime + cross-docking instead of uncertified temp labor.',
        documents: [
          {
            type: 'erp',
            title: 'Monday Yard & Labor Board — 06:30 AM',
            subtitle: 'Receiving Operations',
            fields: [
              { label: 'Available Certified Drivers', value: '4 of 6 (Capacity: 9 FCLs straight / 11 OT)', highlight: 'warning' },
              { label: 'Critical LFD Detention FCLs', value: '4 Containers ($1,120/day penalty tomorrow)', highlight: 'critical' },
              { label: 'Urgent Backorder FCLs', value: '3 Containers (Needed for outbound today)', highlight: 'critical' },
              { label: 'Non-Urgent Replenishment', value: '7 Containers (5+ Free Days left)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Prioritize the 4 LFD detention containers + 3 urgent backorder containers (cross-docked), authorize 2 hrs voluntary OT ($1,100) to finish 4 more, and reschedule 3 non-urgent containers to Tuesday AM',
            rationaleTag: 'Triage Sequencing + Targeted OT',
            kpiDelta: { costImpact: -1100, otifDelta: 4, leadTimeDelta: 0, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'Zero detention penalties, 100% of backorders ship on time, and zero safety incidents!',
            mentorExplanation:
              'Good shift supervision is triage math: sequence the yard by Last Free Day and outbound urgency, use safe voluntary overtime sparingly, and push low-risk boxes to tomorrow.',
          },
          {
            id: 'opt-1b',
            label: 'Put two uncertified temp packers onto forklifts to try unloading all 14 containers',
            rationaleTag: 'OSHA Safety Violation',
            kpiDelta: { costImpact: -28000, otifDelta: -10, leadTimeDelta: 3, complianceRisk: 65 },
            quality: 'risky',
            outcomeSummary: 'Uncertified operator clips a pallet rack, spilling product and triggering an OSHA investigation and dock shutdown.',
            mentorExplanation:
              'NEVER put an uncertified employee on powered industrial equipment (forklift/reach truck). Safety always outranks container counts.',
          },
          {
            id: 'opt-1c',
            label: 'Unload the 14 containers strictly in the order they parked in the yard (FIFO) without checking LFD dates',
            rationaleTag: 'Blind Yard Order',
            kpiDelta: { costImpact: -4800, otifDelta: -8, leadTimeDelta: 2, complianceRisk: 6 },
            quality: 'risky',
            outcomeSummary: 'You unload 7 non-urgent boxes first while 3 detention boxes and 2 backorder boxes sit untouched overnight.',
            mentorExplanation:
              'Always sequence receiving docks by financial & customer urgency (LFD + Backorders), never blindly by arrival order.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Building Cross-Trained Labor Resilience',
        situationBrief:
          'Monday is saved. How do you stop two sick calls from creating a crisis next month?',
        hint: 'Cross-train & OSHA-certify 3 senior pickers/packers as backup forklift operators so you have an internal flex bench.',
        documents: [
          {
            type: 'email',
            title: 'Warehouse Skills Matrix',
            subtitle: 'HR & Safety Training',
            fields: [
              { label: 'Certified Forklift Bench', value: '6 total (0 backup cross-trained)', highlight: 'critical' },
              { label: 'Cross-Training Cost', value: '$600 for 3 internal OSHA certifications', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'OSHA-certify 3 existing leads/packers as backup forklift operators ($600) and publish a daily LFD-ranked yard plan',
            rationaleTag: 'Cross-Trained Flex Bench',
            kpiDelta: { costImpact: -600, otifDelta: 3, leadTimeDelta: -1, complianceRisk: -8 },
            quality: 'optimal',
            outcomeSummary: 'Internal flex bench absorbs future sick days effortlessly with zero temp-labor safety risks.',
            mentorExplanation:
              'A cross-trained skills matrix is the cheapest, safest buffer against warehouse absenteeism.',
          },
          {
            id: 'opt-2b',
            label: 'Do nothing and rely on mandatory 14-hour shifts whenever someone calls out',
            rationaleTag: 'Burnout & Turnover Risk',
            kpiDelta: { costImpact: -3200, otifDelta: -3, leadTimeDelta: 1, complianceRisk: 12 },
            quality: 'risky',
            outcomeSummary: 'Fatigue drives two more operators to quit the following month.',
            mentorExplanation:
              'Excessive mandatory overtime spikes turnover and forklift accident rates.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Sequence warehouse yards by Last Free Day and backorder urgency, never compromise forklift OSHA certification, and maintain a cross-trained internal bench.',
  },

  // 20. Monthly Logistics Budget Variance & Executive Readout
  {
    id: 'scn-20-budget-variance',
    number: 20,
    title: 'Monthly Logistics Budget Variance & VP Executive Readout',
    difficulty: 'Managerial',
    competency: 'analytics',
    domain: 'Freight Finance & Executive Reporting',
    estimatedMinutes: 7,
    summary:
      'Q3 freight spend came in 11% over budget (+$242,000 variance on a $2.2M budget). The VP of Operations wants a 3-slide executive readout tomorrow explaining exact root causes and a Q4 recovery plan.',
    glossaryTerms: ['Spot Market', 'D&D', 'Dim Weight', 'LTL', 'QBR'],
    baselineKpis: { otif: 93, leadTimeDays: 6, complianceRisk: 10, budgetReserve: 40000 },
    stages: [
      {
        stageTitle: 'Stage 1: Decomposing the $242,000 Variance (Price vs. Volume vs. Behavior)',
        situationBrief:
          'You mine the TMS freight ledger for Q3. Raw unit volume actually grew +3% (+$66k justified volume variance). The remaining $176k "controllable" overspend breaks down into: $94k urgent spot air/team expedites from late Sales order changes, $52k port Demurrage & Detention, and $30k parcel Dim-Weight surcharges from oversized boxes.',
        hint: 'Executives love a clean "Variance Bridge" separating Uncontrollable/Volume growth ($66k) from Controllable Operational Leaks ($176k), paired with specific owner-assigned fixes!',
        documents: [
          {
            type: 'erp',
            title: 'Q3 Freight Ledger Variance Bridge (+$242,000)',
            subtitle: 'Budget: $2,200,000 · Actual: $2,442,000 (+11.0%)',
            fields: [
              { label: 'Volume Growth (+3% units)', value: '+$66,000 (Good variance — revenue grew!)', highlight: 'normal' },
              { label: 'Unapproved Spot Expediting', value: '+$94,000 (39% of total variance)', highlight: 'critical' },
              { label: 'Port Demurrage & Detention', value: '+$52,000 (Late customs docs)', highlight: 'critical' },
              { label: 'Parcel Dim-Weight Penalties', value: '+$30,000 (Box cartonization gap)', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Present a crisp Variance Bridge separating +$66k healthy volume growth from $176k controllable leaks, with 3 dated Q4 counter-measures (VP expedite approval gate, pre-arrival customs audit, right-sized parcel boxes)',
            rationaleTag: 'Executive Variance Bridge + Action Plan',
            kpiDelta: { costImpact: 148000, otifDelta: 3, leadTimeDelta: -1, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'VP praises your clarity, signs off on the Expedite Approval Policy immediately, and Q4 controllable variance drops 82%!',
            mentorExplanation:
              'Never walk into an executive budget review blaming "inflation" vaguely. Splitting Volume vs. Rate vs. Operational Behavior (Expedites, D&D, Dim Weight) proves executive readiness on Day 1.',
          },
          {
            id: 'opt-1b',
            label: 'Blame "market freight inflation" across the board and ask Finance to raise Q4 budget by 15%',
            rationaleTag: 'Unanalytical Excuse',
            kpiDelta: { costImpact: -90000, otifDelta: -2, leadTimeDelta: 0, complianceRisk: 10 },
            quality: 'risky',
            outcomeSummary: 'Finance pulls the raw invoices, spots $52k in preventable demurrage, and loses trust in Logistics leadership.',
            mentorExplanation:
              'Always own controllable operational leaks with data before Finance finds them for you.',
          },
          {
            id: 'opt-1c',
            label: 'Freeze ALL expedited freight permanently starting tomorrow without telling Sales or Customers',
            rationaleTag: 'Blunt Cost Freeze',
            kpiDelta: { costImpact: -40000, otifDelta: -14, leadTimeDelta: 4, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'Spot spend falls, but two VIP hospital orders miss SLAs and incur $40k in penalties.',
            mentorExplanation:
              'An Expedite Approval Gate (requiring ROI/margin sign-off) eliminates wasteful expedites while still allowing justified VIP rescues.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Institutionalizing Weekly Spend Visibility',
        situationBrief:
          'The VP asks how we make sure we never wait until Day 90 of a quarter to discover a $94,000 expedite leak.',
        hint: 'Track "Freight Cost per Unit Shipped" and "Expedite % of Total Freight" weekly with an automated budget-burn alert.',
        documents: [
          {
            type: 'email',
            title: 'VP Follow-Up Request',
            subtitle: 'Q4 Operating Rhythm',
            fields: [
              { label: 'Target Q4 Freight % of Sales', value: '≤ 4.8% (Q3 spiked to 5.4%)', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Launch a weekly Freight Cost/Unit & Expedite-Reason Code tracker requiring reason codes (Supplier Late, Sales Rush, WMS Miss) on every spot load',
            rationaleTag: 'Reason-Coded Weekly Accrual Tracker',
            kpiDelta: { costImpact: 32000, otifDelta: 2, leadTimeDelta: 0, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Visibility immediately cuts non-essential Sales rush expedites in half and keeps Q4 2.1% under budget.',
            mentorExplanation:
              'Assigning root-cause Reason Codes to every expedited shipment makes upstream departments accountable for the freight costs their last-minute changes create.',
          },
          {
            id: 'opt-2b',
            label: 'Keep reviewing freight bills only once per quarter after accounting closes',
            rationaleTag: 'Rearview Mirror Finance',
            kpiDelta: { costImpact: -25000, otifDelta: -1, leadTimeDelta: 0, complianceRisk: 4 },
            quality: 'acceptable',
            outcomeSummary: 'Leaks continue undetected for months at a time.',
            mentorExplanation:
              'Weekly freight accruals and reason codes turn Logistics Finance from reactive accounting into proactive cost control.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Build executive freight variance readouts as a Volume + Rate + Operational Behavior bridge (Expedites, D&D, Dim Weight), then enforce weekly reason-coded tracking.',
  },
];
