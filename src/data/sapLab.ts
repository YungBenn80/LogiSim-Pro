import type { SapErrorTicket, SapFlashCard, SapTrack } from '../types';

export const SAP_TRACKS: SapTrack[] = [
  {
    id: 'mm',
    name: 'SAP MM',
    fullName: 'Materials Management (Procure-to-Pay & MRP)',
    description:
      'Practice the end-to-end inbound procurement cycle from internal Purchase Requisition through PO creation, Goods Receipt, 3-Way Match Invoice Verification, and MD04 MRP exception triage.',
    stockOrStatusConcepts: [
      {
        label: 'Unrestricted-Use Stock (F2)',
        detail: 'Available immediately for customer sales orders, ATP checks, and production consumption.',
      },
      {
        label: 'Quality Inspection Stock (Q4)',
        detail: 'Physically on site but locked from shipping until QA Lab posts a Usage Decision (QA32).',
      },
      {
        label: 'Blocked Stock (B6)',
        detail: 'Damaged, recalled, or disputed stock excluded from MRP availability and outbound picking.',
      },
      {
        label: 'MD04 Exception 10 / 20',
        detail: 'Msg 10 = "Reschedule In" (expedite PO earlier); Msg 20 = "Cancel Process" (excess supply).',
      },
    ],
    steps: [
      {
        id: 'mm-me51n',
        tcode: 'ME51N',
        title: 'Create Purchase Requisition (PR)',
        fioriApp: 'Manage Purchase Requisitions (F1048)',
        purpose: 'Internal demand signal asking Purchasing to source 500 units of Servo Motor (SKU-SM-400) for Plant 1000.',
        beginnerNote: 'A PR is an internal wish-list—nothing has been sent to an external vendor yet.',
        fields: [
          {
            key: 'material',
            label: 'Material Number',
            placeholder: 'SKU-SM-400',
            expectedValue: 'SKU-SM-400',
            helperText: 'Enter SKU-SM-400 (Servo Motor 400W)',
          },
          {
            key: 'qty',
            label: 'Quantity',
            placeholder: '500',
            expectedValue: '500',
            helperText: 'MRP shortage requires 500 units',
          },
          {
            key: 'plant',
            label: 'Plant',
            placeholder: '1000',
            options: ['1000 (Chicago Main DC)', '2000 (Dallas Annex)', '3000 (EU Hub)'],
            expectedValue: '1000 (Chicago Main DC)',
            helperText: 'Select Plant 1000 where the shortage occurred',
          },
        ],
        docOutputPrefix: 'PR #10008412',
        hint: 'Use Material SKU-SM-400, Quantity 500, and Plant 1000 (Chicago Main DC).',
        mentorBreakdown:
          'You created Purchase Requisition #10008412. In real SAP environments, MD01/MRP creates most PRs overnight, while planners create manual ME51N PRs for rush needs.',
      },
      {
        id: 'mm-me21n',
        tcode: 'ME21N',
        title: 'Create Purchase Order (PO)',
        fioriApp: 'Create Purchase Order - Advanced (F0842A)',
        purpose: 'Adopt PR #10008412 into a legally binding PO sent to approved vendor Apex Motors (V-2040) under FOB Busan.',
        beginnerNote: 'ME21N locks in vendor, contracted unit price, Incoterms, and GR-based invoice verification.',
        fields: [
          {
            key: 'vendor',
            label: 'Vendor Account',
            placeholder: 'V-2040',
            options: ['V-2040 (Apex Motors - Approved)', 'V-9991 (Blocked Vendor)'],
            expectedValue: 'V-2040 (Apex Motors - Approved)',
            helperText: 'Always select an approved active vendor',
          },
          {
            key: 'incoterm',
            label: 'Incoterms® 2020',
            placeholder: 'FOB',
            options: ['FOB (Port of Loading)', 'EXW (Factory Door)', 'DDP (Duty Paid)'],
            expectedValue: 'FOB (Port of Loading)',
            helperText: 'Company ocean policy uses FOB for freight control',
          },
          {
            key: 'price',
            label: 'Contract Net Price ($/unit)',
            placeholder: '42',
            expectedValue: '42',
            helperText: 'Enter contracted $42 per unit',
          },
        ],
        docOutputPrefix: 'PO #450009841',
        hint: 'Pick V-2040 (Apex Motors - Approved), FOB (Port of Loading), and Net Price 42.',
        mentorBreakdown:
          'PO #450009841 ($21,000 total) is now legally issued! Notice how the PO price ($42) and quantity (500) become the baseline for 3-Way Matching in MIRO.',
      },
      {
        id: 'mm-migo',
        tcode: 'MIGO',
        title: 'Post Goods Receipt (Mvt 101)',
        fioriApp: 'Post Goods Receipt for Purchasing Document (F0843)',
        purpose: 'The container arrived at Plant 1000! Post physical Goods Receipt of 500 units into Quality Inspection stock first.',
        beginnerNote: 'Movement Type 101 = Goods Receipt against PO. Always match physical count—never blindly copy PO qty!',
        fields: [
          {
            key: 'movementType',
            label: 'Movement Type',
            placeholder: '101',
            options: ['101 (GR for Purchase Order)', '102 (Reversal of GR)', '601 (Goods Issue to Customer)'],
            expectedValue: '101 (GR for Purchase Order)',
            helperText: 'Select Movement Type 101 for inbound PO receiving',
          },
          {
            key: 'stockType',
            label: 'Destination Stock Type',
            placeholder: 'Quality Inspection',
            options: ['Quality Inspection (Pending QA)', 'Unrestricted-Use', 'Blocked Stock'],
            expectedValue: 'Quality Inspection (Pending QA)',
            helperText: 'New electronics lots require Quality Inspection before release',
          },
          {
            key: 'receivedQty',
            label: 'Verified Physical Qty',
            placeholder: '500',
            expectedValue: '500',
            helperText: 'Dock count verified 500 undamaged units',
          },
        ],
        docOutputPrefix: 'MatDoc #500019284',
        hint: 'Select Movement Type 101, Quality Inspection (Pending QA), and Verified Physical Qty 500.',
        mentorBreakdown:
          'Material Document #500019284 posted! SAP simultaneously debited Inventory ($21,000) and credited the GR/IR Clearing Account, and placed the 500 units in QA Hold until inspection passes.',
      },
      {
        id: 'mm-miro',
        tcode: 'MIRO',
        title: 'Logistics Invoice Verification (3-Way Match)',
        fioriApp: 'Create Supplier Invoice (F0859)',
        purpose: 'Verify Apex Motors’ incoming invoice against PO #450009841 (500 @ $42 = $21,000) and MIGO Receipt (500 units).',
        beginnerNote: 'MIRO compares PO + MIGO + Vendor Invoice. If all 3 match within tolerance, balance hits $0.00 and AP pays automatically.',
        fields: [
          {
            key: 'invoiceAmount',
            label: 'Invoice Gross Amount ($)',
            placeholder: '21000',
            expectedValue: '21000',
            helperText: '500 units × $42.00 contracted PO price = 21000',
          },
          {
            key: 'matchAction',
            label: '3-Way Match Verification',
            placeholder: 'Post Clean',
            options: [
              'Post Clean (PO = GR = Invoice = $21,000)',
              'Block for Quantity Variance (DQ)',
              'Block for Price Variance (PP)',
            ],
            expectedValue: 'Post Clean (PO = GR = Invoice = $21,000)',
            helperText: 'All three documents match at 500 units and $42/unit',
          },
        ],
        docOutputPrefix: 'InvDoc #510560912',
        hint: 'Enter 21000 and choose Post Clean (PO = GR = Invoice = $21,000).',
        mentorBreakdown:
          'Clean 3-Way Match complete! GR/IR cleared to $0.00 and Invoice #510560912 is scheduled for automated Net-30 payment.',
      },
    ],
  },
  {
    id: 'sd',
    name: 'SAP SD',
    fullName: 'Sales & Distribution (Order-to-Cash & ATP)',
    description:
      'Execute the complete outbound revenue workflow from Sales Order entry and ATP confirmation through Outbound Delivery, Picking, Post Goods Issue (PGI), and Customer Billing.',
    stockOrStatusConcepts: [
      {
        label: 'ATP Check (CO09 / VA01)',
        detail: 'Real-time check confirming whether Unrestricted Stock + scheduled receipts can satisfy the requested delivery date.',
      },
      {
        label: 'Delivery Block (VA02)',
        detail: 'Prevents VL01N creation when credit, export compliance, or management review is pending.',
      },
      {
        label: 'Post Goods Issue (PGI)',
        detail: 'The legal moment ownership/inventory leaves your plant in VL02N—posts COGS and unlocks VF01 billing.',
      },
      {
        label: 'Billing Block',
        detail: 'Stops VF01 invoicing when pricing approvals or POD confirmation are still outstanding.',
      },
    ],
    steps: [
      {
        id: 'sd-va01',
        tcode: 'VA01',
        title: 'Create Sales Order & Run ATP Check',
        fioriApp: 'Manage Sales Orders (F1873)',
        purpose: 'Enter Standard Order (OR) for customer Horizon Retail for 200 units of SKU-SM-400 and confirm ATP availability.',
        beginnerNote: 'Order Type "OR" is SAP’s universal Standard Sales Order. VA01 immediately checks credit and ATP stock.',
        fields: [
          {
            key: 'orderType',
            label: 'Sales Order Type',
            placeholder: 'OR',
            options: ['OR (Standard Order)', 'RE (Customer Return)', 'CR (Credit Memo Request)'],
            expectedValue: 'OR (Standard Order)',
            helperText: 'Use Standard Order (OR) for normal outbound sales',
          },
          {
            key: 'qty',
            label: 'Order Quantity',
            placeholder: '200',
            expectedValue: '200',
            helperText: 'Customer PO requests 200 units (ATP available: 500)',
          },
          {
            key: 'priority',
            label: 'Delivery Priority',
            placeholder: '01',
            options: ['01 (High / Strategic SLA)', '02 (Normal)', '03 (Low / Flexible)'],
            expectedValue: '01 (High / Strategic SLA)',
            helperText: 'Horizon Retail has strict OTIF penalties—assign Priority 01',
          },
        ],
        docOutputPrefix: 'SO #1004921',
        hint: 'Choose OR (Standard Order), Quantity 200, and Delivery Priority 01.',
        mentorBreakdown:
          'Sales Order #1004921 created with 200/200 ATP confirmed! Setting Delivery Priority 01 protects this order if V_V2 backorder rescheduling runs later.',
      },
      {
        id: 'sd-vl01n',
        tcode: 'VL01N',
        title: 'Create Outbound Delivery',
        fioriApp: 'Create Outbound Deliveries - From Sales Orders (F0869A)',
        purpose: 'Convert confirmed Sales Order #1004921 into an executable warehouse Outbound Delivery at Shipping Point 1000.',
        beginnerNote: 'Warehouse pickers do not work off Sales Orders—they pick against the Outbound Delivery created in VL01N.',
        fields: [
          {
            key: 'shippingPoint',
            label: 'Shipping Point',
            placeholder: '1000',
            options: ['1000 (Chicago Dock)', '2000 (Dallas Dock)'],
            expectedValue: '1000 (Chicago Dock)',
            helperText: 'Must match the plant/shipping point assigned on SO #1004921',
          },
          {
            key: 'deliveryBlockCheck',
            label: 'Compliance & Credit Block Check',
            placeholder: 'Clear',
            options: ['Verified Clear — Proceed to Delivery', 'Leave Delivery Block Active'],
            expectedValue: 'Verified Clear — Proceed to Delivery',
            helperText: 'Confirm zero credit or compliance holds before releasing to floor',
          },
        ],
        docOutputPrefix: 'Deliv #80007412',
        hint: 'Select Shipping Point 1000 (Chicago Dock) and Verified Clear — Proceed to Delivery.',
        mentorBreakdown:
          'Outbound Delivery #80007412 has now dropped into the warehouse picking queue (EWM/WM).',
      },
      {
        id: 'sd-vl02n',
        tcode: 'VL02N',
        title: 'Confirm Picking & Post Goods Issue (PGI)',
        fioriApp: 'Change Outbound Delivery (VL02N)',
        purpose: 'Record 200 units picked & loaded onto the carrier trailer and execute Post Goods Issue (Movement Type 601).',
        beginnerNote: 'Forgetting to click Post Goods Issue (PGI) is the #1 rookie error—goods leave the dock physically, but SAP inventory stays wrong and Finance cannot invoice!',
        fields: [
          {
            key: 'pickedQty',
            label: 'Picked Quantity',
            placeholder: '200',
            expectedValue: '200',
            helperText: 'Picked quantity must equal delivery quantity (200) before PGI',
          },
          {
            key: 'action',
            label: 'Execution Action',
            placeholder: 'Post Goods Issue',
            options: ['Post Goods Issue (PGI — Mvt 601)', 'Save Only (Do Not Post GI)'],
            expectedValue: 'Post Goods Issue (PGI — Mvt 601)',
            helperText: 'Execute PGI once the trailer doors seal',
          },
        ],
        docOutputPrefix: 'PGI MatDoc #49008121',
        hint: 'Enter Picked Quantity 200 and select Post Goods Issue (PGI — Mvt 601).',
        mentorBreakdown:
          'PGI succeeded! Unrestricted stock dropped by 200 units, COGS posted automatically to Finance, and Delivery #80007412 is now ready for customer billing.',
      },
      {
        id: 'sd-vf01',
        tcode: 'VF01',
        title: 'Create Customer Billing Document',
        fioriApp: 'Create Billing Documents (F0798)',
        purpose: 'Generate the official customer invoice referencing PGI’d Outbound Delivery #80007412.',
        beginnerNote: 'Completes the Order-to-Cash revenue cycle and posts Accounts Receivable automatically.',
        fields: [
          {
            key: 'billingType',
            label: 'Billing Type',
            placeholder: 'F2',
            options: ['F2 (Standard Customer Invoice)', 'G2 (Credit Memo)', 'S1 (Invoice Cancellation)'],
            expectedValue: 'F2 (Standard Customer Invoice)',
            helperText: 'Standard outbound delivery invoices use Billing Type F2',
          },
          {
            key: 'refDoc',
            label: 'Reference Delivery Status',
            placeholder: 'PGI Complete',
            options: ['PGI Complete (Ready to Bill)', 'Not Yet Shipped'],
            expectedValue: 'PGI Complete (Ready to Bill)',
            helperText: 'VF01 requires completed PGI before invoicing',
          },
        ],
        docOutputPrefix: 'Invoice #90006218',
        hint: 'Select F2 (Standard Customer Invoice) and PGI Complete (Ready to Bill).',
        mentorBreakdown:
          'Order-to-Cash complete! Invoice #90006218 posted revenue and Accounts Receivable cleanly with zero billing blocks.',
      },
    ],
  },
  {
    id: 'ewm',
    name: 'SAP EWM',
    fullName: 'Extended Warehouse Management (Tasks, Waves, HU & PI01)',
    description:
      'Master granular warehouse floor execution: directed putaway with Handling Units (HU), high-velocity bin slotting, carrier-cutoff wave management, and physical inventory (PI01).',
    stockOrStatusConcepts: [
      {
        label: 'Handling Unit (HU)',
        detail: 'Scannable unique barcode (SSCC/LPN) wrapping pallet + packed stock so one scan moves 40 cases.',
      },
      {
        label: 'Warehouse Task (WT)',
        detail: 'Executable RF scanner instruction moving stock from Source Bin (e.g., GR-ZONE) to Destination Bin.',
      },
      {
        label: 'Wave Management',
        detail: 'Groups outbound delivery items by carrier cutoff time and releases pick tasks automatically.',
      },
      {
        label: 'Physical Inventory (PI01)',
        detail: 'Creates bin count documents, triggers recounts on high variances, and posts to Difference Analyzer.',
      },
    ],
    steps: [
      {
        id: 'ewm-hu-putaway',
        tcode: '/SCWM/PRDI',
        title: 'Inbound HU Creation & Directed Putaway Slotting',
        fioriApp: 'Maintain Inbound Delivery (EWM)',
        purpose: 'Pack 40 cases of fast-moving A-item SKU-SM-400 onto Pallet HU #18000512 and confirm slotting into the Golden Zone.',
        beginnerNote: 'Fast-moving A-items belong in ground-level Golden Zone bins near outbound packing—never high back racks!',
        fields: [
          {
            key: 'slotZone',
            label: 'Target Putaway Storage Type',
            placeholder: 'Golden Zone',
            options: [
              '0010 — Fast-Mover Golden Zone (Near Pack)',
              '0090 — High-Bay Bulk Reserve (Far Back)',
              '9020 — Quarantine / Blocked Cage',
            ],
            expectedValue: '0010 — Fast-Mover Golden Zone (Near Pack)',
            helperText: 'Slot fast-moving A-items in Zone 0010 to slash picker travel distance',
          },
          {
            key: 'confirmScan',
            label: 'RF Bin Check-Digit Confirmation',
            placeholder: 'Confirmed',
            options: ['Scan HU + Bin Check-Digit (Confirmed)', 'Skip Scan (Paper Log)'],
            expectedValue: 'Scan HU + Bin Check-Digit (Confirmed)',
            helperText: 'RF check-digit verification prevents phantom stock',
          },
        ],
        docOutputPrefix: 'EWM WT #70004192',
        hint: 'Slot into 0010 — Fast-Mover Golden Zone and confirm Scan HU + Bin Check-Digit.',
        mentorBreakdown:
          'Warehouse Task #70004192 confirmed! HU #18000512 is live in Bin 0010-A01-01, immediately visible for outbound picking waves.',
      },
      {
        id: 'ewm-wave',
        tcode: '/SCWM/WAVE',
        title: 'Outbound Wave Release & Carrier Cutoff Balancing',
        fioriApp: 'Warehouse Management Monitor (/SCWM/MON)',
        purpose: 'Group 45 parcel orders due for the 4:30 PM FedEx cutoff into Wave #W-1400 and release pick tasks 4 hours ahead.',
        beginnerNote: 'Wave management aligns warehouse labor with physical carrier truck departure schedules.',
        fields: [
          {
            key: 'waveRule',
            label: 'Wave Grouping Criterion',
            placeholder: 'Carrier Cutoff',
            options: [
              'Carrier Cutoff Time (4:30 PM FedEx)',
              'Random Alphabetical Customer Name',
              'Oldest SKU Creation Date',
            ],
            expectedValue: 'Carrier Cutoff Time (4:30 PM FedEx)',
            helperText: 'Group waves by shipping cutoff so every trailer leaves on time',
          },
          {
            key: 'releaseLead',
            label: 'Release Timing',
            placeholder: '4 hrs prior',
            options: ['Release 4 Hours Before Cutoff', 'Release 20 Minutes Before Cutoff'],
            expectedValue: 'Release 4 Hours Before Cutoff',
            helperText: 'Allows adequate buffer for picking, packing, and staging',
          },
        ],
        docOutputPrefix: 'Wave #W-1400',
        hint: 'Group by Carrier Cutoff Time (4:30 PM FedEx) and Release 4 Hours Before Cutoff.',
        mentorBreakdown:
          'Wave #W-1400 released cleanly! EWM split picking tasks across 3 zone pickers, hitting 99.8% on-time trailer load.',
      },
      {
        id: 'ewm-pi01',
        tcode: 'PI01',
        title: 'Physical Inventory Cycle Count Difference Triage',
        fioriApp: 'Process Physical Inventory (/SCWM/PI_PROCESS)',
        purpose: 'Counter finds 85 units vs. 100 book units in Bin 0010-B04 (-15 units = $2,100 variance, exceeding $500 tolerance).',
        beginnerNote: 'When a variance exceeds threshold, NEVER post immediately—trigger a blind recount and check open tasks first!',
        fields: [
          {
            key: 'piAction',
            label: 'Variance Resolution Step',
            placeholder: 'Recount',
            options: [
              'Trigger Blind Recount + Audit Open WTs Before Posting',
              'Immediately Write Off -$2,100 Without Recount',
              'Ignore Variance & Close Document',
            ],
            expectedValue: 'Trigger Blind Recount + Audit Open WTs Before Posting',
            helperText: 'Tolerance exceeded ($2,100 > $500) requires formal recount & audit',
          },
        ],
        docOutputPrefix: 'PI Doc #30001841',
        hint: 'Always Trigger Blind Recount + Audit Open WTs before posting a high-value inventory adjustment.',
        mentorBreakdown:
          'Recount found 15 units tucked in adjacent Bin 0010-B05! Relocating via ad-hoc WT saved a $2,100 write-off.',
      },
    ],
  },
  {
    id: 'tm',
    name: 'SAP TM',
    fullName: 'Transportation Management (Freight Units, Tendering & Settlement)',
    description:
      'Plan and execute domestic & international freight inside SAP TM: convert orders into Freight Units, run automated carrier tendering, manage Freight Orders, and audit Freight Settlement Documents.',
    stockOrStatusConcepts: [
      {
        label: 'Freight Unit (FU)',
        detail: 'Smallest transportable demand unit automatically generated from a Sales Order or PO.',
      },
      {
        label: 'Freight Order (FO)',
        detail: 'Consolidated truck/container execution document combining multiple Freight Units onto one carrier.',
      },
      {
        label: 'Carrier Tendering (RFQ)',
        detail: 'Automated waterfall or broadcast bidding sending EDI 204 offers to ranked contracted carriers.',
      },
      {
        label: 'Freight Settlement (FSD)',
        detail: 'Transfers audited freight accruals to SAP MM/FI so carrier invoices auto-match without overbilling.',
      },
    ],
    steps: [
      {
        id: 'tm-fu',
        tcode: 'TM Cockpit',
        title: 'Freight Unit Building & Load Consolidation',
        fioriApp: 'Transportation Cockpit (/SCMTMS/PLN)',
        purpose: 'Combine three Northeast Freight Units (8 + 7 + 9 = 24 pallets, 15,800 kg) heading to Boston/Newark into one optimal load.',
        beginnerNote: 'Consolidating three small LTL Freight Units into one multi-stop FTL Freight Order slashes freight cost by 35%+.',
        fields: [
          {
            key: 'modeChoice',
            label: 'Consolidated Transport Mode',
            placeholder: 'FTL',
            options: [
              '1 × Multi-Stop 53ft FTL Freight Order (24 Pallets)',
              '3 × Separate LTL Shipments',
              'Air Freight Express',
            ],
            expectedValue: '1 × Multi-Stop 53ft FTL Freight Order (24 Pallets)',
            helperText: '24 pallets fits perfectly inside one 53ft FTL trailer (max 26–30 pallets)',
          },
        ],
        docOutputPrefix: 'FO #61004821',
        hint: 'Consolidate all 24 pallets into 1 × Multi-Stop 53ft FTL Freight Order.',
        mentorBreakdown:
          'Freight Order #61004821 created! Consolidating 3 LTL moves into 1 multi-stop FTL saved $1,420 and eliminated hub transfer damage.',
      },
      {
        id: 'tm-tender',
        tcode: 'TM Tender',
        title: 'Carrier Selection & Waterfall Tendering',
        fioriApp: 'Manage Freight Orders (F3635)',
        purpose: 'Tender FO #61004821 using contracted Routing Guide (Carrier #1 $2,150, Carrier #2 $2,280, Spot Broker $3,100).',
        beginnerNote: 'Waterfall tendering offers the load sequentially to contracted carriers first before touching the expensive spot market.',
        fields: [
          {
            key: 'tenderStrategy',
            label: 'Tendering Strategy',
            placeholder: 'Waterfall',
            options: [
              'Sequential Waterfall (Contract #1 → Contract #2 → Spot)',
              'Direct Spot Broker ($3,100)',
              'Email All Carriers Manually Without Rate Card',
            ],
            expectedValue: 'Sequential Waterfall (Contract #1 → Contract #2 → Spot)',
            helperText: 'Protect contracted rates with automated sequential waterfall tendering',
          },
        ],
        docOutputPrefix: 'Tender #TND-9012',
        hint: 'Select Sequential Waterfall (Contract #1 → Contract #2 → Spot).',
        mentorBreakdown:
          'Carrier #1 accepted Tender #TND-9012 via EDI 990 within 18 minutes at the contracted $2,150 rate!',
      },
      {
        id: 'tm-fsd',
        tcode: 'TM FSD',
        title: 'Freight Settlement & Accessorial Audit',
        fioriApp: 'Manage Freight Settlement Documents (F3639)',
        purpose: 'Carrier invoices $2,400 ($2,150 contracted + $250 detention claim), but GPS gate timestamps show trailer loaded in 45 mins (inside 2-hour free time).',
        beginnerNote: 'Automated TM Freight Settlement catches invalid detention and accessorial overbilling before AP cuts a check.',
        fields: [
          {
            key: 'auditDecision',
            label: 'Freight Bill Audit Action',
            placeholder: 'Dispute',
            options: [
              'Dispute $250 Detention via Gate Timestamps & Settle $2,150',
              'Approve Full $2,400 Without Checking Timestamps',
            ],
            expectedValue: 'Dispute $250 Detention via Gate Timestamps & Settle $2,150',
            helperText: '45 mins loading is well within the 2-hour free loading allowance',
          },
        ],
        docOutputPrefix: 'FSD #71002914',
        hint: 'Dispute the invalid $250 detention fee using your dock gate timestamps and settle at $2,150.',
        mentorBreakdown:
          'FSD #71002914 transferred $2,150 cleanly to SAP MM/FI (SES/MIRO) and saved $250 in erroneous accessorial billing!',
      },
    ],
  },
];

export const SAP_FLASH_CARDS: SapFlashCard[] = [
  {
    id: 'sf-1',
    tcode: 'MIGO',
    module: 'MM',
    question: 'Which SAP transaction posts a physical Goods Receipt (Movement Type 101) against a Purchase Order?',
    options: ['MIRO', 'MIGO', 'ME21N', 'VF01'],
    correctIndex: 1,
    explanation: 'MIGO handles Goods Movements including Goods Receipt (101) and Goods Issue.',
  },
  {
    id: 'sf-2',
    tcode: 'MIRO',
    module: 'MM',
    question: 'Which transaction performs Logistics Invoice Verification (3-Way Match) for incoming supplier invoices?',
    options: ['ME51N', 'VL01N', 'MIRO', 'MMBE'],
    correctIndex: 2,
    explanation: 'MIRO matches PO, Goods Receipt, and Vendor Invoice and triggers DQ/PP payment blocks on variances.',
  },
  {
    id: 'sf-3',
    tcode: 'MD04',
    module: 'MM',
    question: 'A planner wants to check live stock, incoming POs, customer demand, and MRP reschedule exception messages for one SKU. Which T-code?',
    options: ['MD04', 'VF01', 'PI01', 'VA01'],
    correctIndex: 0,
    explanation: 'MD04 is the dynamic Stock/Requirements List—the daily cockpit of every supply planner.',
  },
  {
    id: 'sf-4',
    tcode: 'VA01',
    module: 'SD',
    question: 'Which T-code creates a new Customer Sales Order and triggers the Available-to-Promise (ATP) check?',
    options: ['VL01N', 'VA01', 'ME21N', 'V_V2'],
    correctIndex: 1,
    explanation: 'VA01 creates Sales Orders (e.g., Order Type OR) with automated credit and ATP checks.',
  },
  {
    id: 'sf-5',
    tcode: 'VL02N',
    module: 'SD',
    question: 'Where does a shipping clerk enter picked quantities and execute Post Goods Issue (PGI) when the outbound truck departs?',
    options: ['VL02N', 'ME51N', 'VF01', 'MMBE'],
    correctIndex: 0,
    explanation: 'VL02N changes an Outbound Delivery to confirm picking/packing and execute PGI (Mvt 601).',
  },
  {
    id: 'sf-6',
    tcode: 'V_V2',
    module: 'SD',
    question: 'Inventory is short and you must reallocate confirmed ATP stock from a low-priority order to a VIP customer order. Which T-code?',
    options: ['MIGO', 'V_V2', 'VF01', 'ME21N'],
    correctIndex: 1,
    explanation: 'V_V2 runs Backorder Rescheduling to redistribute constrained ATP stock by delivery priority.',
  },
  {
    id: 'sf-7',
    tcode: 'MMBE',
    module: 'MM',
    question: 'Sales claims stock is zero even though Receiving unloaded 500 units. Which T-code shows Unrestricted vs. Quality Inspection vs. Blocked stock?',
    options: ['MMBE', 'VF01', 'VL06O', 'ME51N'],
    correctIndex: 0,
    explanation: 'MMBE (Stock Overview) breaks down exact stock quantities by Unrestricted, QA Inspection, Blocked, and In-Transit.',
  },
  {
    id: 'sf-8',
    tcode: 'VL06O',
    module: 'SD',
    question: 'At 3:30 PM before carrier cutoff, which monitor lists all open outbound deliveries still waiting on Picking or Post Goods Issue?',
    options: ['MIRO', 'VL06O', 'MD04', 'PI01'],
    correctIndex: 1,
    explanation: 'VL06O (Outbound Delivery Monitor) catches stuck deliveries before trailers depart.',
  },
  {
    id: 'sf-9',
    tcode: '/SCWM/MON',
    module: 'EWM',
    question: 'Which central SAP EWM monitor lets supervisors inspect open Warehouse Tasks, Waves, Handling Units, and bin stock?',
    options: ['/SCWM/MON', 'VA01', 'ME21N', 'VF01'],
    correctIndex: 0,
    explanation: '/SCWM/MON is the SAP EWM Warehouse Management Monitor control tower.',
  },
  {
    id: 'sf-10',
    tcode: 'VF01',
    module: 'SD',
    question: 'After Post Goods Issue finishes in VL02N, which T-code creates the customer billing document (invoice)?',
    options: ['MIRO', 'MIGO', 'VF01', 'VL01N'],
    correctIndex: 2,
    explanation: 'VF01 creates the customer billing document (F2) and posts Accounts Receivable.',
  },
];

export const SAP_ERROR_TICKETS: SapErrorTicket[] = [
  {
    id: 'ticket-1',
    ticketNumber: 'INC-4021',
    tcode: 'MIGO / MIRO',
    module: 'MM',
    errorCode: 'M8 082 — Quantity/Price Exceeds Tolerance',
    symptom:
      'Accounts Payable escalated that PO #45000711 (100 pcs @ $50) is blocked in MIRO. Receiving posted 90 pcs in MIGO, while vendor invoiced 100 pcs @ $55.',
    screenData: [
      { label: 'PO Qty / Price', value: '100 pcs @ $50.00 ($5,000)' },
      { label: 'MIGO Receipt (101)', value: '90 pcs ($4,500)' },
      { label: 'Vendor Invoice', value: '100 pcs @ $55.00 ($5,500)' },
      { label: 'Active SAP Blocks', value: 'DQ (Qty Variance) & PP (Price Variance)' },
    ],
    hint: 'Never fake a MIGO receipt to clear MIRO. Confirm physical count, pay only verified 90 pcs @ $50, and request a vendor credit memo.',
    options: [
      {
        id: 't1-a',
        label: 'Verify dock tally (90 pcs), post MIRO invoice reduction for $4,500 (90 × $50), and request credit memo for $1,000 variance',
        isCorrect: true,
        mentorFeedback:
          'Spot on! Enforcing 3-Way Match protects $1,000 from short-ship & unauthorized price hike while keeping inventory accurate.',
      },
      {
        id: 't1-b',
        label: 'Post an extra MIGO 101 for 10 units and raise PO price to $55 so the block vanishes',
        isCorrect: false,
        mentorFeedback:
          'Never post phantom Goods Receipts or approve unauthorized price hikes—this fails financial audits and injects 10 fake units into stock.',
      },
      {
        id: 't1-c',
        label: 'Delete the Purchase Order in ME22N',
        isCorrect: false,
        mentorFeedback:
          'You cannot delete a PO line that already has a posted MIGO Goods Receipt.',
      },
    ],
  },
  {
    id: 'ticket-2',
    ticketNumber: 'INC-4022',
    tcode: 'VA01 / MMBE',
    module: 'SD',
    errorCode: 'V1 150 — Only 0 Units Available on Requested Date',
    symptom:
      'Customer Service cannot confirm ATP for 120 units on Sales Order #100991 even though Receiving swears 300 units arrived yesterday.',
    screenData: [
      { label: 'MMBE Unrestricted-Use', value: '0 units' },
      { label: 'MMBE Quality Inspection (Q)', value: '300 units' },
      { label: 'MMBE Blocked Stock', value: '0 units' },
      { label: 'QA Lab Status', value: 'Inspection passed 2 hours ago; Usage Decision not posted yet' },
    ],
    hint: 'Look at WHERE the 300 units sit in MMBE—ATP only reads Unrestricted-Use stock unless configured otherwise.',
    options: [
      {
        id: 't2-a',
        label: 'Contact QA to post the completed Usage Decision (QA32) moving 300 units from Quality Inspection to Unrestricted-Use, then re-run ATP in VA02',
        isCorrect: true,
        mentorFeedback:
          'Exactly right! Goods sitting in Quality Inspection (Q) are invisible to standard SD ATP checks until QA posts Usage Decision to Unrestricted-Use.',
      },
      {
        id: 't2-b',
        label: 'Place a rush air-freight Purchase Order for 120 more units immediately',
        isCorrect: false,
        mentorFeedback:
          'Always check MMBE stock types before panic-buying! 300 passed units are already sitting in your building.',
      },
      {
        id: 't2-c',
        label: 'Cancel the customer’s Sales Order',
        isCorrect: false,
        mentorFeedback:
          'Unnecessary lost revenue—one 2-minute QA32 posting unlocks all 300 units.',
      },
    ],
  },
  {
    id: 'ticket-3',
    ticketNumber: 'INC-4023',
    tcode: 'VL06O / VL02N',
    module: 'SD',
    errorCode: 'VL 609 — Delivery Not Fully Picked (PGI Rejected)',
    symptom:
      'At 4:10 PM, Outbound Delivery #80005190 (50 units) is physically loaded on the FedEx truck, but VL02N rejects Post Goods Issue with error VL 609.',
    screenData: [
      { label: 'Delivery Qty', value: '50 units' },
      { label: 'Picked Qty Entered in VL02N', value: '0 units (WMS confirmation failed to sync)' },
      { label: 'Physical Status', value: '50 units verified packed & scanned on trailer' },
      { label: 'Carrier Departure', value: '4:30 PM (20 mins remaining)' },
    ],
    hint: 'SAP strictly enforces Picked Qty = Delivery Qty before allowing Post Goods Issue (PGI).',
    options: [
      {
        id: 't3-a',
        label: 'Verify physical pack manifest (50 units), confirm the missing pick task / update Picked Qty to 50 in VL02N, and immediately execute Post Goods Issue (PGI)',
        isCorrect: true,
        mentorFeedback:
          'Great save! Matching Picked Qty = Delivery Qty clears VL 609 so PGI posts before the 4:30 PM cutoff and Finance can bill in VF01.',
      },
      {
        id: 't3-b',
        label: 'Let the truck leave without PGI and fix it next month',
        isCorrect: false,
        mentorFeedback:
          'Leaving deliveries un-PGI’d corrupts real-time ATP inventory and delays customer invoicing.',
      },
      {
        id: 't3-c',
        label: 'Run MIRO to force the outbound shipment through',
        isCorrect: false,
        mentorFeedback:
          'MIRO is for inbound supplier invoices (MM), not outbound deliveries (SD).',
      },
    ],
  },
  {
    id: 'ticket-4',
    ticketNumber: 'INC-4024',
    tcode: 'MD04',
    module: 'MM',
    errorCode: 'MRP Exception 10 — Reschedule In (Shortage Ahead)',
    symptom:
      'Morning MD04 review shows SKU-PUMP-20 dropping to -140 units on Dec 18, while open PO #45000810 for 300 units is currently scheduled to arrive Dec 24.',
    screenData: [
      { label: 'Current Unrestricted Stock', value: '60 units' },
      { label: 'Sales Order Demand (Dec 18)', value: '-200 units (Projected Available: -140)' },
      { label: 'Open PO #45000810', value: '+300 units arriving Dec 24 (6 days late)' },
      { label: 'MRP Exception Message', value: '10 — Bring process forward (Reschedule In)' },
    ],
    hint: 'Exception 10 means you already have enough stock on order—it just arrives 6 days too late!',
    options: [
      {
        id: 't4-a',
        label: 'Do NOT place a duplicate PO; contact the supplier to expedite PO #45000810 forward by 6 days (to Dec 17) and update the confirmed delivery date in ME22N',
        isCorrect: true,
        mentorFeedback:
          'Classic MRP mastery! Exception 10 tells you to pull an existing PO earlier rather than placing redundant orders that create overstock.',
      },
      {
        id: 't4-b',
        label: 'Place a brand-new PO for another 300 units with standard 14-day lead time',
        isCorrect: false,
        mentorFeedback:
          'A new PO with a 14-day lead time arrives even later AND leaves you with 300 excess units!',
      },
      {
        id: 't4-c',
        label: 'Cancel PO #45000810 completely',
        isCorrect: false,
        mentorFeedback:
          'That is Exception Message 20 (Cancel), not Exception 10 (Reschedule In)! Canceling guarantees a permanent stockout.',
      },
    ],
  },
];
