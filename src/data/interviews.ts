import type { InterviewRole } from '../types';

export const INTERVIEW_ROLES: InterviewRole[] = [
  {
    id: 'logistics-coordinator',
    title: 'Logistics Coordinator',
    level: 'Entry-Level / Graduate',
    focusAreas: ['Carrier Triage', 'Incoterms 2020', 'Freight Docs', 'D&D Avoidance', 'OTIF'],
    summary:
      'Focuses on day-to-day shipment execution, customs packet auditing, carrier exception management, and proactive customer communication.',
    questions: [
      {
        id: 'lc-1',
        roleId: 'logistics-coordinator',
        type: 'Behavioral (STAR)',
        prompt:
          'Tell me about a time you had to juggle multiple urgent deadlines or resolve an unexpected disruption with limited resources. (Even if you have no prior corporate logistics job, draw from university, part-time, or team project experience.)',
        hint: 'Use Situation → Task → Action → Result. Mention how you triaged by urgency/impact, communicated proactively, and include at least one concrete number.',
        starTemplate: {
          situation: 'During my final-year supply chain capstone (or part-time retail role), our team faced a sudden...',
          task: 'I was responsible for prioritizing deliverables and keeping our 100% on-time deadline intact...',
          action: 'First, I triaged tasks by deadline and impact, contacted stakeholders proactively with updated ETAs, and reallocated...',
          result: 'We delivered 100% on time (0 missed milestones) and cut turnaround time by 25%.',
        },
        keyConcepts: ['prioritize', 'triage', 'communicate', 'deadline', 'proactive', 'result'],
        modelAnswer:
          'Situation: During my university capstone logistics case and part-time stockroom role, two peak deliveries arrived late while 150 online orders faced a 4:00 PM cutoff. Task: I needed to protect customer deadlines without causing picking errors. Action: I triaged strictly by carrier cutoff—deferring non-urgent shelf restock, batching priority orders, and messaging customers whose items needed next-day dispatch. Result: We hit 98% on-time fulfillment with zero wrong-item returns and received praise from the shift lead.',
        rubricNotes: 'Look for structured STAR flow, calm triage under pressure, proactive communication, and a measurable outcome.',
      },
      {
        id: 'lc-2',
        roleId: 'logistics-coordinator',
        type: 'Technical Math',
        prompt:
          'An air freight shipment consists of 10 cartons, each measuring 50 cm × 40 cm × 30 cm and weighing 7 kg actual weight. Using the IATA air divisor of 6,000 cm³/kg, what is the total chargeable weight and why does it matter?',
        hint: 'Volume per carton = 50 × 40 × 30 = 60,000 cm³. Divide by 6,000 = 10 kg volumetric weight per carton vs 7 kg actual weight.',
        keyConcepts: ['100 kg', 'volumetric', 'dimensional', '70 kg', '6000', 'higher', 'chargeable'],
        modelAnswer:
          'Each carton volume is 50 × 40 × 30 = 60,000 cm³. Dividing by the IATA air divisor (6,000) gives 10 kg volumetric weight per carton, or 100 kg total volumetric weight. Total actual scale weight is 10 × 7 = 70 kg. Because airlines bill the higher of actual or volumetric weight, the chargeable weight is 100 kg. This matters because oversized cartons create a 43% dim-weight surcharge that right-sized packaging can eliminate.',
        rubricNotes: 'Must calculate 100 kg chargeable weight vs 70 kg actual and explain carrier dim-weight billing impact.',
      },
      {
        id: 'lc-3',
        roleId: 'logistics-coordinator',
        type: 'SAP Workflow',
        prompt:
          'A container arrives at port under Incoterms® 2020 CIF Los Angeles, and your customs broker flags a Commercial Invoice mismatch with the Packing List. Walk me through your exact steps to avoid Demurrage & Detention.',
        hint: 'Mention who is Importer of Record under CIF, never editing the invoice yourself, requesting a signed supplier amendment, tracking Last Free Day (LFD), and pre-scheduling drayage.',
        keyConcepts: ['CIF', 'importer of record', 'amended', 'supplier', 'Last Free Day', 'demurrage', 'drayage'],
        modelAnswer:
          'Under CIF Los Angeles, my company is the Importer of Record (even though the seller paid ocean freight). First, I would NEVER alter the invoice PDF myself. I would immediately contact the supplier for a signed amended Commercial Invoice matching the PO and verified Packing List counts/weights, forward it to our licensed customs broker for expedited entry, check the terminal Last Free Day (LFD), and pre-book drayage pickup the moment customs releases so we avoid $250+/day demurrage.',
        rubricNotes: 'Must recognize buyer = IOR under CIF, strict customs compliance (no self-editing), and LFD/drayage urgency.',
      },
    ],
  },
  {
    id: 'inventory-analyst',
    title: 'Supply Chain / Inventory Analyst',
    level: 'Entry-Level / Junior Analyst',
    focusAreas: ['EOQ & Safety Stock', 'ABC-XYZ', 'Bullwhip Effect', 'Excel/CSV Triage', 'Forecasting'],
    summary:
      'Tests quantitative fluency with inventory optimization formulas, messy data cleaning, working capital trade-offs, and S&OP alignment.',
    questions: [
      {
        id: 'ia-1',
        roleId: 'inventory-analyst',
        type: 'Technical Math',
        prompt:
          'A SKU sells 50 units/day with a 12-day supplier lead time and 140 units of Safety Stock. What is the Reorder Point (ROP)? If supplier lead time suddenly stretches to 18 days, what happens to both ROP and Safety Stock?',
        hint: 'Baseline ROP = (50 × 12) + 140 = 740 units. Longer lead time increases BOTH expected lead-time demand AND Safety Stock (since σ_dLT scales with √L and σ_L).',
        keyConcepts: ['740', '50', '12', '140', 'safety stock', 'increase', 'lead time', '1040'],
        modelAnswer:
          'Baseline ROP = (Avg Daily Demand × Lead Time) + Safety Stock = (50 × 12) + 140 = 740 units. If lead time jumps to 18 days, expected demand during lead time increases by 300 units (to 900 units), AND Safety Stock must also increase because exposure to demand variability scales with √L (and any added lead-time variance σ_L). So ROP will rise above 1,040 units—meaning we must update ERP master data immediately to prevent a stockout.',
        rubricNotes: 'Must solve 740 units accurately and recognize that longer lead time increases both cycle lead-time demand and required safety stock.',
      },
      {
        id: 'ia-2',
        roleId: 'inventory-analyst',
        type: 'Behavioral (STAR)',
        prompt:
          'Describe a time you discovered errors or anomalies in a dataset or spreadsheet and how you cleaned and presented the insights to stakeholders.',
        hint: 'Draw from coursework, Excel projects, or LogiSim Pro’s CSV Triage Lab (e.g., duplicates, negative lead times, demand outliers).',
        starTemplate: {
          situation: 'While analyzing an inventory dataset of SKU demand and lead times...',
          task: 'I needed to calculate accurate ABC classifications and safety stock targets...',
          action: 'I audited for duplicate SKUs, negative lead times, zero unit costs, and 100x demand typos before running formulas...',
          result: 'Cleaning those 4 anomaly types prevented a $180k over-ordering error and gave leadership a trustworthy ABC-XYZ plan.',
        },
        keyConcepts: ['duplicate', 'outlier', 'clean', 'ABC', 'verify', 'impact', 'audit'],
        modelAnswer:
          'Situation: While preparing an ABC-XYZ inventory model on a raw ERP CSV extract, the initial safety stock totals looked wildly inflated. Task: I needed to validate data integrity before leadership locked Q4 purchase orders. Action: I audited for duplicate SKUs, negative lead times caused by swapped dates, $0 missing unit costs, and a 100x demand typo, documenting every correction in an audit tab. Result: Cleaning the anomalies fixed 3 misclassified A-items and prevented $120,000 in unnecessary inventory spend.',
        rubricNotes: 'Highlights data skepticism, specific anomaly checks, and business impact.',
      },
      {
        id: 'ia-3',
        roleId: 'inventory-analyst',
        type: 'Rapid-Fire',
        prompt:
          'Finance demands a 15% reduction in total inventory dollars while Sales insists on protecting 98% OTIF. How do you balance both using ABC-XYZ segmentation?',
        hint: 'Never cut every SKU blindly by 15%! Explain how to shift cash out of slow-moving C/Z stock while protecting A/X hero items.',
        keyConcepts: ['ABC', 'XYZ', 'C-items', 'A-items', 'obsolete', 'working capital', 'OTIF'],
        modelAnswer:
          'Never apply a blanket 15% cut across all SKUs. Using ABC-XYZ segmentation, I would aggressively reduce excess/obsolete CZ and BZ slow-movers (liquidating >180 DOS stock and switching erratic CZ items to Make-to-Order), while tightening MOQs on B-items. That frees up more than 15% in working capital while allowing us to keep full safety stock on high-velocity AX/AY items that drive 80% of revenue and protect 98% OTIF.',
        rubricNotes: 'Must reject blanket cuts and tie ABC-XYZ tiers directly to cash vs. service level.',
      },
    ],
  },
  {
    id: 'procurement-buyer',
    title: 'Procurement Buyer',
    level: 'Entry-Level / Junior Buyer',
    focusAreas: ['TCO Analysis', 'Should-Cost Negotiation', 'RFP Normalization', '3-Way Match', 'Supplier Risk'],
    summary:
      'Evaluates commercial negotiation skills, Total Cost of Ownership modeling, contract protections, and supplier quality recovery.',
    questions: [
      {
        id: 'pb-1',
        roleId: 'procurement-buyer',
        type: 'Technical Math',
        prompt:
          'Supplier A quotes $20/unit overseas with $3.00 freight/duty and a 5% defect rate (rework costs $40/defect). Supplier B quotes $24.00/unit locally with $0.50 freight and 0.5% defects ($40 rework). Which supplier has the lower Total Cost of Ownership (TCO)?',
        hint: 'Add Unit Price + Freight/Duty + (Defect Rate × $40) for both suppliers!',
        keyConcepts: ['25.00', '24.70', 'Supplier B', 'TCO', 'defect', 'freight', '0.30'],
        modelAnswer:
          'Supplier A TCO = $20.00 + $3.00 freight + (5% × $40 = $2.00 defect cost) = $25.00/unit. Supplier B TCO = $24.00 + $0.50 freight + (0.5% × $40 = $0.20 defect cost) = $24.70/unit. Supplier B wins by $0.30/unit—plus local sourcing drastically shortens lead times and lowers required safety stock!',
        rubricNotes: 'Must accurately compute $25.00 vs $24.70 and mention secondary lead-time/safety-stock benefits.',
      },
      {
        id: 'pb-2',
        roleId: 'procurement-buyer',
        type: 'Behavioral (STAR)',
        prompt:
          'A sole-source supplier demands an abrupt 14% mid-contract price hike citing raw material inflation. How would you prepare and negotiate back without shutting down production?',
        hint: 'Reference Should-Cost modeling, checking commodity indices, enforcing contract notice periods, proposing a two-way index, and qualifying a backup (80/20 split).',
        starTemplate: {
          situation: 'Facing an abrupt mid-contract 14% surcharge demand on a critical component...',
          task: 'Protect margin and keep production supplied without bluffing a walkout we cannot execute...',
          action: 'I would build a Should-Cost breakdown from raw material indices, enforce the contract notice clause, and propose a two-way indexed pass-through...',
          result: 'Contain the hike to verified index impact (~4–5%) while initiating an 80/20 dual-source qualification.',
        },
        keyConcepts: ['should-cost', 'index', 'contract', 'two-way', 'dual-source', 'notice'],
        modelAnswer:
          'First, I would review the contract’s price-adjustment notice clause and build a Should-Cost breakdown showing raw material share × actual market index change (e.g., 40% resin × 9% rise = 3.6% true impact, not 14%). In the meeting, I would keep a collaborative tone, share the data, reject an arbitrary flat surcharge, and propose a two-way commodity index clause so prices drop when markets cool. Simultaneously, I would launch an 80/20 secondary supplier qualification to remove sole-source risk.',
        rubricNotes: 'Demonstrates analytical negotiation rather than emotional bargaining or reckless threats.',
      },
      {
        id: 'pb-3',
        roleId: 'procurement-buyer',
        type: 'SAP Workflow',
        prompt:
          'Explain SAP’s 3-Way Match (ME21N, MIGO, MIRO) and what you do when a supplier’s invoice triggers a Quantity or Price Variance block.',
        hint: 'Define the 3 documents compared, explain DQ/PP blocks, and outline invoice reduction / credit memo resolution.',
        keyConcepts: ['ME21N', 'MIGO', 'MIRO', '3-way match', 'tolerance', 'credit memo', 'block'],
        modelAnswer:
          'SAP’s 3-Way Match compares (1) the Purchase Order (ME21N), (2) the physical Goods Receipt (MIGO Movement 101), and (3) the Vendor Invoice (MIRO). If billed quantity exceeds MIGO receipt (DQ block) or billed price exceeds PO price beyond tolerance (PP block), SAP automatically blocks payment. As a buyer, I verify the receiving tally, never fake a MIGO posting, confirm the contracted PO price, and request a vendor Credit Memo or post an Invoice Reduction so AP pays only verified goods.',
        rubricNotes: 'Must accurately tie ME21N, MIGO, and MIRO together and uphold audit controls.',
      },
    ],
  },
  {
    id: 'warehouse-supervisor',
    title: 'Warehouse Operations Supervisor',
    level: 'Entry-Level Supervisor / Area Manager',
    focusAreas: ['OTIF & Dock-to-Stock', 'Wave/Batch Picking', 'Safety & Labor Triage', 'Cycle Counting', 'Slotting'],
    summary:
      'Designed for Amazon Area Manager, 3PL Supervisor, and DC Leadership interviews emphasizing floor metrics, safety, and peak execution.',
    questions: [
      {
        id: 'ws-1',
        roleId: 'warehouse-supervisor',
        type: 'Behavioral (STAR)',
        prompt:
          'It is Monday at 6:30 AM, two forklift operators called out sick, 14 inbound containers are waiting (4 hit detention tomorrow), and outbound carrier cutoffs are at 4:30 PM. Walk me through your shift plan.',
        hint: 'Safety first (never use uncertified operators), triage by LFD detention & outbound backorders, cross-dock urgent boxes, use targeted voluntary OT, and reschedule low-urgency boxes.',
        starTemplate: {
          situation: 'Down 2 certified forklift operators on a 14-container Monday peak...',
          task: 'Protect zero safety incidents, avoid port detention, and hit 4:30 PM outbound SLA...',
          action: 'Sequenced yard by LFD & urgent backorder SKUs, cross-docked priority freight, used 2h voluntary OT, and shifted non-urgent containers with 5+ free days to Tuesday...',
          result: 'Zero OSHA violations, $0 detention fees, and 99%+ outbound OTIF.',
        },
        keyConcepts: ['safety', 'certified', 'detention', 'LFD', 'cross-dock', 'cutoff', 'prioritize'],
        modelAnswer:
          'First rule: zero safety compromises—I will never place an uncertified associate on a forklift. Second, I triage the yard by financial & customer urgency instead of arrival order: prioritize the 4 containers hitting Last Free Day detention and any containers holding urgent outbound backorders (cross-docking those straight to pack). Third, I authorize 2 hours of voluntary overtime for certified drivers and push 3–4 containers with 5+ free days to Tuesday morning. Long-term, I cross-train 3 leads for OSHA forklift certification.',
        rubricNotes: 'Safety non-negotiable + LFD/backorder prioritization + cross-training root fix.',
      },
      {
        id: 'ws-2',
        roleId: 'warehouse-supervisor',
        type: 'Technical Math',
        prompt:
          'Your fulfillment center shipped 500 orders yesterday: 480 were On-Time, 475 were In-Full, and 460 were BOTH On-Time and In-Full. What is your true OTIF %, and why did it drop below 95%?',
        hint: 'OTIF = 460 / 500 = 92.0%. Note that 20 orders were late and 25 had shortages/mis-picks.',
        keyConcepts: ['92%', '460', '500', 'both', 'root cause', 'pick', 'carrier'],
        modelAnswer:
          'True OTIF is 460 ÷ 500 = 92.0%—you never average On-Time (96%) and In-Full (95%). To recover above 95%, I would split the 40 failed orders into root-cause buckets: 20 On-Time misses (check late wave releases or carrier cutoffs in VL06O) and 25 In-Full misses (audit stockouts, slotting look-alike SKUs, and RF barcode scan compliance).',
        rubricNotes: 'Must calculate 92.0% accurately and split On-Time vs. In-Full corrective actions.',
      },
      {
        id: 'ws-3',
        roleId: 'warehouse-supervisor',
        type: 'Rapid-Fire',
        prompt:
          'A picker finds 120 units in a bin where WMS shows 400 units. What do you do before authorizing a cycle count write-off?',
        hint: 'Trace recent ASNs, open unconfirmed putaway Warehouse Tasks, GR-STAGE, and adjacent overflow bins.',
        keyConcepts: ['trace', 'ASN', 'putaway', 'adjacent', 'overflow', 'write-off', 'recount'],
        modelAnswer:
          'Never post an immediate write-off! First, check WMS transaction logs for open/unconfirmed putaway Warehouse Tasks, unposted ASNs sitting in GR-STAGE, and adjacent or overflow bins where a pallet may have been mis-slotted. Only after a blind recount and full transaction audit do we post a variance through PI01/Difference Analyzer.',
        rubricNotes: 'Shows disciplined WMS root-cause investigation before financial write-off.',
      },
    ],
  },
  {
    id: 'sap-junior-analyst',
    title: 'SAP Logistics Junior Analyst',
    level: 'Entry-Level / Junior Consultant',
    focusAreas: ['SAP MM P2P', 'SAP SD O2C', 'SAP EWM & TM', 'ATP & V_V2', 'Error Troubleshooting'],
    summary:
      'Tailored for SAP Graduate Programs and Junior Functional Analyst roles covering S/4HANA T-codes, integration points, and ticket triage.',
    questions: [
      {
        id: 'sap-1',
        roleId: 'sap-junior-analyst',
        type: 'SAP Workflow',
        prompt:
          'Walk me end-to-end through the SAP S/4HANA Order-to-Cash (SD) document flow with exact T-codes and explain what happens to inventory and accounting at Post Goods Issue.',
        hint: 'VA01 → VL01N → VL02N (Pick & PGI, Mvt 601) → VF01. Mention COGS debit / Inventory credit at PGI and AR posting at VF01.',
        keyConcepts: ['VA01', 'VL01N', 'VL02N', 'PGI', 'VF01', 'COGS', 'ATP', '601'],
        modelAnswer:
          'Order-to-Cash begins in VA01 (Sales Order), which runs pricing, credit, and ATP checks. Next, VL01N creates the Outbound Delivery for the warehouse. In VL02N, we confirm picked quantities, pack HUs, and execute Post Goods Issue (PGI, Movement Type 601)—this is the critical MM-FI integration point that deducts Unrestricted inventory and posts Debit COGS / Credit Inventory. Finally, VF01 generates the Billing Document (F2) posting Customer Accounts Receivable and Revenue.',
        rubricNotes: 'Must state correct T-code sequence and financial/inventory impact of PGI.',
      },
      {
        id: 'sap-2',
        roleId: 'sap-junior-analyst',
        type: 'SAP Workflow',
        prompt:
          'A user opens an urgent support ticket: "Sales Order VA01 shows 0 ATP even though MMBE shows 300 units in our plant!" What are the top two reasons this happens in SAP?',
        hint: 'Reason 1: Stock is in Quality Inspection (Q) or Blocked stock instead of Unrestricted. Reason 2: All 300 Unrestricted units are already allocated/confirmed to earlier open Sales Orders (check CO09/MD04).',
        keyConcepts: ['Quality Inspection', 'Unrestricted', 'Blocked', 'allocated', 'CO09', 'MD04', 'V_V2'],
        modelAnswer:
          'First, in MMBE, those 300 units may be sitting in Quality Inspection (Q) or Blocked stock rather than Unrestricted-Use—requiring QA32 Usage Decision before ATP sees them. Second, even if all 300 are Unrestricted, CO09 or MD04 will show if they are already reserved/confirmed to earlier open Sales Orders or deliveries. If a VIP order needs priority, we run V_V2 (Backorder Rescheduling) to reallocate ATP cleanly.',
        rubricNotes: 'Must diagnose BOTH stock status (QA/Blocked) AND existing ATP allocation (CO09/V_V2).',
      },
      {
        id: 'sap-3',
        roleId: 'sap-junior-analyst',
        type: 'Rapid-Fire',
        prompt:
          'Explain how SAP EWM and SAP TM work together during outbound shipping, and what happens if a warehouse wave runs late before carrier cutoff.',
        hint: 'Mention Freight Units (TM) → Freight Order → EWM Wave (/SCWM/MON) → splitting delayed Freight Units off the Freight Order so the main truck leaves on time.',
        keyConcepts: ['Freight Unit', 'Freight Order', 'wave', '/SCWM/MON', 'split', 'cutoff'],
        modelAnswer:
          'SAP TM builds Freight Units from sales orders and consolidates them into carrier-assigned Freight Orders with strict loading cutoffs, while SAP EWM executes picking waves and HU loading via /SCWM/MON. If a wave runs late, we split the delayed Freight Units off the active Freight Order in SAP TM so the ready pallets PGI and depart on time before driver HOS expires, and re-tender the delayed pallets onto a recovery carrier.',
        rubricNotes: 'Demonstrates cross-module EWM ↔ TM integration fluency.',
      },
    ],
  },
];
