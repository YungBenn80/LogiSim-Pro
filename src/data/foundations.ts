import type { DailyScheduleSlot, SupplyChainStage } from '../types';

export const SUPPLY_CHAIN_STAGES: SupplyChainStage[] = [
  {
    id: 'supplier',
    order: 1,
    title: 'Supplier & Manufacturing',
    shortLabel: '1. Supplier',
    summary:
      'Raw materials are converted into finished goods after a buyer issues a formal Purchase Order (PO). Readiness depends on accurate BOMs, supplier capacity, and quality inspection prior to shipment.',
    actors: ['Procurement Buyer', 'Supplier Account Manager', 'Quality Assurance Engineer'],
    documentsOut: ['PO', 'Commercial Invoice', 'Packing List', 'COO'],
    coordinatorActions: [
      'Confirm PO acknowledgment (qty, unit price, Incoterms, ex-factory date).',
      'Track production milestones 14 days and 7 days before Cargo Ready Date (CRD).',
      'Collect pre-shipment inspection report and draft shipping docs before pickup.',
    ],
    commonFailures: [
      'Supplier ships partial quantity without warning, breaking 3-Way Match.',
      'Wrong Incoterm or missing HS Code printed on Commercial Invoice.',
      'Production defect discovered only 3 days before vessel cutoff.',
    ],
    keyMetrics: ['Supplier OTIF', 'Defect Rate (PPM)', 'Lead Time Adherence'],
  },
  {
    id: 'freight',
    order: 2,
    title: 'International Freight & Customs',
    shortLabel: '2. Freight & Customs',
    summary:
      'Goods move from origin factory to destination port via ocean (FCL/LCL), air, or cross-border trucking. Customs brokers file HS tariffs and clear duties so containers avoid port demurrage.',
    actors: ['Logistics Coordinator', 'Freight Forwarder', 'Licensed Customs Broker', 'Ocean/Air Carrier'],
    documentsOut: ['BoL / B/L', 'AWB', 'Commercial Invoice', 'Packing List'],
    coordinatorActions: [
      'Book space with forwarder 2–3 weeks before CRD and verify container cutoffs.',
      'Audit Commercial Invoice vs. Packing List vs. Bill of Lading for 100% match.',
      'Send customs packet to broker 5 days prior to vessel arrival (ISF / Entry filing).',
      'Track Last Free Day (LFD) at port and schedule drayage pickup immediately.',
    ],
    commonFailures: [
      'Customs Hold caused by weight/carton mismatch between Packing List and BoL.',
      'Vessel rollover or Red Sea rerouting adding 12–16 days to ocean transit.',
      'Demurrage & Detention (D&D) fees piling up at $250/day after LFD expires.',
    ],
    keyMetrics: ['Transit Time Variance', 'D&D Spend', 'Customs Clearance Time', 'Freight Cost/Unit'],
  },
  {
    id: 'warehouse',
    order: 3,
    title: 'Warehouse / WMS Operations',
    shortLabel: '3. Warehouse & WMS',
    summary:
      'Inbound containers are unloaded at receiving docks, verified against the PO/ASN, posted in ERP/WMS (MIGO / EWM), put away into bins, and later picked, packed, and loaded onto outbound trucks.',
    actors: ['Warehouse Supervisor', 'Receiving Clerk', 'Forklift Operator', 'Inventory Control Analyst'],
    documentsOut: ['ASN', 'MIGO', 'HU / LPN'],
    coordinatorActions: [
      'Schedule inbound dock appointments and ensure ASN is uploaded before arrival.',
      'Verify physical count vs. PO and post MIGO Goods Receipt (or place damaged lots in QA Hold).',
      'Release outbound picking waves ahead of daily carrier cutoffs (FedEx, UPS, LTL).',
      'Investigate any cycle count discrepancies before pickers encounter empty bins.',
    ],
    commonFailures: [
      'Dock-to-Stock backlog leaves received goods invisible in ERP while sales backorders mount.',
      'Space utilization >85% creates aisle congestion and mis-slotted pallets.',
      'Unposted ASN or missed RF scan creates "phantom inventory" in WMS.',
    ],
    keyMetrics: ['Dock-to-Stock Hours', 'Inventory Accuracy (%)', 'Lines Picked/Hr', 'Space Utilization'],
  },
  {
    id: 'lastmile',
    order: 4,
    title: 'Outbound & Last-Mile Distribution',
    shortLabel: '4. Last-Mile',
    summary:
      'Packed orders move via FTL, LTL, or parcel couriers from regional Distribution Centers to retail stores or end consumers. Executing Post Goods Issue (VL02N) and monitoring carrier scans protects delivery promises.',
    actors: ['Transportation Coordinator', 'LTL / Parcel Carrier', '3PL Dispatch', 'TMS Planner'],
    documentsOut: ['VL02N', 'BoL / B/L', 'POD'],
    coordinatorActions: [
      'Consolidate shipments in TMS to maximize cube/weight and choose optimal LTL vs. FTL mode.',
      'Check SAP VL06O before carrier cutoff to ensure every packed order is Post Goods Issued.',
      'Monitor in-transit exceptions (weather, strikes, missed delivery appointments) and reroute proactively.',
    ],
    commonFailures: [
      'Freight class (NMFC) misdeclared on LTL BoL, triggering costly re-class invoices.',
      'Carrier misses retail DC delivery appointment, resulting in a $500+ retailer chargeback.',
      'Dim Weight surcharge doubles parcel shipping cost on oversized boxes.',
    ],
    keyMetrics: ['On-Time Delivery (%)', 'Cost per Ton-Mile', 'Damage Claim Rate', 'Tender Acceptance'],
  },
  {
    id: 'customer',
    order: 5,
    title: 'Customer Delivery, Billing & Returns',
    shortLabel: '5. Customer & Returns',
    summary:
      'Customer signs the Proof of Delivery (POD), Finance issues the customer invoice (VF01), and supply chain measures OTIF performance while handling any reverse logistics or recalls.',
    actors: ['Customer Service Rep', 'Accounts Receivable', 'Returns / Reverse Logistics Lead', 'S&OP Planner'],
    documentsOut: ['POD', 'VF01', 'CAPA'],
    coordinatorActions: [
      'Capture signed POD and confirm zero OS&D (Over, Short, and Damaged) notes.',
      'Ensure VF01 billing document posts cleanly with zero delivery/billing blocks.',
      'Log root causes of any late or short shipments into weekly OTIF scorecard.',
      'Coordinate RMA returns, lot-traceability recalls, and supplier chargebacks when defects occur.',
    ],
    commonFailures: [
      'Missing signed POD delays invoice payment or loses carrier damage dispute.',
      'Unannounced customer promotion triggers Bullwhip Effect stockouts.',
      'Recall without serialized lot tracking forces unnecessary scrapping of healthy inventory.',
    ],
    keyMetrics: ['OTIF (%)', 'Cash-to-Cash Cycle', 'Return / Claim Rate', 'Customer SLA Score'],
  },
];

export const COORDINATOR_DAILY_SCHEDULE: DailyScheduleSlot[] = [
  {
    id: 'slot-0800',
    time: '08:00 AM',
    title: 'Morning Exception Triage & Overnight Alerts',
    system: 'SAP MD04 / Email / Carrier Portal',
    description:
      'Open overnight carrier tracking emails, flag any customs holds or missed vessel sailings, and scan SAP MD04 exception messages for SKUs dropping below Reorder Point.',
    deliverable: 'Prioritized "Red / Amber" Hot List ready for the 8:45 AM stand-up.',
    glossaryTerms: ['MD04', 'ROP', 'D&D'],
  },
  {
    id: 'slot-0900',
    time: '09:00 AM',
    title: 'Daily Operations Stand-Up (Warehouse + Planning + CS)',
    system: '15-Min Huddle + KPI Board',
    description:
      'Align with the warehouse supervisor on today’s inbound container schedule, labor staffing, and urgent customer orders needing priority waves before the 4:00 PM carrier cutoff.',
    deliverable: 'Agreed inbound receiving sequence and VIP outbound priority list.',
    glossaryTerms: ['OTIF', 'Dock-to-Stock', 'Wave Picking'],
  },
  {
    id: 'slot-1000',
    time: '10:00 AM',
    title: 'Order-to-Cash Queue & Compliance Audit',
    system: 'SAP VA01 / VL01N / TMS',
    description:
      'Audit incoming customer orders stuck on credit, ATP, or export compliance blocks. Verify HS codes, Incoterms 2020, and container weight/cube limits before releasing orders to the warehouse.',
    deliverable: 'Clean orders released via VL01N; blocked orders escalated with exact root cause.',
    glossaryTerms: ['VA01', 'ATP', 'HS Code', 'Incoterms CIF'],
  },
  {
    id: 'slot-1130',
    time: '11:30 AM',
    title: 'Inbound Tracking, Drayage & Customs Broker Follow-Up',
    system: 'Forwarder Portal / Broker Email',
    description:
      'Confirm Customs clearance for vessels arriving within 5 days, verify Commercial Invoice matches Packing List, and dispatch drayage truckers to pull containers before Last Free Day.',
    deliverable: 'Zero containers incurring Demurrage & Detention penalties.',
    glossaryTerms: ['Commercial Invoice', 'Packing List', 'Drayage', 'Customs Broker'],
  },
  {
    id: 'slot-1330',
    time: '01:30 PM',
    title: '3-Way Match & Inventory Variance Resolution',
    system: 'SAP MIGO / MIRO / WMS',
    description:
      'Partner with Receiving and Accounts Payable to clear MIRO invoice blocks (quantity shortages or price variances) and trace cycle count discrepancies from morning bin audits.',
    deliverable: 'Unblocked vendor payments or issued debit memos; >99.5% WMS accuracy.',
    glossaryTerms: ['MIGO', 'MIRO', '3-Way Match', 'Cycle Count'],
  },
  {
    id: 'slot-1530',
    time: '03:30 PM',
    title: 'Carrier Cutoff Sweep & Post Goods Issue Check',
    system: 'SAP VL06O / VL02N / TMS',
    description:
      'Run SAP VL06O to ensure all picked & packed outbound deliveries are loaded and Post Goods Issued before LTL/parcel trailers depart, then trigger billing (VF01).',
    deliverable: '100% of scheduled outbound orders departed on time with tracking numbers sent.',
    glossaryTerms: ['VL06O', 'VL02N', 'VF01', 'LTL'],
  },
  {
    id: 'slot-1630',
    time: '04:30 PM',
    title: 'KPI Scorecard Update & Next-Day Prep',
    system: 'Excel / Analytics Dashboard',
    description:
      'Log daily OTIF performance, freight spend vs. budget, and dock-to-stock hours. Send proactive ETA updates to customers on any delayed shipments before logging off.',
    deliverable: 'Clean handoff notes for night shift and zero morning surprises.',
    glossaryTerms: ['OTIF', 'SLA', 'POD'],
  },
];
