import type { AIMentorSettings, CompetencyKey, InterviewQuestion, UserProgressState } from '../types';

export const LOCAL_URL_PRESETS = [
  { label: 'Default Local (8080)', url: 'http://127.0.0.1:8080/v1' },
  { label: 'Unsloth / llama.cpp (9931)', url: 'http://127.0.0.1:9931/v1' },
  { label: 'Ollama (11434)', url: 'http://localhost:11434/v1' },
  { label: 'LM Studio (1234)', url: 'http://localhost:1234/v1' },
] as const;

/**
 * Safely strips <think>...</think> reasoning blocks emitted by local reasoning models
 * (e.g., DeepSeek-R1, Qwen-QwQ, Unsloth GGUF builds).
 */
export function stripThinkingBlocks(rawText: string): string {
  if (!rawText) return '';
  // Remove complete <think>...</think> blocks (case-insensitive, multiline)
  let cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '');
  // If a response was cut off mid-thinking without a closing tag, strip from <think> onward
  cleaned = cleaned.replace(/<think>[\s\S]*$/gi, '');
  return cleaned.trim();
}

export interface InterviewGradeResult {
  score: number; // 0..100
  band: 'Strong Hire' | 'Hire / Ready' | 'Developing' | 'Needs Practice';
  matchedConcepts: string[];
  missingConcepts: string[];
  hasQuantitativeMetric: boolean;
  hasStarStructure: boolean;
  feedbackSteps: string[];
}

/**
 * Deterministic offline grading engine for mock interview responses.
 */
export function gradeInterviewResponseOffline(
  question: InterviewQuestion,
  userAnswer: string
): InterviewGradeResult {
  const text = userAnswer.trim();
  const lower = text.toLowerCase();
  const wordCount = text ? text.split(/\s+/).length : 0;

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const concept of question.keyConcepts) {
    const tokens = concept
      .toLowerCase()
      .split(/[\s/,-]+/)
      .filter((t) => t.length >= 2);
    const matched = tokens.some((tok) => lower.includes(tok));
    if (matched) matchedConcepts.push(concept);
    else missingConcepts.push(concept);
  }

  const conceptRatio =
    question.keyConcepts.length > 0 ? matchedConcepts.length / question.keyConcepts.length : 1;

  const hasQuantitativeMetric = /\d+(\.\d+)?\s*(%|days|hours|hrs|units|\$|usd|kg|cbm|pallets|orders|weeks)/i.test(
    text
  );

  const starSignals = [
    /(situation|context|during|when|project|course|capstone|volunteer|part-time)/i,
    /(task|goal|responsible|needed to|objective|challenge)/i,
    /(action|built|created|analyzed|called|coordinated|reconciled|escalated|calculated|used)/i,
    /(result|outcome|reduced|improved|saved|achieved|delivered|resolved|prevented)/i,
  ];
  const starHits = starSignals.filter((rx) => rx.test(text)).length;
  const hasStarStructure = starHits >= 3;

  let score = 0;
  if (wordCount < 8) {
    score = Math.min(25, Math.round(conceptRatio * 25));
  } else {
    const conceptPoints = conceptRatio * 55;
    const depthPoints = Math.min(20, (wordCount / 70) * 20);
    const metricPoints = hasQuantitativeMetric ? 12 : 0;
    const structurePoints =
      question.type === 'Behavioral (STAR)'
        ? hasStarStructure
          ? 13
          : starHits * 3
        : wordCount >= 25
        ? 13
        : 6;
    score = Math.min(100, Math.round(conceptPoints + depthPoints + metricPoints + structurePoints));
  }

  let band: InterviewGradeResult['band'] = 'Needs Practice';
  if (score >= 82) band = 'Strong Hire';
  else if (score >= 68) band = 'Hire / Ready';
  else if (score >= 48) band = 'Developing';

  const feedbackSteps: string[] = [
    `Concept Coverage (${matchedConcepts.length}/${question.keyConcepts.length}): ${
      matchedConcepts.length > 0
        ? `You hit key supply chain levers: ${matchedConcepts.join(', ')}.`
        : 'Include core domain terminology so interviewers immediately recognize your operational literacy.'
    }`,
  ];

  if (missingConcepts.length > 0) {
    feedbackSteps.push(
      `Missed High-Value Points: Consider weaving in ${missingConcepts.slice(0, 4).join(', ')} to show complete end-to-end thinking.`
    );
  }

  if (question.type === 'Behavioral (STAR)') {
    feedbackSteps.push(
      hasStarStructure
        ? 'STAR Structure Check: Clear Situation → Task → Action → Result flow detected.'
        : 'STAR Structure Tip: Explicitly separate what happened (Situation), what you owned (Task), the exact steps you took (Action), and the measurable outcome (Result).'
    );
  }

  feedbackSteps.push(
    hasQuantitativeMetric
      ? 'Quantitative Rigor: Strong — you anchored your answer with concrete numbers or KPIs.'
      : 'Quantitative Tip: Hiring managers love numbers. Add a metric (e.g., OTIF %, lead-time days saved, $ freight impact, or unit count).'
  );

  return {
    score,
    band,
    matchedConcepts,
    missingConcepts,
    hasQuantitativeMetric,
    hasStarStructure,
    feedbackSteps,
  };
}

export interface ReadinessBreakdown {
  overallScore: number;
  levelTitle: string;
  competencies: Record<CompetencyKey, number>;
  nextRecommendedAction: {
    title: string;
    reason: string;
    moduleTarget: 'foundations' | 'labs' | 'scenarios' | 'erp' | 'sap' | 'interviews' | 'readiness';
  };
}

export function calculateReadinessMetrics(
  state: UserProgressState,
  totals: {
    foundationsStages: number;
    formulaQuizzes: number;
    tradeDrills: number;
    scenariosByCompetency: Record<CompetencyKey, string[]>;
    erpOrders: number;
    sapSteps: number;
    sapTickets: number;
    interviewQuestions: number;
    roadmapDays: number;
  }
): ReadinessBreakdown {
  const pct = (done: number, total: number) =>
    total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

  const scenarioScoreFor = (comp: CompetencyKey) => {
    const ids = totals.scenariosByCompetency[comp] || [];
    if (ids.length === 0) return 0;
    const sum = ids.reduce((acc, id) => acc + (state.completedScenarios[id]?.score ?? 0), 0);
    return Math.round(sum / ids.length);
  };

  const quizDoneCount = (prefix: string) =>
    Object.entries(state.completedFormulaQuizzes).filter(
      ([id, passed]) => passed && id.startsWith(prefix)
    ).length;

  const foundationsScore = Math.round(
    pct(state.foundationsVisitedStages.length, totals.foundationsStages) * 0.7 +
      Math.min(100, state.glossaryBookmarked.length * 20) * 0.3
  );

  const inventoryScore = Math.round(
    pct(quizDoneCount('inv-'), 3) * 0.45 +
      scenarioScoreFor('inventory') * 0.35 +
      (state.csvTriageCompleted ? 100 : 0) * 0.2
  );

  const transportationScore = Math.round(
    pct(quizDoneCount('frt-'), 3) * 0.4 + scenarioScoreFor('transportation') * 0.6
  );

  const warehousingScore = Math.round(
    pct(quizDoneCount('wh-'), 3) * 0.4 + scenarioScoreFor('warehousing') * 0.6
  );

  const procurementScore = Math.round(
    pct(quizDoneCount('proc-'), 3) * 0.4 + scenarioScoreFor('procurement') * 0.6
  );

  const tradeDrillsDone = Object.values(state.completedTradeDrills).filter(Boolean).length;
  const globalTradeScore = Math.round(
    pct(quizDoneCount('trd-'), 3) * 0.3 +
      pct(tradeDrillsDone, totals.tradeDrills) * 0.35 +
      scenarioScoreFor('globalTrade') * 0.35
  );

  const erpDone = Object.values(state.erpOrdersResolved).filter(Boolean).length;
  const interviewDone = Object.keys(state.interviewScores).length;
  const analyticsScore = Math.round(
    pct(erpDone, totals.erpOrders) * 0.4 +
      (state.csvTriageCompleted ? 100 : 0) * 0.25 +
      pct(interviewDone, Math.min(8, totals.interviewQuestions)) * 0.2 +
      scenarioScoreFor('analytics') * 0.15
  );

  const sapStepsDone = Object.values(state.sapStepsCompleted).filter(Boolean).length;
  const sapTicketsDone = Object.values(state.sapTicketsResolved).filter(Boolean).length;
  const sapScore = Math.round(
    pct(sapStepsDone, totals.sapSteps) * 0.45 +
      pct(sapTicketsDone, totals.sapTickets) * 0.3 +
      scenarioScoreFor('sap') * 0.25
  );

  const competencies: Record<CompetencyKey, number> = {
    foundations: foundationsScore,
    inventory: inventoryScore,
    transportation: transportationScore,
    warehousing: warehousingScore,
    procurement: procurementScore,
    globalTrade: globalTradeScore,
    analytics: analyticsScore,
    sap: sapScore,
  };

  const values = Object.values(competencies);
  const overallScore = Math.round(values.reduce((a, b) => a + b, 0) / values.length);

  let levelTitle = 'Day-1 Trainee';
  if (overallScore >= 85) levelTitle = 'Job-Ready Supply Chain Specialist';
  else if (overallScore >= 65) levelTitle = 'Junior Operations Analyst';
  else if (overallScore >= 40) levelTitle = 'Associate Logistics Coordinator';
  else if (overallScore >= 15) levelTitle = 'Supply Chain Apprentice';

  let nextRecommendedAction: ReadinessBreakdown['nextRecommendedAction'] = {
    title: 'Walk through the End-to-End Supply Chain Bootcamp',
    reason: 'Start with how documents and physical freight move from Supplier to Customer.',
    moduleTarget: 'foundations',
  };

  if (foundationsScore < 50) {
    nextRecommendedAction = {
      title: 'Walk through the End-to-End Supply Chain Bootcamp',
      reason: 'Start with how documents and physical freight move from Supplier to Customer.',
      moduleTarget: 'foundations',
    };
  } else if (Object.keys(state.completedFormulaQuizzes).length < 3) {
    nextRecommendedAction = {
      title: 'Master EOQ, Safety Stock & Incoterms in Formula Labs',
      reason: 'Build fluency with the core math interviewers test in every entry-level screen.',
      moduleTarget: 'labs',
    };
  } else if (Object.keys(state.completedScenarios).length < 3) {
    nextRecommendedAction = {
      title: 'Complete Beginner Crisis Scenarios (#1, #2, #9)',
      reason: 'Practice real operational triage under cost, OTIF, and compliance pressure.',
      moduleTarget: 'scenarios',
    };
  } else if (erpDone < 5) {
    nextRecommendedAction = {
      title: 'Clear the 20-Order ERP Exception Queue',
      reason: 'Learn to spot invalid Incoterms, missing HS codes, and cube overflows before release.',
      moduleTarget: 'erp',
    };
  } else if (sapStepsDone < 4) {
    nextRecommendedAction = {
      title: 'Run SAP S/4HANA Procure-to-Pay (ME51N → MIRO)',
      reason: 'Gain practical T-code muscle memory so you stand out on Day 1.',
      moduleTarget: 'sap',
    };
  } else if (interviewDone < 3) {
    nextRecommendedAction = {
      title: 'Practice a Role-Specific Mock Interview',
      reason: 'Convert your simulator wins into crisp STAR-method interview answers.',
      moduleTarget: 'interviews',
    };
  } else {
    nextRecommendedAction = {
      title: 'Review Your 30-Day Job Readiness Plan',
      reason: 'Close any remaining skill gaps and export your progress portfolio.',
      moduleTarget: 'readiness',
    };
  }

  return {
    overallScore,
    levelTitle,
    competencies,
    nextRecommendedAction,
  };
}

/**
 * Queries either the Built-in Offline Deterministic Mentor, a Local OpenAI-Compatible Server,
 * or the Server-Managed Gemini proxy route (/api/ai/mentor).
 */
export async function askMentorAI(
  settings: AIMentorSettings,
  userPrompt: string,
  context?: string
): Promise<{ text: string; providerLabel: string; warning?: string }> {
  const deterministicFallback = buildDeterministicMentorResponse(userPrompt, context);

  if (settings.provider === 'offline') {
    return {
      text: deterministicFallback,
      providerLabel: 'Built-in Offline Mentor',
    };
  }

  if (settings.provider === 'local') {
    const base = settings.localBaseUrl.replace(/\/+$/, '');
    try {
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: settings.localModel || 'local-model',
          messages: [
            {
              role: 'system',
              content:
                'You are a Supply Chain & Logistics Director (APICS CSCP/CLTD, SAP S/4HANA expert) coaching a zero-experience graduate. Answer clearly in plain English with formulas, SAP T-codes, and real job steps.',
            },
            {
              role: 'user',
              content: context ? `Context:\n${context}\n\nQuestion:\n${userPrompt}` : userPrompt,
            },
          ],
          temperature: 0.3,
        }),
      });

      if (!res.ok) {
        throw new Error(`Local server responded with HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = data.choices?.[0]?.message?.content ?? '';
      const cleaned = stripThinkingBlocks(raw);
      return {
        text: cleaned || deterministicFallback,
        providerLabel: `Local LLM (${base})`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Connection refused';
      return {
        text: deterministicFallback,
        providerLabel: 'Offline Fallback (Local Unreachable)',
        warning: `Could not reach ${base} (${msg}). Showing built-in deterministic mentor answer instead.`,
      };
    }
  }

  // Server-managed Gemini proxy route (no client-side API key needed)
  try {
    const res = await fetch('/api/ai/mentor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userPrompt,
        context,
      }),
    });
    const data = (await res.json()) as { text?: string; error?: string; model?: string };
    if (!res.ok || !data.text) {
      return {
        text: deterministicFallback,
        providerLabel: 'Offline Fallback (Gemini Server Unconfigured)',
        warning:
          data.error ||
          'Gemini server route unavailable. Showing built-in deterministic mentor answer.',
      };
    }
    return {
      text: stripThinkingBlocks(data.text),
      providerLabel: `Gemini Mentor (${data.model || 'gemini-4-hydrogen'})`,
    };
  } catch {
    return {
      text: deterministicFallback,
      providerLabel: 'Offline Fallback (Network Unavailable)',
      warning: 'Could not reach server route. Showing built-in deterministic mentor answer.',
    };
  }
}

export function buildDeterministicMentorResponse(prompt: string, context?: string): string {
  const q = `${prompt} ${context ?? ''}`.toLowerCase();

  if (q.includes('eoq') || q.includes('safety stock') || q.includes('rop') || q.includes('reorder')) {
    return [
      'Mentor Breakdown — Inventory Control Fundamentals:',
      '1. EOQ (Economic Order Quantity) minimizes total annual ordering + holding cost: EOQ = sqrt((2 × D × S) / H).',
      '2. Safety Stock buffers against BOTH demand spikes and supplier delays: SS = Z × sqrt(L × σ_d² + d² × σ_L²). For a 95% cycle service level, use Z = 1.65.',
      '3. Reorder Point (ROP) tells your ERP when to trigger a Purchase Requisition: ROP = (Avg Daily Demand × Lead Time) + Safety Stock.',
      'Day-1 Job Tip: Never treat ROP as a fixed annual number—recalculate whenever a supplier lead time shifts by more than 2 days.',
    ].join('\n\n');
  }

  if (q.includes('incoterm') || q.includes('cif') || q.includes('ddp') || q.includes('fob') || q.includes('exw')) {
    return [
      'Mentor Breakdown — Incoterms® 2020 Risk vs. Cost Transfer:',
      '1. EXW puts maximum burden on the buyer (including export clearance at origin—often risky if you lack an entity there). FCA is usually safer.',
      '2. FOB & CIF apply strictly to Sea & Inland Waterway cargo; risk transfers on board the vessel at the port of loading even though CIF has the seller paying main ocean freight & minimum insurance.',
      '3. DDP puts maximum burden on the seller (including destination import clearance and duties). Watch out: if your supplier is not registered as Importer of Record in the destination country, DDP will trigger a Customs Hold.',
      'Day-1 Job Tip: Always verify the Incoterm on the Commercial Invoice matches the Purchase Order before releasing freight.',
    ].join('\n\n');
  }

  if (q.includes('migo') || q.includes('miro') || q.includes('va01') || q.includes('vl01') || q.includes('sap') || q.includes('md04')) {
    return [
      'Mentor Breakdown — SAP S/4HANA Logistics Flow:',
      '1. Procure-to-Pay (MM): ME51N (Purchase Requisition) → ME21N (Purchase Order) → MIGO (Goods Receipt, Mvt 101) → MIRO (Invoice Verification / 3-Way Match). Use MD04 to monitor live stock vs. requirements.',
      '2. Order-to-Cash (SD): VA01 (Sales Order + ATP check) → VL01N (Create Outbound Delivery) → VL02N (Pick & Post Goods Issue) → VF01 (Customer Billing).',
      '3. 3-Way Match Rule: MIRO compares PO price/qty, MIGO received qty, and Vendor Invoice. A variance beyond tolerance triggers an automatic Payment Block—never override it without written buyer/vendor credit memo approval.',
    ].join('\n\n');
  }

  if (q.includes('otif') || q.includes('warehouse') || q.includes('pick') || q.includes('dock')) {
    return [
      'Mentor Breakdown — Warehouse & Fulfillment KPIs:',
      '1. OTIF (On-Time In-Full) is multiplicative/strict: an order delivered on time with 1 missing SKU scores 0% OTIF. Always split root causes into Carrier Transit Delay (On-Time) vs. Inventory/Pick Error (In-Full).',
      '2. Space Utilization sweet spot is 75%–85%. Above 85%, honeycombing and putaway congestion spike forklift travel time and hurt Dock-to-Stock cycle time.',
      '3. Picking Strategy: Use Batch or Wave picking for high-volume multi-line e-commerce orders to cut walking travel time by 35%–50%.',
    ].join('\n\n');
  }

  if (q.includes('interview') || q.includes('star') || q.includes('resume') || q.includes('no experience')) {
    return [
      'Mentor Breakdown — Landing Your First Supply Chain Role With Zero Prior Experience:',
      '1. Use the STAR framework (Situation, Task, Action, Result) drawing from university capstones, Excel/SAP labs, part-time retail/stockroom work, or LogiSim Pro simulations.',
      '2. Speak in business outcomes: trade-offs between freight cost, lead time, working capital, and OTIF service level.',
      '3. Always ask the interviewer one operational question, e.g., "What is the biggest bottleneck between your ERP planning and warehouse execution right now?"',
    ].join('\n\n');
  }

  return [
    'Mentor Operational Checklist (Offline Guidance):',
    '1. Stabilize Service & Compliance First: Verify whether customer OTIF or customs/safety compliance is immediately at risk before optimizing minor cost differences.',
    '2. Quantify the Trade-Off: Compare total landed cost (freight + duties + detention/demurrage + stockout penalty) rather than unit freight rate alone.',
    '3. Document & Communicate Proactively: Update your ERP/WMS timestamps, notify stakeholders with a concrete ETA, and log the root cause so it does not recur.',
    'Tip: Ask specifically about EOQ, Safety Stock, Incoterms 2020, SAP T-codes (MIGO/MIRO/VA01), OTIF, or STAR interviews for targeted formulas and scripts.',
  ].join('\n\n');
}
