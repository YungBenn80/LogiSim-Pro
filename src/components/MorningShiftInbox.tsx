import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Inbox,
  Mail,
  MessageSquare,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ShiftAlert {
  id: string;
  channel: 'Email' | 'Slack' | 'WMS / ERP';
  sender: string;
  timestamp: string;
  severity: 'Critical' | 'High' | 'Medium';
  subject: string;
  body: string;
  slaImpact: string;
  options: {
    id: string;
    label: string;
    quality: 'optimal' | 'acceptable' | 'poor';
    points: number;
    feedback: string;
  }[];
}

const SHIFT_ALERTS: ShiftAlert[] = [
  {
    id: 'al-customs',
    channel: 'Email',
    sender: 'Expeditors Customs Brokerage',
    timestamp: '08:02 AM',
    severity: 'Critical',
    subject: 'URGENT: CBP Hold on Container MSKU-881204 — $1,400/day Demurrage Starts Tomorrow',
    body: 'US Customs placed an Intensive Document Hold on PO #4500912 because the Commercial Invoice lists DDP Long Beach instead of contracted FOB Busan. Need corrected invoice + LOA before 11:00 AM cutoff to avoid port demurrage.',
    slaImpact: '$1,400/day demurrage + production line risk',
    options: [
      {
        id: 'c-opt',
        label: 'Call supplier directly for amended FOB Busan invoice within 60 mins & pre-alert broker for immediate CBP re-filing',
        quality: 'optimal',
        points: 20,
        feedback: 'Optimal triage: attacking the customs hold immediately before the 11:00 AM cutoff saves $1,400/day in demurrage.',
      },
      {
        id: 'c-acc',
        label: 'Email supplier asking for revision by end of week and log a ticket in ERP',
        quality: 'acceptable',
        points: 10,
        feedback: 'Too slow: waiting until end of week triggers 3+ days of avoidable port demurrage ($4,200+).',
      },
      {
        id: 'c-poor',
        label: 'Ask broker to manually edit the PDF invoice ourselves without supplier sign-off',
        quality: 'poor',
        points: 0,
        feedback: 'Compliance violation: altering an exporter’s Commercial Invoice without issuer authorization risks CBP penalties.',
      },
    ],
  },
  {
    id: 'al-carrier',
    channel: 'Slack',
    sender: '#dock-dispatch · Mike R. (Shipping Lead)',
    timestamp: '08:05 AM',
    severity: 'Critical',
    subject: 'FTL Carrier No-Show at Door 4 — Walmart OTIF Cutoff in 3 Hours',
    body: 'Contracted carrier for Load #LD-4410 (22 pallets, $84k retail order) just cancelled due to a tractor breakdown. Walmart DC appointment is 6:00 PM tonight; missed delivery carries a 3% OTIF fine ($2,520).',
    slaImpact: '$2,520 Walmart chargeback + OTIF penalty',
    options: [
      {
        id: 'tr-opt',
        label: 'Trigger SAP TM backup carrier #2 immediately; if declined in 15 mins, book pre-vetted spot sprinter/FTL ($650 premium) to protect $2,520 OTIF',
        quality: 'optimal',
        points: 20,
        feedback: 'Textbook cost-vs-service math: spending $650 on a backup truck protects a $2,520 chargeback and customer scorecard.',
      },
      {
        id: 'tr-acc',
        label: 'Wait 2 hours to see if Carrier #1 finds a spare driver before calling backups',
        quality: 'acceptable',
        points: 10,
        feedback: 'High risk: waiting 2 hours leaves only 60 minutes before cutoff, making same-day FTL recovery nearly impossible.',
      },
      {
        id: 'tr-poor',
        label: 'Reschedule Walmart delivery to next Monday without notifying Sales',
        quality: 'poor',
        points: 0,
        feedback: 'Guaranteed OTIF failure and $2,520 compliance penalty plus blind-sided account managers.',
      },
    ],
  },
  {
    id: 'al-wms',
    channel: 'WMS / ERP',
    sender: 'SAP S/4HANA · MD04 / MMBE Alert',
    timestamp: '08:07 AM',
    severity: 'High',
    subject: 'VIP Sales Order #100842 Blocked — ATP Shows 0 Unrestricted Stock (240 Units in QA)',
    body: 'Customer Service escalated SO #100842 (80 units SKU-SM-400). MMBE shows 0 Unrestricted stock, but 240 units were received yesterday in MIGO and passed QA testing 45 minutes ago—QA32 Usage Decision not yet posted.',
    slaImpact: 'VIP order stalled unnecessarily',
    options: [
      {
        id: 'w-opt',
        label: 'Message QA Lead to post Usage Decision (QA32) moving 240 units to Unrestricted-Use, then re-run ATP in VA02',
        quality: 'optimal',
        points: 20,
        feedback: 'Fastest zero-cost fix! 240 passed units are already in the building—just locked in Q-stock.',
      },
      {
        id: 'w-acc',
        label: 'Split-ship from Dallas DC via expedited 2-day parcel ($480)',
        quality: 'acceptable',
        points: 10,
        feedback: 'Unnecessary freight spend when 240 units are sitting in your own dock waiting for a 1-minute QA32 release.',
      },
      {
        id: 'w-poor',
        label: 'Issue a rush air-freight Purchase Order for 80 new units',
        quality: 'poor',
        points: 0,
        feedback: 'Panic-buying duplicates inventory you already physically own on site.',
      },
    ],
  },
  {
    id: 'al-count',
    channel: 'WMS / ERP',
    sender: 'EWM Physical Inventory · PI01 Variance',
    timestamp: '08:11 AM',
    severity: 'Medium',
    subject: 'Cycle Count Variance Alert: Bin A-14-02 Short 18 Units ($3,240)',
    body: 'Overnight cycle counter recorded 82 units of PLC Controller vs. 100 book units. Variance exceeds $500 supervisor write-off limit.',
    slaImpact: '$3,240 inventory shrinkage risk',
    options: [
      {
        id: 'p-opt',
        label: 'Freeze bin adjustment, check open pick/putaway Warehouse Tasks, and assign a blind recount by a second counter',
        quality: 'optimal',
        points: 20,
        feedback: 'Audit-compliant best practice: most large bin variances trace to an unconfirmed RF task or adjacent bin mis-slotting.',
      },
      {
        id: 'p-acc',
        label: 'Post the -$3,240 write-off now so MRP can reorder faster',
        quality: 'acceptable',
        points: 8,
        feedback: 'Premature write-offs distort financial P&L and often create phantom overstock when missing cartons turn up in the next aisle.',
      },
      {
        id: 'p-poor',
        label: 'Delete the cycle count document to keep accuracy KPIs at 100%',
        quality: 'poor',
        points: 0,
        feedback: 'Falsifying inventory counts breaks SOX compliance and causes surprise stockouts later.',
      },
    ],
  },
  {
    id: 'al-dock',
    channel: 'Slack',
    sender: '#yard-ops · Priya S. (Receiving)',
    timestamp: '08:14 AM',
    severity: 'Medium',
    subject: '3 Unscheduled LTL Drop-Offs Backing Up Inbound Dock Doors 1–2',
    body: 'Three walk-in LTL drivers arrived without dock appointments while our scheduled live-unload ocean container (2-hr free time) is checking in at the guard shack.',
    slaImpact: 'Container detention ($125/hr) if live-unload waits',
    options: [
      {
        id: 'd-opt',
        label: 'Give Door 1 immediately to the scheduled live-unload ocean container (protecting free time), stage unscheduled LTLs in work-in queue after',
        quality: 'optimal',
        points: 20,
        feedback: 'Smart dock scheduling: honoring scheduled live-unloads prevents container detention fees while keeping yard discipline intact.',
      },
      {
        id: 'd-acc',
        label: 'Unload all 3 unscheduled LTLs first-come-first-served and let the ocean container wait 90 minutes',
        quality: 'acceptable',
        points: 8,
        feedback: 'First-come-first-served rewards unscheduled carriers and pushes your live-unload container into costly detention.',
      },
      {
        id: 'd-poor',
        label: 'Turn away all 4 trucks for the entire day',
        quality: 'poor',
        points: 0,
        feedback: 'Refusing scheduled inbound freight triggers redelivery fees and starves outbound fulfillment.',
      },
    ],
  },
];

const SHIFT_DURATION_SECS = 600; // 10 minutes

export function MorningShiftInbox() {
  const { awardBonusXp } = useApp();
  const [shiftStarted, setShiftStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SHIFT_DURATION_SECS);
  const [activeAlertId, setActiveAlertId] = useState<string>(SHIFT_ALERTS[0].id);
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [rewarded, setRewarded] = useState(false);

  const resolvedCount = Object.keys(decisions).length;
  const allResolved = resolvedCount === SHIFT_ALERTS.length;
  const timeExpired = shiftStarted && secondsLeft <= 0 && !allResolved;
  const isFinished = allResolved || timeExpired;

  useEffect(() => {
    if (!shiftStarted || isFinished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [shiftStarted, isFinished]);

  useEffect(() => {
    if (allResolved && !rewarded) {
      setRewarded(true);
      awardBonusXp(60);
    }
  }, [allResolved, rewarded, awardBonusXp]);

  const activeAlert = SHIFT_ALERTS.find((a) => a.id === activeAlertId) ?? SHIFT_ALERTS[0];
  const chosenOptionId = decisions[activeAlert.id];
  const chosenOption = activeAlert.options.find((o) => o.id === chosenOptionId);

  const totalScore = SHIFT_ALERTS.reduce((sum, al) => {
    const opt = al.options.find((o) => o.id === decisions[al.id]);
    return sum + (opt?.points ?? 0);
  }, 0);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleRestart = () => {
    setShiftStarted(true);
    setSecondsLeft(SHIFT_DURATION_SECS);
    setDecisions({});
    setActiveAlertId(SHIFT_ALERTS[0].id);
    setRewarded(false);
  };

  const handlePickOption = (alertId: string, optionId: string) => {
    if (decisions[alertId] || timeExpired) return;
    setDecisions((prev) => ({ ...prev, [alertId]: optionId }));
  };

  const channelIcon = (ch: ShiftAlert['channel']) => {
    if (ch === 'Email') return <Mail className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
    if (ch === 'Slack') return <MessageSquare className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />;
    return <Server className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
  };

  if (!shiftStarted) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            <Inbox className="w-4 h-4" />
            <span>Timed Multi-Event Operations Triage</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Monday 08:00 AM — Morning Shift Inbox
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Real supply chain coordinators rarely solve one neat problem at a time. You have{' '}
            <strong className="text-slate-900 dark:text-white">10 minutes</strong> to triage{' '}
            <strong className="text-slate-900 dark:text-white">5 simultaneous escalations</strong>{' '}
            hitting your Email, Slack, and SAP/WMS inbox—a Customs Hold, Carrier No-Show, VIP ATP Block, Cycle-Count Variance, and Dock Gridlock.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Live SLA Clock</p>
              <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">10:00</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Competing Alerts</p>
              <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-0.5">5 Channels</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Completion Bonus</p>
              <p className="text-lg font-bold font-mono text-teal-600 dark:text-teal-400 mt-0.5">+60 XP</p>
            </div>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShiftStarted(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Clock In & Start 10-Min Shift</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Live Shift Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Inbox className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Morning Shift Command Inbox
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {resolvedCount} of {SHIFT_ALERTS.length} alerts resolved · Score: {totalScore}/100
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-sm font-bold tabular-nums ${
              secondsLeft <= 120
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeFormatted}</span>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Shift</span>
          </button>
        </div>
      </div>

      {/* Finished Scorecard Banner */}
      {isFinished && (
        <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Trophy className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-base font-bold text-emerald-900 dark:text-emerald-100">
                {allResolved ? 'Shift Triage Complete!' : 'Shift Clock Expired'} — Score: {totalScore}/100 (
                {totalScore >= 85 ? 'Shift Commander' : totalScore >= 65 ? 'Solid Dispatcher' : 'Needs Prioritization'})
              </h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                {allResolved
                  ? `Cleared all 5 alerts with ${timeFormatted} remaining on the clock (+60 XP earned). Click any alert below to review feedback.`
                  : `Resolved ${resolvedCount} of ${SHIFT_ALERTS.length} alerts before time ran out.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-center"
          >
            Run Shift Again
          </button>
        </div>
      )}

      {/* Split Inbox View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Alert Queue List */}
        <div className="lg:col-span-5 space-y-2">
          {SHIFT_ALERTS.map((al) => {
            const isSelected = al.id === activeAlert.id;
            const pickedId = decisions[al.id];
            const pickedOpt = al.options.find((o) => o.id === pickedId);
            return (
              <button
                key={al.id}
                type="button"
                onClick={() => setActiveAlertId(al.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-teal-50/70 dark:bg-teal-950/35 border-teal-500 ring-1 ring-teal-500/30'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                    {channelIcon(al.channel)}
                    {al.channel}
                  </span>
                  <span className="font-mono text-slate-400">{al.timestamp}</span>
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                  {al.subject}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-semibold ${
                      al.severity === 'Critical'
                        ? 'text-rose-600 dark:text-rose-400'
                        : al.severity === 'High'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {al.severity} Priority
                  </span>
                  {pickedOpt ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {pickedOpt.points}/20 pts
                    </span>
                  ) : (
                    <span className="text-slate-400 font-medium">Awaiting action</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Alert Detail & Action Panel */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                {channelIcon(activeAlert.channel)}
                <span>{activeAlert.sender}</span>
              </span>
              <span className="font-mono text-slate-400">{activeAlert.timestamp}</span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {activeAlert.subject}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeAlert.body}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 pt-1">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Exposure: {activeAlert.slaImpact}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Your Triage Decision
            </p>
            {activeAlert.options.map((opt) => {
              const isPicked = chosenOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(chosenOptionId) || timeExpired}
                  onClick={() => handlePickOption(activeAlert.id, opt.id)}
                  className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all ${
                    isPicked
                      ? opt.quality === 'optimal'
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                        : opt.quality === 'acceptable'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100'
                      : chosenOptionId
                        ? 'border-slate-200 dark:border-slate-800 opacity-55 text-slate-600 dark:text-slate-400'
                        : 'border-slate-200 dark:border-slate-700 hover:border-teal-500 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="leading-snug">{opt.label}</span>
                    {isPicked && (
                      <span className="font-mono text-xs font-bold shrink-0">
                        +{opt.points} pts
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {chosenOption && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
                chosenOption.quality === 'optimal'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              }`}
            >
              {chosenOption.quality === 'optimal' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              )}
              <div className="space-y-1">
                <p className="font-bold">
                  {chosenOption.quality === 'optimal'
                    ? 'Optimal Dispatch Call (+20/20)'
                    : chosenOption.quality === 'acceptable'
                      ? `Workable but Sub-Optimal (+${chosenOption.points}/20)`
                      : 'High-Risk Call (0/20)'}
                </p>
                <p>{chosenOption.feedback}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
