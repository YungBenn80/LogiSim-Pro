import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Cpu, Loader2, Send, Server, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askMentorAI, LOCAL_URL_PRESETS } from '../utils/mentorEngine';
import { AnimatedTabs, ModalShell, TabPanelTransition } from './MotionPrimitives';

export function AIMentorModal() {
  const { aiModalOpen, setAiModalOpen, aiPresetPrompt, progress, updateAiSettings } = useApp();
  const [activeTab, setActiveTab] = useState<'ask' | 'settings'>('ask');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [providerLabel, setProviderLabel] = useState('');
  const [warning, setWarning] = useState('');
  const [loading, setLoading] = useState(false);

  const [provider, setProvider] = useState(progress.aiSettings.provider);
  const [localBaseUrl, setLocalBaseUrl] = useState(progress.aiSettings.localBaseUrl);
  const [localModel, setLocalModel] = useState(progress.aiSettings.localModel);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (aiPresetPrompt) {
      setQuestion(aiPresetPrompt);
      setActiveTab('ask');
    }
  }, [aiPresetPrompt]);

  useEffect(() => {
    setProvider(progress.aiSettings.provider);
    setLocalBaseUrl(progress.aiSettings.localBaseUrl);
    setLocalModel(progress.aiSettings.localModel);
  }, [progress.aiSettings]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateAiSettings({
      provider,
      localBaseUrl: localBaseUrl.trim() || 'http://127.0.0.1:8080/v1',
      localModel: localModel.trim() || 'local-model',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setWarning('');
    try {
      const res = await askMentorAI(progress.aiSettings, question.trim());
      setAnswer(res.text);
      setProviderLabel(res.providerLabel);
      setWarning(res.warning ?? '');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Explain CIF vs DDP risk transfer with an example',
    'Walk me through SAP MIGO vs MIRO 3-Way Match',
    'How do EOQ, Safety Stock, and ROP work together?',
    'How do I answer a STAR interview question with zero prior experience?',
  ];

  return (
    <ModalShell
      open={aiModalOpen}
      onClose={() => setAiModalOpen(false)}
      labelledBy="ai-mentor-title"
      maxWidthClass="max-w-2xl"
    >
      <div className="flex max-h-[90vh] flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 id="ai-mentor-title" className="font-display text-base font-bold text-slate-900">
                Supply Chain AI Mentor
              </h2>
              <p className="truncate text-xs text-slate-500">
                Active:{' '}
                <span className="font-medium text-slate-700">
                  {progress.aiSettings.provider === 'offline'
                    ? 'Deterministic Offline Mentor'
                    : progress.aiSettings.provider === 'local'
                    ? `Local (${progress.aiSettings.localBaseUrl})`
                    : 'Gemini Cloud (Server-Managed)'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAiModalOpen(false)}
            aria-label="Close AI Mentor modal"
            className="shrink-0 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Gliding Spring Segmented Tab Bar */}
        <div className="border-b border-slate-200/80 bg-slate-50/70 px-4 py-2.5 sm:px-6">
          <AnimatedTabs
            layoutId="ai-mentor-tabs"
            activeId={activeTab}
            onChange={setActiveTab}
            fullWidthOnMobile
            tabs={[
              { id: 'ask', label: 'Ask Mentor' },
              { id: 'settings', label: 'Provider Settings' },
            ]}
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <TabPanelTransition panelKey={activeTab}>
          {activeTab === 'ask' ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Quick Mentor Questions</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {quickPrompts.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => setQuestion(qp)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 transition-colors"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAsk} className="space-y-3">
                <label
                  htmlFor="mentor-question-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Ask about any formula, Incoterm, SAP T-code, or crisis trade-off
                </label>
                <textarea
                  id="mentor-question-input"
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Example: Why did SAP MIRO block my invoice when MIGO received 450 of 500 units?"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="submit"
                    disabled={loading || !question.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        Get Mentor Breakdown
                      </>
                    )}
                  </button>
                </div>
              </form>

              {warning && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {warning}
                </div>
              )}

              {answer && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">Director Mentor Response</span>
                    <span className="font-mono text-[11px]">{providerLabel}</span>
                  </div>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                    {answer}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <fieldset className="space-y-2.5">
                <legend className="text-xs font-semibold text-slate-700">
                  Select AI Mentor Engine
                </legend>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    provider === 'offline'
                      ? 'border-indigo-500 bg-indigo-50/40'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="aiProvider"
                    value="offline"
                    checked={provider === 'offline'}
                    onChange={() => setProvider('offline')}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Built-in Deterministic Offline Mentor (Default Ready)
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      100% offline out-of-the-box grading, worked math explanations, and instant SAP/Incoterms guidance with zero server setup.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    provider === 'local'
                      ? 'border-indigo-500 bg-indigo-50/40'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="aiProvider"
                    value="local"
                    checked={provider === 'local'}
                    onChange={() => setProvider('local')}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Cpu className="h-4 w-4 text-indigo-600" />
                      Option 1: Local OpenAI-Compatible Server (Unsloth / Ollama / LM Studio)
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Connects directly to your local inference server and automatically strips{' '}
                      <code className="font-mono text-indigo-700">&lt;think&gt;...&lt;/think&gt;</code>{' '}
                      reasoning blocks. Automatically falls back to the offline mentor if unreachable.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors ${
                    provider === 'gemini'
                      ? 'border-indigo-500 bg-indigo-50/40'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="aiProvider"
                    value="gemini"
                    checked={provider === 'gemini'}
                    onChange={() => setProvider('gemini')}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Server className="h-4 w-4 text-blue-600" />
                      Option 2: Gemini Cloud Mentor (Server-Managed Route)
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Routes requests securely through <code className="font-mono">/api/ai/mentor</code>{' '}
                      using the environment’s server-managed Gemini credentials (no browser keys stored).
                    </p>
                  </div>
                </label>
              </fieldset>

              {provider === 'local' && (
                <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <label
                      htmlFor="local-base-url"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Local OpenAI-Compatible Base URL
                    </label>
                    <input
                      id="local-base-url"
                      type="url"
                      value={localBaseUrl}
                      onChange={(e) => setLocalBaseUrl(e.target.value)}
                      placeholder="http://127.0.0.1:8080/v1"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {LOCAL_URL_PRESETS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setLocalBaseUrl(preset.url)}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            localBaseUrl === preset.url
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="local-model-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Local Model Identifier
                    </label>
                    <input
                      id="local-model-name"
                      type="text"
                      value={localModel}
                      onChange={(e) => setLocalModel(e.target.value)}
                      placeholder="unsloth/qwen2.5-7b-instruct"
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="text-xs text-emerald-700">
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 font-medium">
                      <CheckCircle2 className="h-4 w-4" />
                      Provider settings saved locally.
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  Save Mentor Settings
                </button>
              </div>
            </form>
          )}
          </TabPanelTransition>
        </div>
      </div>
    </ModalShell>
  );
}
