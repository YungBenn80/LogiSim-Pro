import type { CrisisScenario } from '../types';

export const SCENARIOS_PART_1: CrisisScenario[] = [
  // 1. Ocean Freight Disruption
  {
    id: 'scn-01-ocean-disruption',
    number: 1,
    title: 'Ocean Freight Disruption & Red Sea Rerouting',
    difficulty: 'Beginner',
    competency: 'transportation',
    domain: 'Ocean Freight & Expediting',
    estimatedMinutes: 6,
    summary:
      'Vessel MV Nordic Horizon carrying 4,000 high-margin winter heaters is rerouting around the Cape of Good Hope (+14 days). Your US DC has only 11 days of stock left before a major retail launch.',
    glossaryTerms: ['FCL', 'OTIF', 'Drayage', 'Spot Market', 'DOS'],
    baselineKpis: { otif: 96, leadTimeDays: 28, complianceRisk: 8, budgetReserve: 25000 },
    stages: [
      {
        stageTitle: 'Stage 1: Vessel Reroute Alert — Immediate Coverage Decision',
        situationBrief:
          'Your freight forwarder just emailed that MV Nordic Horizon is diverting around Africa. Arrival at Savannah slips by 14 days, leaving a 6-day stockout window for Retail Partner Apex Stores (whose OTIF penalty is $18,000).',
        hint: 'You do NOT need to air-freight all 4,000 units! Calculate how many units are needed to bridge the 6-day gap (roughly 25% of the PO) so you protect OTIF without blowing the entire budget.',
        documents: [
          {
            type: 'email',
            title: 'URGENT: Vessel Diversion Notice — B/L #HLCU-882910',
            subtitle: 'From: Marco Lin (Ocean Forwarder) · 08:12 AM',
            fields: [
              { label: 'Original ETA Savannah', value: 'Nov 12', highlight: 'normal' },
              { label: 'Revised ETA (Cape Route)', value: 'Nov 26 (+14 Days)', highlight: 'critical' },
              { label: 'Container Cargo', value: '1 × 40ft HC (4,000 units / 8,000 kg)', highlight: 'normal' },
            ],
            body: 'Supplier still holds 1,000 extra buffer units ready at Ningbo factory that can fly consolidated air freight in 4 days for $9,800, or all 4,000 units by full air charter for $41,000.',
          },
          {
            type: 'erp',
            title: 'Inventory Position — SKU-HTR-900',
            subtitle: 'SAP MD04 Snapshot · Plant 1000',
            fields: [
              { label: 'On-Hand Unrestricted', value: '1,650 units (11 DOS)', highlight: 'warning' },
              { label: 'Daily Demand Rate', value: '150 units / day', highlight: 'normal' },
              { label: 'Retailer OTIF Fine', value: '$18,000 if launch misses', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Air-freight a partial bridge batch (1,000 units = $9,800) while leaving the 40ft container on ocean',
            rationaleTag: 'Split-Mode Bridge Strategy',
            kpiDelta: { costImpact: -9800, otifDelta: 2, leadTimeDelta: -9, complianceRisk: 0 },
            quality: 'optimal',
            outcomeSummary: '1,000 units arrive in 4 days, extending DC coverage to 17.6 days—safely bridging until the ocean vessel docks.',
            mentorExplanation:
              'Classic supply chain best practice ("Air-Sea Split"). Instead of panic-flying an entire container ($41k), you air-freight ONLY the 6–7 days of demand needed to prevent the $18k OTIF penalty and lost sales.',
          },
          {
            id: 'opt-1b',
            label: 'Book an emergency full air charter for all 4,000 units ($41,000)',
            rationaleTag: 'Over-Expedite',
            kpiDelta: { costImpact: -41000, otifDelta: 2, leadTimeDelta: -14, complianceRisk: 0 },
            quality: 'risky',
            outcomeSummary: 'Stock arrives early, but freight spend exceeds your entire $25,000 budget reserve by $16,000.',
            mentorExplanation:
              'While OTIF is protected, paying $41,000 to avoid an $18,000 penalty destroys product margin. Finance will flag this as uncontrolled spot expediting.',
          },
          {
            id: 'opt-1c',
            label: 'Wait for the ocean container and tell Apex Stores the launch is delayed 6 days',
            rationaleTag: 'Accept Stockout',
            kpiDelta: { costImpact: -18000, otifDelta: -14, leadTimeDelta: 14, complianceRisk: 5 },
            quality: 'risky',
            outcomeSummary: 'Zero air cost, but Apex Stores assesses an $18,000 OTIF fine and cuts your Q1 shelf allocation.',
            mentorExplanation:
              'Doing nothing costs $18,000 in direct fines plus long-term commercial damage—far worse than a targeted $9,800 partial air bridge.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Destination Port Congestion & Inland Recovery',
        situationBrief:
          'MV Nordic Horizon finally nears Savannah, where berth congestion adds another 3-day gate queue. You need the 40ft container moved 320 miles inland to Atlanta DC before Friday afternoon.',
        hint: 'Pre-clearing customs 5 days before arrival and booking priority drayage avoids port demurrage and gets the box to your dock on time.',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Savannah Terminal Gate Advisory',
            subtitle: 'Port Operations Update',
            fields: [
              { label: 'Free Storage Period', value: '4 Business Days', highlight: 'normal' },
              { label: 'Demurrage After LFD', value: '$265 / day escalating', highlight: 'warning' },
              { label: 'Standard Rail Ramp Delay', value: '+5 Days backlog', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Pre-file Customs entry 5 days early and book a dedicated team drayage carrier ($1,450) directly to Atlanta DC',
            rationaleTag: 'Proactive Pre-Clear + Direct Drayage',
            kpiDelta: { costImpact: -1450, otifDelta: 1, leadTimeDelta: -3, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Container clears customs before discharge, pulls on Day 1 with $0 demurrage, and hits Atlanta DC Thursday evening.',
            mentorExplanation:
              'Pre-filing customs (wheels-up / 5 days prior to arrival) ensures the box is "Freight & Customs Released" the instant it hits the dock, eliminating demurrage and bypassing the congested rail ramp.',
          },
          {
            id: 'opt-2b',
            label: 'Use standard rail intermodal ($750) and wait until container discharges to start customs clearance',
            rationaleTag: 'Slow Sequential Clearance',
            kpiDelta: { costImpact: -2100, otifDelta: -6, leadTimeDelta: 6, complianceRisk: 6 },
            quality: 'risky',
            outcomeSummary: 'Late customs filing triggers 4 days of port demurrage ($1,060) plus rail backlog misses Friday receiving.',
            mentorExplanation:
              'Never wait until a ship docks to start customs brokerage. The $700 nominal rail savings were wiped out by $1,060+ in port demurrage and missed DC replenishment.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Bridge ocean disruptions with surgical partial air freight sized to your Days of Supply gap, then pre-clear customs ahead of vessel arrival to eliminate port demurrage.',
  },

  // 2. Customs Hold & Documentation Error
  {
    id: 'scn-02-customs-hold',
    number: 2,
    title: 'Customs Hold & Incoterms / Invoice Discrepancy',
    difficulty: 'Beginner',
    competency: 'globalTrade',
    domain: 'Global Trade & Customs',
    estimatedMinutes: 6,
    summary:
      'US Customs (CBP) just placed an intensive hold on your 20ft container at Port of Los Angeles. The Commercial Invoice says DDP with 320 cartons, while the PO says CIF and Packing List shows 350 cartons.',
    glossaryTerms: ['Incoterms CIF', 'Incoterms DDP', 'Commercial Invoice', 'Packing List', 'IOR', 'D&D'],
    baselineKpis: { otif: 94, leadTimeDays: 22, complianceRisk: 38, budgetReserve: 12000 },
    stages: [
      {
        stageTitle: 'Stage 1: Diagnosing the Customs Entry Block',
        situationBrief:
          'Your customs broker urgently flags two fatal errors: (1) Supplier printed "DDP Los Angeles" on the Commercial Invoice even though your PO was "CIF Los Angeles" and the supplier is NOT a registered US Importer of Record; (2) Invoice shows 320 cartons vs. 350 cartons on the Packing List and Bill of Lading.',
        hint: 'Never alter an official supplier invoice yourself! Request an amended Commercial Invoice from the supplier matching the PO (CIF) and verified 350-carton physical count, and notify your broker immediately.',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Customs Broker Hold Notice — Entry #881-4920112',
            subtitle: 'Pacific Licensed Brokerage · Priority Alert',
            fields: [
              { label: 'PO #45001120 Terms', value: 'CIF Los Angeles · 350 Cartons', highlight: 'normal' },
              { label: 'Commercial Invoice Terms', value: 'DDP Los Angeles · 320 Cartons', highlight: 'critical' },
              { label: 'Packing List & BoL Count', value: '350 Cartons / 5,250 kg', highlight: 'warning' },
              { label: 'Last Free Day (LFD)', value: 'Expires in 48 Hours', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Issue urgent request to supplier for an amended, signed Commercial Invoice (CIF Los Angeles, 350 cartons) and submit Broker Correction Packet',
            rationaleTag: 'Compliant Amendment',
            kpiDelta: { costImpact: -350, otifDelta: 2, leadTimeDelta: 1, complianceRisk: -28 },
            quality: 'optimal',
            outcomeSummary: 'Supplier sends corrected CI within 6 hours; broker files entry as US Buyer IOR under CIF and CBP releases cargo before LFD.',
            mentorExplanation:
              'Under CIF, YOUR company is the Importer of Record (IOR). Getting a legally re-issued Commercial Invoice from the exporter that matches the Packing List (350 cartons) and PO clears CBP cleanly with zero fraud exposure.',
          },
          {
            id: 'opt-1b',
            label: 'Edit the PDF invoice yourself in Acrobat to say CIF and 350 cartons to save time',
            rationaleTag: 'Compliance Violation',
            kpiDelta: { costImpact: -15000, otifDelta: -10, leadTimeDelta: 12, complianceRisk: 45 },
            quality: 'risky',
            outcomeSummary: 'CBP audits the altered document metadata, seizes the shipment, and opens a customs fraud investigation.',
            mentorExplanation:
              'NEVER forge or edit a supplier’s Commercial Invoice. Customs treats altered commercial documents as federal fraud (19 U.S.C. § 1592), triggering massive penalties and permanent red-flag inspections.',
          },
          {
            id: 'opt-1c',
            label: 'Tell the broker to clear only 320 cartons now and ignore the extra 30 cartons',
            rationaleTag: 'Under-Declaration',
            kpiDelta: { costImpact: -6500, otifDelta: -8, leadTimeDelta: 7, complianceRisk: 30 },
            quality: 'risky',
            outcomeSummary: 'CBP X-ray exam catches 30 undeclared cartons; triggers intensive VACIS exam, fines, and 7 days of demurrage.',
            mentorExplanation:
              'Every physical carton inside the container must be declared accurately. Undeclared goods trigger mandatory intensive exams and severe penalties.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Preventing Future Documentation Holds',
        situationBrief:
          'The container cleared customs with only $350 in amendment fees. Your Logistics Manager asks what SOP change you will implement before the next 12 containers sail.',
        hint: 'Catch document mismatches BEFORE the vessel sails, not after it reaches destination port.',
        documents: [
          {
            type: 'email',
            title: 'RE: Post-Mortem on Entry #881-4920112',
            subtitle: 'From: Director of Global Trade',
            fields: [
              { label: 'Upcoming Volume', value: '12 FCLs / Quarter from this Supplier', highlight: 'normal' },
              { label: 'Root Cause', value: 'No pre-shipment document audit gate', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Mandate a "Greenlight Doc Audit" 48 hours before vessel loading verifying PO = CI = PL = BoL (Incoterms, HS, Cartons, Weight)',
            rationaleTag: 'Upstream Document Gate',
            kpiDelta: { costImpact: 2400, otifDelta: 3, leadTimeDelta: -2, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: 'Next 12 shipments clear customs 100% automatically with zero holds or demurrage.',
            mentorExplanation:
              'Preventative upstream doc audits cost 10 minutes per shipment and save thousands in port demurrage and broker re-filing fees.',
          },
          {
            id: 'opt-2b',
            label: 'Keep current process and just pay the customs broker extra to fix mistakes after arrival',
            rationaleTag: 'Reactive Firefighting',
            kpiDelta: { costImpact: -3600, otifDelta: -2, leadTimeDelta: 3, complianceRisk: 8 },
            quality: 'acceptable',
            outcomeSummary: 'Broker catches some issues later, but recurring arrival holds keep eroding your free days.',
            mentorExplanation:
              'Brokers cannot legally invent missing supplier data at arrival—fixing upstream at origin is always faster and cheaper.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Never alter supplier invoices yourself. Enforce a pre-shipment 4-way document audit (PO = Commercial Invoice = Packing List = Bill of Lading) before cargo sails.',
  },

  // 3. Supplier Quality Failure
  {
    id: 'scn-03-supplier-quality',
    number: 3,
    title: 'Supplier Quality Failure (18% Defect Rate)',
    difficulty: 'Intermediate',
    competency: 'procurement',
    domain: 'Supplier Quality & Recovery',
    estimatedMinutes: 7,
    summary:
      'Incoming QC found an 18% dimensional defect rate on 2,000 aluminum housings delivered 4 days before a major factory assembly run. Stopping the line costs $9,000/day.',
    glossaryTerms: ['CAPA', 'Chargeback', 'Quarantine', 'TCO', 'MIGO'],
    baselineKpis: { otif: 95, leadTimeDays: 14, complianceRisk: 15, budgetReserve: 20000 },
    stages: [
      {
        stageTitle: 'Stage 1: Containment & Production Continuity',
        situationBrief:
          'You need 1,800 good housings by Monday morning. Your receiving bay holds 2,000 housings (~1,640 good, ~360 defective). A qualified backup vendor in Ohio can air-ship 400 certified units by Sunday for $4,600.',
        hint: 'Quarantine the whole lot in Quality Inspection first, run 100% containment sorting on the 2,000 units to harvest ~1,640 good parts, AND expedite only the ~360–400 shortage from the backup vendor.',
        documents: [
          {
            type: 'erp',
            title: 'Quality Inspection Alert — Lot #ALU-2611',
            subtitle: 'QA Lab Report · Receiving Dock 3',
            fields: [
              { label: 'Lot Received', value: '2,000 units (18% sample fail)', highlight: 'critical' },
              { label: 'Production Requirement', value: '1,800 good units by Monday 07:00', highlight: 'warning' },
              { label: 'Factory Line-Down Cost', value: '$9,000 / day', highlight: 'critical' },
              { label: 'Backup Vendor Air Quote', value: '400 units = $4,600 (Sun ETA)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Block lot in QA, run 100% containment sort ($1,400) to salvage ~1,640 good units, and air-ship 400 certified units from backup vendor ($4,600) with chargeback notice',
            rationaleTag: 'Sort + Dual-Source Bridge',
            kpiDelta: { costImpact: -6000, otifDelta: 2, leadTimeDelta: 0, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: 'Assembly line runs Monday at 100% output with zero defective parts reaching customers.',
            mentorExplanation:
              'Combining 100% containment sorting with a targeted backup expedite keeps the $9k/day line running while keeping defective units strictly out of customer hands.',
          },
          {
            id: 'opt-1b',
            label: 'Release the batch as-is to the assembly line and let assemblers eyeball bad parts',
            rationaleTag: 'Quality Escape Risk',
            kpiDelta: { costImpact: -24000, otifDelta: -15, leadTimeDelta: 4, complianceRisk: 40 },
            quality: 'risky',
            outcomeSummary: 'Defective housings jam assembly presses and escape into field units, triggering a $24k warranty recall.',
            mentorExplanation:
              'Never release a failed QA batch into production without formal 100% containment screening—field failures cost 10x more than sorting.',
          },
          {
            id: 'opt-1c',
            label: 'Reject the entire 2,000-unit lot and shut down the factory for 5 days waiting on replacement',
            rationaleTag: 'Full Line Shutdown',
            kpiDelta: { costImpact: -45000, otifDelta: -18, leadTimeDelta: 5, complianceRisk: -5 },
            quality: 'risky',
            outcomeSummary: 'Zero quality risk, but 5 days of line downtime costs $45,000 and misses customer deliveries.',
            mentorExplanation:
              'Pure rejection without containment or backup sourcing destroys OTIF and incurs avoidable $45k downtime.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Commercial Recovery & Root Cause (CAPA)',
        situationBrief:
          'Production stayed on schedule! Now you must recover your $6,000 sorting + air expedite cost and prevent this defect from recurring on next month’s PO.',
        hint: 'Use formal supplier debit memo / chargeback backed by QA data and require a 5-Why CAPA before lifting 100% incoming inspection.',
        documents: [
          {
            type: 'email',
            title: 'Vendor Response — CastTech Industries',
            subtitle: 'From: Account Director · CastTech',
            fields: [
              { label: 'Direct Recovery Claim', value: '$6,000 (Sorting + Air Freight)', highlight: 'warning' },
              { label: 'Vendor Offer', value: 'Offers free replacement parts only; resists freight chargeback', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Issue formal $6,000 Chargeback Debit Memo with QA evidence and require signed 8D/CAPA report + pre-shipment CoC before next release',
            rationaleTag: 'Chargeback + Formal CAPA',
            kpiDelta: { costImpact: 5500, otifDelta: 2, leadTimeDelta: -1, complianceRisk: -8 },
            quality: 'optimal',
            outcomeSummary: 'Vendor accepts $5,500 credit memo, recalibrates CNC tooling, and next 3 batches arrive at 0.2% defects.',
            mentorExplanation:
              'Documented evidence + contractual quality clauses recover expedite costs while CAPA fixes the actual manufacturing root cause.',
          },
          {
            id: 'opt-2b',
            label: 'Absorb the $6,000 internally to keep the supplier relationship friendly',
            rationaleTag: 'Unrecovered Margin Loss',
            kpiDelta: { costImpact: 0, otifDelta: 0, leadTimeDelta: 0, complianceRisk: 10 },
            quality: 'acceptable',
            outcomeSummary: 'Relationship stays smooth, but the supplier never fixes their tooling and defects repeat next month.',
            mentorExplanation:
              'Absorbing vendor quality failures removes financial accountability and invites repeat escapes.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Quarantine first, bridge production with containment sorting + targeted backup supply, then close the loop with a documented chargeback and CAPA.',
  },

  // 4. Warehouse Peak-Season Bottleneck
  {
    id: 'scn-04-warehouse-peak',
    number: 4,
    title: 'Warehouse Peak-Season Bottleneck & SLA Crunch',
    difficulty: 'Beginner',
    competency: 'warehousing',
    domain: 'Warehouse Operations',
    estimatedMinutes: 6,
    summary:
      'Black Friday volume hit 180% of baseline. Six inbound containers are stacked at the dock while 1,400 same-day e-commerce orders risk missing the 5:00 PM parcel cutoff, and pick accuracy just slid to 97.4%.',
    glossaryTerms: ['Wave Picking', 'Cross-Docking', 'Dock-to-Stock', 'Slotting', 'OTIF'],
    baselineKpis: { otif: 92, leadTimeDays: 2, complianceRisk: 12, budgetReserve: 10000 },
    stages: [
      {
        stageTitle: 'Stage 1: Inbound Congestion vs. Outbound Carrier Cutoff',
        situationBrief:
          'It is 11:00 AM. You have 18 warehouse associates on shift. Two inbound containers hold high-demand promo SKUs that are on backorder for today’s outbound e-commerce orders; four hold replenishment stock not needed for 10 days.',
        hint: 'Protect today’s 5:00 PM outbound SLA first! Cross-dock ONLY the 2 urgent containers holding backordered SKUs and shift the team from discrete picking to Batch/Wave picking.',
        documents: [
          {
            type: 'erp',
            title: 'WMS Live Floor Board — 11:00 AM',
            subtitle: 'Fulfillment Center #2',
            fields: [
              { label: 'Pending Outbound Orders', value: '1,400 orders (Cutoff 5:00 PM)', highlight: 'critical' },
              { label: 'Current Pick Method', value: 'Discrete (42 lines/hr)', highlight: 'warning' },
              { label: 'Inbound Yard Queue', value: '2 Urgent Promo + 4 Regular Replenishment FCLs', highlight: 'warning' },
              { label: 'Pick Accuracy (Today)', value: '97.4% (Target ≥ 99.5%)', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Cross-dock the 2 urgent promo containers directly to packing, defer the 4 non-urgent containers to night shift, and switch pickers to Batch/Wave Picking',
            rationaleTag: 'Priority Cross-Dock + Wave Picking',
            kpiDelta: { costImpact: -1200, otifDelta: 6, leadTimeDelta: -1, complianceRisk: -4 },
            quality: 'optimal',
            outcomeSummary: 'Pick rate jumps from 42 to 62 lines/hr (+47%); 98.5% of e-commerce orders make the 5:00 PM trailer!',
            mentorExplanation:
              'Never unload non-urgent replenishment during an outbound cutoff crisis. Cross-docking only the backordered promo containers + switching to Wave/Batch picking multiplies throughput immediately.',
          },
          {
            id: 'opt-1b',
            label: 'Pull half the pickers off outbound to unload all 6 inbound containers so the yard looks clean',
            rationaleTag: 'Wrong Priority',
            kpiDelta: { costImpact: -4800, otifDelta: -16, leadTimeDelta: 2, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'Yard looks empty, but 520 e-commerce orders miss the 5:00 PM FedEx cutoff, triggering angry cancellations.',
            mentorExplanation:
              'Always prioritize revenue-generating outbound SLAs and urgent backorder stock ahead of non-urgent inbound putaway.',
          },
          {
            id: 'opt-1c',
            label: 'Skip barcode scan verification at packing stations to move boxes faster',
            rationaleTag: 'Accuracy Collapse',
            kpiDelta: { costImpact: -7200, otifDelta: -12, leadTimeDelta: 1, complianceRisk: 18 },
            quality: 'risky',
            outcomeSummary: 'Shipments leave fast, but pick accuracy crashes to 91%, generating 120 wrong-item returns and reshipments.',
            mentorExplanation:
              'Speed without barcode scan verification destroys In-Full accuracy and doubles reverse logistics costs.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Fixing Pick Accuracy & Congestion for Tomorrow',
        situationBrief:
          'You survived today’s cutoff, but 3 more peak days remain. Pick errors came from temporary workers grabbing look-alike SKUs slotted side-by-side in dark back aisles.',
        hint: 'Re-slot top 30 peak velocity SKUs into golden-zone pick faces and enforce mandatory RF barcode scan verification.',
        documents: [
          {
            type: 'erp',
            title: 'Error Root-Cause Log',
            subtitle: 'WMS Quality Audit',
            fields: [
              { label: 'Top Error Source', value: '68% mis-picks on adjacent look-alike SKUs', highlight: 'critical' },
              { label: 'Travel Time %', value: '54% of picker shift spent walking', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Run overnight golden-zone re-slotting for top 30 promo SKUs (separating look-alikes) and lock mandatory RF UPC scan validation',
            rationaleTag: 'Slotting + Scan-Lock',
            kpiDelta: { costImpact: -900, otifDelta: 4, leadTimeDelta: -1, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'Pick accuracy recovers to 99.6% and walking time drops 28% for the rest of Cyber Week.',
            mentorExplanation:
              'Good slotting separates visually similar SKUs and puts fast A-movers near pack stations; mandatory RF scanning eliminates human guess-picks.',
          },
          {
            id: 'opt-2b',
            label: 'Send a reminder email telling pickers to "read labels more carefully"',
            rationaleTag: 'Weak Control',
            kpiDelta: { costImpact: -2400, otifDelta: -3, leadTimeDelta: 0, complianceRisk: 6 },
            quality: 'acceptable',
            outcomeSummary: 'Errors persist at 97.6% because fatigued workers under peak pressure still grab adjacent bins.',
            mentorExplanation:
              'Process design (slotting + barcode poka-yoke) beats reminder emails every single time in warehouse operations.',
          },
        ],
      },
    ],
    keyTakeaway:
      'During peak surges, protect outbound carrier cutoffs via Batch/Wave picking and targeted cross-docking, and guard accuracy with golden-zone slotting and mandatory RF scans.',
  },

  // 5. Cold Chain / Perishable Excursion
  {
    id: 'scn-05-cold-chain',
    number: 5,
    title: 'Cold Chain Reefer Excursion & Carrier Liability',
    difficulty: 'Intermediate',
    competency: 'transportation',
    domain: 'Cold Chain & Risk Management',
    estimatedMinutes: 6,
    summary:
      'A 40ft refrigerated container carrying $185,000 of chilled probiotic beverages (spec: 2°C–6°C) logged a 6-hour temperature spike to 11.4°C during transshipment in Cartagena.',
    glossaryTerms: ['Reefer', 'Quarantine', 'POD', 'Incoterms CIF', 'CAPA'],
    baselineKpis: { otif: 95, leadTimeDays: 16, complianceRisk: 22, budgetReserve: 30000 },
    stages: [
      {
        stageTitle: 'Stage 1: Arrival Containment & Evidence Preservation',
        situationBrief:
          'The reefer just gated into Miami. Before anyone unloads or signs a clean receipt, the wireless IoT sensor alerts you to the 6-hour excursion at 11.4°C.',
        hint: 'Never sign a "Clean POD" on compromised cold-chain cargo! Note the temperature exception on the POD, download the official reefer strip/logger data, quarantine the lot, and notify the carrier + insurer in writing immediately.',
        documents: [
          {
            type: 'shippingDoc',
            title: 'IoT Cold-Chain Telemetry Alert — Container #SUDU-661904',
            subtitle: 'Cargo Value: $185,000 · Spec: 2°C – 6°C',
            fields: [
              { label: 'Excursion Peak', value: '11.4°C for 6 hrs 15 mins (Cartagena Transshipment)', highlight: 'critical' },
              { label: 'Stability Limit (QA)', value: 'Max 4 hrs above 8°C without lab re-testing', highlight: 'warning' },
              { label: 'Driver Status', value: 'Waiting at Dock 1 asking for clean POD signature', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Note "Received Subject to Temperature Excursion" on POD, download reefer logs, post lot to QA Hold (Blocked Stock), and file written Notice of Claim to carrier & insurer within 24h',
            rationaleTag: 'Preserve Liability + QA Hold',
            kpiDelta: { costImpact: -1800, otifDelta: -2, leadTimeDelta: 2, complianceRisk: -18 },
            quality: 'optimal',
            outcomeSummary: 'Full legal claim rights preserved; QA lab runs stability assay while zero unsafe product reaches shelves.',
            mentorExplanation:
              'Signing a clean POD waives your strongest legal proof of carrier negligence. Written notice within contract limits (typically 3 days for ocean/Hague-Visby) + intact logger data is essential for insurance/carrier recovery.',
          },
          {
            id: 'opt-1b',
            label: 'Sign a clean POD quickly so the driver leaves, then ship the product to stores since it feels cold now',
            rationaleTag: 'Public Health & Liability Disaster',
            kpiDelta: { costImpact: -95000, otifDelta: -20, leadTimeDelta: 0, complianceRisk: 60 },
            quality: 'risky',
            outcomeSummary: 'Product spoils on retail shelves; retailer recalls entire batch and your insurer denies the claim due to clean POD.',
            mentorExplanation:
              'Never release temperature-excursed food/pharma cargo without QA disposition, and never sign a clean POD on damaged or compromised freight.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: QA Disposition & Replenishment Recovery',
        situationBrief:
          'QA lab confirms potency dropped below 80% on the front 8 pallets near the door (must be destroyed), while the core 12 pallets stayed under 7.2°C and pass full microbiological release! Total loss on 8 pallets is $74,000.',
        hint: 'Release ONLY the 12 lab-verified pallets to minimize stockout, document witnessed destruction of the 8 failed pallets for the insurance claim, and expedite partial replenishment.',
        documents: [
          {
            type: 'erp',
            title: 'QA Lab Stability Disposition — Lot #PRO-884',
            subtitle: 'Food Safety & Quality Assurance',
            fields: [
              { label: 'Core 12 Pallets', value: 'PASS — Approved for Release', highlight: 'normal' },
              { label: 'Door-Zone 8 Pallets', value: 'FAIL ($74,000) — Must Scrap', highlight: 'critical' },
              { label: 'Insurance Requirement', value: 'Requires surveyor sign-off before scrapping', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Release the 12 certified pallets to priority accounts, invite marine surveyor to witness disposal of the 8 failed pallets for full $74k claim recovery, and book direct non-transshipment reefer',
            rationaleTag: 'Segmented Release + Surveyor Claim',
            kpiDelta: { costImpact: 68000, otifDelta: 4, leadTimeDelta: -1, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: '60% of customer demand ships safely, insurer pays $74k claim in full, and direct-sailing lane prevents repeat transshipment unplugs.',
            mentorExplanation:
              'Mitigating loss by salvaging QA-approved core pallets while documenting surveyor-witnessed destruction maximizes insurance payout and saves customer relationships.',
          },
          {
            id: 'opt-2b',
            label: 'Immediately dump all 20 pallets in the trash without calling the insurance surveyor',
            rationaleTag: 'Claim Denied',
            kpiDelta: { costImpact: -110000, otifDelta: -12, leadTimeDelta: 5, complianceRisk: 15 },
            quality: 'risky',
            outcomeSummary: 'Insurer rejects the claim because you destroyed evidence without inspection and threw away 12 healthy pallets.',
            mentorExplanation:
              'Insurers require proof of loss and duty to mitigate damages—never dispose of claimed cargo before surveyor approval.',
          },
        ],
      },
    ],
    keyTakeaway:
      'In cold-chain excursions, never sign a clean POD: annotate exceptions, quarantine in QA Hold, preserve logger data, and coordinate surveyor-approved mitigation.',
  },

  // 6. Inventory Stockout vs. Overstock (Bullwhip Promo)
  {
    id: 'scn-06-bullwhip-promo',
    number: 6,
    title: 'Inventory Stockout vs. Overstock (Unannounced Promo)',
    difficulty: 'Intermediate',
    competency: 'inventory',
    domain: 'Inventory Planning & Allocation',
    estimatedMinutes: 6,
    summary:
      'Marketing launched a surprise 25% influencer promo without notifying Supply Chain. Daily orders tripled from 200 to 600 units/day across your Tier-1 and Tier-2 DCs, triggering panic replenishment requests.',
    glossaryTerms: ['Bullwhip Effect', 'Safety Stock', 'DOS', 'ATP', 'S&OP'],
    baselineKpis: { otif: 94, leadTimeDays: 12, complianceRisk: 10, budgetReserve: 18000 },
    stages: [
      {
        stageTitle: 'Stage 1: Stopping Panic Ordering & Rebalancing Network Stock',
        situationBrief:
          'East Coast DC (Tier-1) has 3 days of stock left and wants to triple its factory PO. Meanwhile, Midwest DC (Tier-2) is sitting on 38 days of slow-moving stock of the exact same SKU.',
        hint: 'Do NOT triple factory POs for a temporary 7-day promo—that causes the Bullwhip Effect! Transfer excess stock from Midwest DC to East Coast DC and size factory replenishment to true post-promo baseline.',
        documents: [
          {
            type: 'erp',
            title: 'Multi-DC Stock Balance — SKU-BLND-400',
            subtitle: 'Network Inventory Cockpit',
            fields: [
              { label: 'East DC (High Demand)', value: '1,200 units (3 DOS at promo rate)', highlight: 'critical' },
              { label: 'Midwest DC (Slow)', value: '3,800 units (38 DOS)', highlight: 'warning' },
              { label: 'Promo Duration', value: 'Ends in 6 Days (Returns to 200/day)', highlight: 'normal' },
              { label: 'Factory Lead Time', value: '18 Days (Arrives AFTER promo ends!)', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Execute an immediate inter-DC truckload transfer of 2,000 units from Midwest DC to East DC ($1,900) and keep factory PO aligned to post-promo recovery',
            rationaleTag: 'Network Rebalancing (Anti-Bullwhip)',
            kpiDelta: { costImpact: -1900, otifDelta: 5, leadTimeDelta: -4, complianceRisk: -3 },
            quality: 'optimal',
            outcomeSummary: 'East DC stays in stock through the entire promo, Midwest DC sheds excess inventory, and you avoid a massive post-promo overstock.',
            mentorExplanation:
              'Notice the lead-time trap: a tripled factory PO takes 18 days—arriving 12 days AFTER the promo ends! Inter-DC stock transfers fix short-term imbalances without amplifying the Bullwhip Effect.',
          },
          {
            id: 'opt-1b',
            label: 'Approve East DC’s tripled factory PO (18,000 units) immediately to be safe',
            rationaleTag: 'Bullwhip Overstock Trap',
            kpiDelta: { costImpact: -22000, otifDelta: -6, leadTimeDelta: 6, complianceRisk: 8 },
            quality: 'risky',
            outcomeSummary: 'East DC still stocks out during the promo, then 18,000 excess units arrive 2 weeks later, tying up $220k in working capital.',
            mentorExplanation:
              'Ordering against temporary promo spikes with long factory lead times is the textbook cause of the Bullwhip Effect—causing stockout now and overstock later.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Fair-Share Allocation & S&OP Governance',
        situationBrief:
          'Even after the transfer, demand slightly exceeds remaining stock on Day 5. Wholesale Distributor B (low margin) wants 1,000 units to hoard at the promo discount, while Strategic Retail Partner A (high margin, strict OTIF SLA) needs 800 units.',
        hint: 'Enforce ATP allocation caps to prevent forward-buying/hoarding and protect Tier-1 SLA customers, then lock Marketing into a pre-promo S&OP calendar.',
        documents: [
          {
            type: 'email',
            title: 'Wholesale Forward-Buy Warning',
            subtitle: 'From: Demand Planning Lead',
            fields: [
              { label: 'Remaining Network ATP', value: '1,100 units', highlight: 'warning' },
              { label: 'Tier-1 Retail A Order', value: '800 units (SLA Penalty $12k)', highlight: 'critical' },
              { label: 'Distributor B Order', value: '1,000 units (3x normal monthly buy)', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Allocate 800 units to Tier-1 Retail A, cap Distributor B at historical 300-unit run-rate, and institute a 21-day Marketing Promo S&OP Freeze',
            rationaleTag: 'Tiered Allocation + S&OP Gate',
            kpiDelta: { costImpact: 8500, otifDelta: 4, leadTimeDelta: -1, complianceRisk: -5 },
            quality: 'optimal',
            outcomeSummary: 'Tier-1 SLA hits 100%, speculative hoarding is blocked, and future promos enter the S&OP pipeline 3 weeks early.',
            mentorExplanation:
              'Capping speculative forward-buying prevents artificial demand cliffs next month while protecting high-margin contractual accounts.',
          },
          {
            id: 'opt-2b',
            label: 'Ship First-Come First-Served to Distributor B (1,000 units) and short-ship Retail Partner A',
            rationaleTag: 'Blind FIFO Allocation',
            kpiDelta: { costImpact: -12000, otifDelta: -10, leadTimeDelta: 3, complianceRisk: 6 },
            quality: 'risky',
            outcomeSummary: 'Retail Partner A fines you $12,000 and Distributor B stops buying for the next 2 months while burning off hoarded discount stock.',
            mentorExplanation:
              'During constrained supply, blind First-Come First-Served lets hoarders starve strategic customers.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Defeat the Bullwhip Effect by checking lead times against promo duration, rebalancing existing network stock first, capping forward-buying, and integrating Marketing into S&OP.',
  },

  // 7. Last-Mile Carrier Strike & Route Re-optimization
  {
    id: 'scn-07-carrier-strike',
    number: 7,
    title: 'Last-Mile Carrier Strike & Route Re-optimization',
    difficulty: 'Beginner',
    competency: 'transportation',
    domain: 'Last-Mile & Domestic Freight',
    estimatedMinutes: 6,
    summary:
      'Your primary regional LTL/parcel carrier (MidAtlantic Express) just announced a 72-hour driver strike starting midnight. 48 pallets and 650 parcels must move tomorrow under a $9,500 contingency budget.',
    glossaryTerms: ['LTL', 'FTL', 'Spot Market', 'TMS', 'OTIF'],
    baselineKpis: { otif: 95, leadTimeDays: 3, complianceRisk: 10, budgetReserve: 9500 },
    stages: [
      {
        stageTitle: 'Stage 1: Mode Consolidation & Multi-Carrier Split',
        situationBrief:
          '32 of your 48 pallets are heading along the same I-95 corridor (Newark → Baltimore → Richmond). The remaining 16 pallets are scattered rural deliveries, plus 650 small parcels.',
        hint: 'Consolidate the 32 corridor pallets into 2 multi-stop FTL milk-run trucks (faster & cheaper than spot LTL), tender the 16 scattered pallets to backup LTL, and inject parcels into a regional parcel hub.',
        documents: [
          {
            type: 'erp',
            title: 'TMS Open Tender Queue — Strike Impacted',
            subtitle: 'Northeast Distribution Center',
            fields: [
              { label: 'I-95 Corridor Pallets', value: '32 pallets across 4 stops (fits 2 FTLs)', highlight: 'warning' },
              { label: 'Scattered Rural LTL', value: '16 pallets (backup LTL quote $3,100)', highlight: 'normal' },
              { label: 'Spot Broker Quote (All LTL)', value: '$13,800 (Over budget!)', highlight: 'critical' },
              { label: 'Multi-Stop FTL Milk-Run', value: '2 Trucks = $3,600 total', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Consolidate the 32 corridor pallets into 2 multi-stop FTL trucks ($3,600), move 16 scattered pallets via backup LTL ($3,100), and divert 650 parcels to regional courier ($2,200)',
            rationaleTag: 'Pool Consolidation + Multi-Carrier Split',
            kpiDelta: { costImpact: -8900, otifDelta: 2, leadTimeDelta: -1, complianceRisk: -3 },
            quality: 'optimal',
            outcomeSummary: 'Total contingency spend is $8,900 (under the $9,500 cap!) and 97% of orders deliver on schedule.',
            mentorExplanation:
              'Converting clustered LTL orders into multi-stop FTL milk-runs cuts cost per pallet dramatically, eliminates terminal re-handling, and keeps you inside budget during carrier strikes.',
          },
          {
            id: 'opt-1b',
            label: 'Hand all 48 pallets to a single spot freight broker for $13,800',
            rationaleTag: 'Unoptimized Spot Spend',
            kpiDelta: { costImpact: -13800, otifDelta: 0, leadTimeDelta: 1, complianceRisk: 4 },
            quality: 'acceptable',
            outcomeSummary: 'Loads move, but you blow your contingency budget by $4,300+ (plus parcel costs still unaddressed).',
            mentorExplanation:
              'Spot brokers mark up fragmented LTL during strikes. Always check corridor density for FTL consolidation first.',
          },
          {
            id: 'opt-1c',
            label: 'Hold all freight on the dock for 3 days hoping the strike ends early',
            rationaleTag: 'Service Collapse',
            kpiDelta: { costImpact: -11000, otifDelta: -22, leadTimeDelta: 4, complianceRisk: 10 },
            quality: 'risky',
            outcomeSummary: 'Strike lasts 4 days; massive dock backlog and 650 angry e-commerce customers flood support.',
            mentorExplanation:
              'Never gamble customer SLAs on strike negotiations when contracted backup carriers and FTL pooling exist.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Customer Communication & Carrier Diversification',
        situationBrief:
          'Shipments are rolling, though 4 rural stops will arrive 24 hours late. What is your next move?',
        hint: 'Proactively email revised ETAs to those 4 customers now, and set up permanent secondary carrier routing guides in your TMS so no single carrier holds >60% of volume.',
        documents: [
          {
            type: 'email',
            title: 'Carrier Concentration Risk Audit',
            subtitle: 'TMS Analytics Summary',
            fields: [
              { label: 'MidAtlantic Express Share', value: '86% of Northeast volume', highlight: 'critical' },
              { label: 'Delayed Rural Stops', value: '4 accounts (+24h ETA)', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Send proactive revised tracking ETAs to the 4 delayed accounts and establish a 65/35 dual-carrier TMS routing guide',
            rationaleTag: 'Proactive Comms + Dual-Carrier Cap',
            kpiDelta: { costImpact: 1500, otifDelta: 3, leadTimeDelta: 0, complianceRisk: -5 },
            quality: 'optimal',
            outcomeSummary: 'All 4 accounts appreciate the heads-up and waive late fees; dual-carrier allocation builds permanent resilience.',
            mentorExplanation:
              'Customers forgive a communicated 24h weather/strike delay far more readily than a silent no-show. Single-carrier dependency above 70% is a classic network vulnerability.',
          },
          {
            id: 'opt-2b',
            label: 'Wait for the 4 customers to call in before mentioning the delay',
            rationaleTag: 'Silent Miss',
            kpiDelta: { costImpact: -1800, otifDelta: -4, leadTimeDelta: 1, complianceRisk: 4 },
            quality: 'risky',
            outcomeSummary: 'Receiving docks sit idle waiting for trucks and hit you with missed-appointment fines.',
            mentorExplanation:
              'Proactive exception communication is Rule #1 for every Transportation Coordinator.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Beat carrier strikes by pooling dense LTL orders into multi-stop FTL milk-runs, communicating delays early, and capping single-carrier concentration.',
  },

  // 8. Supplier Price Hike Negotiation
  {
    id: 'scn-08-price-negotiation',
    number: 8,
    title: 'Supplier Price Hike Negotiation (14% Mid-Contract Surcharge)',
    difficulty: 'Intermediate',
    competency: 'procurement',
    domain: 'Strategic Sourcing & Cost Modeling',
    estimatedMinutes: 7,
    summary:
      'Your sole injection-molding vendor just emailed demanding an immediate 14% mid-contract surcharge ($210,000/yr impact) citing "resin inflation and energy spikes," threatening to pause shipments Friday.',
    glossaryTerms: ['Should-Cost Model', 'TCO', 'MOQ', 'Nearshoring', 'RFP / RFQ'],
    baselineKpis: { otif: 96, leadTimeDays: 18, complianceRisk: 12, budgetReserve: 45000 },
    stages: [
      {
        stageTitle: 'Stage 1: Fact-Based Should-Cost Counteroffer',
        situationBrief:
          'You pull commodity indices and your contract. Polypropylene resin represents 40% of the part’s cost and rose only 9% (true cost impact = 40% × 9% = 3.6%), plus energy added ~0.9% = 4.5% justified inflation—NOT 14%. Your contract also has a 60-day written notice clause.',
        hint: 'Never accept a blanket surcharge at face value, and do not threaten a walkout you cannot execute by Friday. Present your Should-Cost breakdown (4.5% indexed impact), enforce the 60-day notice clause, and propose an indexed resin pass-through.',
        documents: [
          {
            type: 'erp',
            title: 'Should-Cost Model — Molded Housing SKU-M12',
            subtitle: 'Procurement Cost Engineering',
            fields: [
              { label: 'Annual Spend', value: '$1,500,000 (14% hike = +$210k/yr)', highlight: 'critical' },
              { label: 'Resin Share of Cost', value: '40% (Market index +9% → +3.6% impact)', highlight: 'normal' },
              { label: 'Energy/Labor Share', value: '15% (+6% → +0.9% impact)', highlight: 'normal' },
              { label: 'Contract Clause 8.2', value: '60-day notice + audited index proof required', highlight: 'warning' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Enforce the 60-day contract notice, present the Should-Cost math showing 4.5% true impact, and offer a two-way resin index clause (adjusts up OR down quarterly)',
            rationaleTag: 'Indexed Should-Cost Negotiation',
            kpiDelta: { costImpact: 142500, otifDelta: 1, leadTimeDelta: 0, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'Supplier drops the 14% demand and agrees to a 4.5% indexed adjustment taking effect in 60 days—saving $142,500/year!',
            mentorExplanation:
              'Should-cost modeling turns emotional price fights into math. Adding a TWO-WAY commodity index ensures your price drops automatically when resin cools down.',
          },
          {
            id: 'opt-1b',
            label: 'Split the difference blindly at 7% effective immediately to avoid conflict',
            rationaleTag: 'Arbitrary Concession',
            kpiDelta: { costImpact: -105000, otifDelta: 0, leadTimeDelta: 0, complianceRisk: 4 },
            quality: 'acceptable',
            outcomeSummary: 'Shipments continue, but you permanently overpay by $37,500+/yr and teach the supplier that threats work.',
            mentorExplanation:
              'Splitting the difference without cost data rewards inflated opening demands.',
          },
          {
            id: 'opt-1c',
            label: 'Refuse any discussion and immediately cancel all open POs without a qualified backup',
            rationaleTag: 'Unprepared Walkout',
            kpiDelta: { costImpact: -65000, otifDelta: -20, leadTimeDelta: 21, complianceRisk: 15 },
            quality: 'risky',
            outcomeSummary: 'Supplier freezes tooling; new molds take 8 weeks to qualify and your plant runs out of housings.',
            mentorExplanation:
              'Never bluff a sole-source supplier before qualifying an alternative tooling source.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Eliminating Sole-Source Leverage',
        situationBrief:
          'You protected this quarter’s margin. How do you remove this vendor’s ability to hold your factory hostage next year?',
        hint: 'Qualify a secondary supplier on an 80/20 split and clarify ownership of the injection molds in your Master Supply Agreement.',
        documents: [
          {
            type: 'email',
            title: 'Risk Audit: Tooling & Dual Sourcing',
            subtitle: 'From: VP of Procurement',
            fields: [
              { label: 'Current Share', value: '100% Single-Sourced', highlight: 'critical' },
              { label: 'Secondary Mold Cost', value: '$18,000 one-time tooling (ROI < 2 mos)', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Invest $18k to qualify a nearshore secondary molder on an 80/20 volume split and legally tag company-owned tooling',
            rationaleTag: '80/20 Dual-Sourcing',
            kpiDelta: { costImpact: -18000, otifDelta: 3, leadTimeDelta: -3, complianceRisk: -8 },
            quality: 'optimal',
            outcomeSummary: 'Competitive tension keeps pricing sharp and protects continuity if either plant faces downtime.',
            mentorExplanation:
              'An 80/20 dual-source split gives you immediate credible leverage (BATNA) in every future renewal.',
          },
          {
            id: 'opt-2b',
            label: 'Stay 100% single-sourced to save the $18,000 backup mold cost',
            rationaleTag: 'Retained Single-Point Risk',
            kpiDelta: { costImpact: 0, otifDelta: -2, leadTimeDelta: 0, complianceRisk: 10 },
            quality: 'acceptable',
            outcomeSummary: 'Saves $18k upfront, but leaves your $1.5M spend exposed to future price demands.',
            mentorExplanation:
              'On $1.5M/yr critical spend, $18k for backup tooling is cheap insurance.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Counter mid-contract price hikes with component-level Should-Cost math, two-way commodity indexing, and an 80/20 dual-source strategy.',
  },

  // 9. WMS Cycle Count Discrepancy
  {
    id: 'scn-09-wms-cycle-count',
    number: 9,
    title: 'WMS Cycle Count Discrepancy (400 vs. 120 Units)',
    difficulty: 'Beginner',
    competency: 'warehousing',
    domain: 'Inventory Accuracy & WMS Triage',
    estimatedMinutes: 5,
    summary:
      'A picker walked to Bin B-04-02 to fulfill a 250-unit rush order and found only 120 units—even though SAP/WMS claims 400 units are sitting right there ($22,400 missing value).',
    glossaryTerms: ['Cycle Count', 'Shrinkage / Phantom Stock', 'ASN', 'HU / LPN', 'PI01 / /SCWM/PI_DOC_CREATE'],
    baselineKpis: { otif: 95, leadTimeDays: 2, complianceRisk: 14, budgetReserve: 10000 },
    stages: [
      {
        stageTitle: 'Stage 1: Trace Before You Write Off!',
        situationBrief:
          'Your warehouse clerk wants to immediately write off 280 units as "Shrinkage/Lost" so the picker can move on. Before approving a $22,400 inventory write-off, you check recent WMS transaction history.',
        hint: 'NEVER post an immediate write-off without auditing recent Receiving/ASN transactions, adjacent bins, and unconfirmed putaway tasks!',
        documents: [
          {
            type: 'erp',
            title: 'WMS Transaction Audit Log — SKU-VALVE-88',
            subtitle: 'Last 48 Hours Activity',
            fields: [
              { label: 'System Qty (Bin B-04-02)', value: '400 units ($80/unit)', highlight: 'warning' },
              { label: 'Physical Count (Bin B-04-02)', value: '120 units (-280 variance)', highlight: 'critical' },
              { label: 'Yesterday 4:40 PM Receipt', value: 'ASN #9012 for 280 units posted to GR-STAGE', highlight: 'warning' },
              { label: 'Putaway Task #WT-4419', value: 'Status: OPEN (Unconfirmed scan in Overflow Aisle D)', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Hold the write-off, dispatch an auditor to check GR-STAGE and Overflow Aisle D for the open 280-unit ASN putaway task, and verify adjacent bins',
            rationaleTag: 'Root-Cause Transaction Trace',
            kpiDelta: { costImpact: 22400, otifDelta: 4, leadTimeDelta: 0, complianceRisk: -10 },
            quality: 'optimal',
            outcomeSummary: 'Found! All 280 units were sitting intact on Pallet HU-8841 in Overflow Bin D-09-01—the night shift operator forgot to confirm the RF putaway scan.',
            mentorExplanation:
              'Over 80% of large "missing inventory" variances are actually unconfirmed putaway scans, unposted ASNs, or adjacent-bin mis-slots—not theft! Always audit transaction logs before writing off stock.',
          },
          {
            id: 'opt-1b',
            label: 'Approve the 280-unit write-off ($22,400 loss) immediately and put the customer on backorder',
            rationaleTag: 'Premature Write-Off',
            kpiDelta: { costImpact: -22400, otifDelta: -12, leadTimeDelta: 4, complianceRisk: 18 },
            quality: 'risky',
            outcomeSummary: 'You just took a $22,400 P&L hit and short-shipped a rush order while 280 real units sat two aisles away!',
            mentorExplanation:
              'Premature write-offs distort financial books and trigger unnecessary rush reorders while creating hidden "found" stock later.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Fixing the System & Preventing Repeat Phantom Stock',
        situationBrief:
          'You relocated Pallet HU-8841, confirmed Putaway Task WT-4419, and shipped the full 250-unit order on time. How do you stop unconfirmed putaway scans from happening again?',
        hint: 'Add a daily end-of-shift "Open Warehouse Task & Aging GR-STAGE" audit in WMS/EWM.',
        documents: [
          {
            type: 'erp',
            title: 'Shift Handoff Exception Check',
            subtitle: 'WMS Control Settings',
            fields: [
              { label: 'Open Putaway Tasks > 4 hrs', value: '14 unconfirmed tasks across DC', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Implement a mandatory end-of-shift Open Warehouse Task sweep + bin check-digit scan verification on RF guns',
            rationaleTag: 'Check-Digit + Shift Sweep',
            kpiDelta: { costImpact: 1200, otifDelta: 2, leadTimeDelta: 0, complianceRisk: -6 },
            quality: 'optimal',
            outcomeSummary: 'WMS inventory accuracy climbs from 97.1% to 99.7% within two weeks.',
            mentorExplanation:
              'Requiring operators to scan a 2-digit check code printed on the physical rack bin guarantees the pallet is actually in the bin the system thinks it is.',
          },
          {
            id: 'opt-2b',
            label: 'Disable RF scanning so operators can write bin moves on paper clipboards',
            rationaleTag: 'Manual Regression',
            kpiDelta: { costImpact: -4000, otifDelta: -6, leadTimeDelta: 1, complianceRisk: 14 },
            quality: 'risky',
            outcomeSummary: 'Paper lag causes even more inventory inaccuracy and double-entry errors.',
            mentorExplanation:
              'Never retreat to paper clipboards—tighten RF scan discipline instead.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Never write off a cycle count discrepancy before tracing open ASNs, unconfirmed putaway tasks, and adjacent overflow bins.',
  },

  // 10. Reverse Logistics & Product Recall
  {
    id: 'scn-10-product-recall',
    number: 10,
    title: 'Reverse Logistics & Serialized Product Recall',
    difficulty: 'Managerial',
    competency: 'warehousing',
    domain: 'Reverse Logistics & Traceability',
    estimatedMinutes: 7,
    summary:
      'A defective lithium-ion charger component affects Lot #CHG-2026-09 (1,500 units) distributed across 3 regional warehouses and 40 retail stores. You must quarantine and recall affected units without choking active outbound docks.',
    glossaryTerms: ['Quarantine', 'HU / LPN', 'FIFO / FEFO', 'CAPA', '3PL'],
    baselineKpis: { otif: 95, leadTimeDays: 4, complianceRisk: 55, budgetReserve: 25000 },
    stages: [
      {
        stageTitle: 'Stage 1: Instant System Lot-Lock & Segregated Quarantine',
        situationBrief:
          'Of the 1,500 affected units in Lot #CHG-2026-09: 600 are still inside your 3 warehouses, 400 are in-transit on trucks, and 500 are at 40 retail stores. Another 4,000 units of healthy Lot #CHG-2026-10 sit in the same warehouses.',
        hint: 'Use ERP/WMS batch status to instantly freeze ONLY Lot #CHG-2026-09 to Blocked Stock across all 3 DCs, issue Carrier Stop-Deliveries on the 400 in-transit units, and keep healthy Lot #10 shipping.',
        documents: [
          {
            type: 'erp',
            title: 'Lot Traceability Report — Lot #CHG-2026-09',
            subtitle: 'Batch Where-Used Matrix',
            fields: [
              { label: 'In 3 Regional DCs', value: '600 units (Mixed near healthy Lot #10)', highlight: 'critical' },
              { label: 'In-Transit (LTL)', value: '400 units across 6 active BoLs', highlight: 'critical' },
              { label: 'At Retail Stores', value: '500 units (40 store locations)', highlight: 'warning' },
              { label: 'Healthy Lot #CHG-2026-10', value: '4,000 units — Unaffected', highlight: 'normal' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-1a',
            label: 'Apply ERP Batch-Block to Lot #09 across all 3 DCs, execute LTL carrier intercepts on the 400 in-transit units, and route retail returns to a dedicated 3PL reverse-logistics annex',
            rationaleTag: 'Surgical Lot-Block + Dedicated RMA Hub',
            kpiDelta: { costImpact: -8400, otifDelta: 1, leadTimeDelta: 1, complianceRisk: -42 },
            quality: 'optimal',
            outcomeSummary: '100% of Lot #09 is locked within 45 minutes, healthy Lot #10 keeps shipping smoothly, and your main DCs stay unclogged.',
            mentorExplanation:
              'Surgical lot traceability avoids shutting down healthy inventory while routing returned recall pallets to a dedicated RMA/quarantine annex prevents reverse flows from choking daily outbound shipping.',
          },
          {
            id: 'opt-1b',
            label: 'Freeze ALL charger SKUs (both Lot #09 and healthy Lot #10) and dump all store returns onto your main DC outbound docks',
            rationaleTag: 'Over-Quarantine + Dock Gridlock',
            kpiDelta: { costImpact: -26000, otifDelta: -18, leadTimeDelta: 5, complianceRisk: -25 },
            quality: 'risky',
            outcomeSummary: 'Safe on Lot #09, but freezing 4,000 healthy units causes total stockout and returned boxes paralyze main DC shipping for 4 days.',
            mentorExplanation:
              'Never let reverse-logistics recall returns flood primary forward-fulfillment docks when lot-level segregation and an overflow RMA staging zone are available.',
          },
        ],
      },
      {
        stageTitle: 'Stage 2: Closed-Loop Reconciliation & Regulatory Proof',
        situationBrief:
          'After 10 days, 1,465 of 1,500 units are accounted for, leaving 35 units still unconfirmed at 3 retail stores.',
        hint: 'Regulators require 100% reconciliation or documented proof of outreach/destruction certificates for every serialized unit.',
        documents: [
          {
            type: 'shippingDoc',
            title: 'Recall Reconciliation Ledger',
            subtitle: 'Compliance & Legal Audit',
            fields: [
              { label: 'Accounted & Quarantined', value: '1,465 / 1,500 units (97.7%)', highlight: 'warning' },
              { label: 'Unreconciled Gap', value: '35 units across 3 stores', highlight: 'critical' },
            ],
          },
        ],
        options: [
          {
            id: 'opt-2a',
            label: 'Escalate direct phone/courier pickup with the 3 stores, log serial-level Certificate of Destruction, and compile final 100% audit dossier',
            rationaleTag: '100% Closed-Loop Audit',
            kpiDelta: { costImpact: -1200, otifDelta: 2, leadTimeDelta: 0, complianceRisk: -15 },
            quality: 'optimal',
            outcomeSummary: 'All 35 units recovered within 48 hours; regulatory agency closes the recall with zero fines.',
            mentorExplanation:
              'In safety recalls, 97.7% is not done—closed-loop serialization and certified destruction records protect the company legally.',
          },
          {
            id: 'opt-2b',
            label: 'Close the recall at 97.7% and hope the remaining 35 units do not fail',
            rationaleTag: 'Regulatory Exposure',
            kpiDelta: { costImpact: -30000, otifDelta: -5, leadTimeDelta: 0, complianceRisk: 35 },
            quality: 'risky',
            outcomeSummary: 'One unrecovered unit overheats at a customer home, triggering a major fine and public recall audit.',
            mentorExplanation:
              'Never close a safety recall with open unreconciled units.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Execute recalls with instant batch-level ERP locks, carrier intercepts, and segregated RMA zones so forward operations stay healthy while achieving 100% closed-loop reconciliation.',
  },
];
