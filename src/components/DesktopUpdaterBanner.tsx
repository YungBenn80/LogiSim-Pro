import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Link2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';

interface UpdatePayload {
  status:
    | 'needs-setup'
    | 'checking'
    | 'available'
    | 'downloading'
    | 'downloaded'
    | 'manual-download'
    | 'up-to-date'
    | 'error';
  version?: string;
  percent?: number;
  message?: string;
  downloadUrl?: string;
  releaseNotes?: string;
  repoSlug?: string;
  hasToken?: boolean;
}

interface LogiSimDesktopBridge {
  isDesktop: boolean;
  platform: string;
  getVersion: () => Promise<string>;
  getUpdateConfig?: () => Promise<{
    githubOwner: string;
    githubRepo: string;
    repoSlug: string;
    hasToken?: boolean;
  }>;
  setUpdateRepo?: (
    repoInput: string,
    tokenInput?: string
  ) => Promise<{ ok: boolean; repoSlug?: string; error?: string }>;
  checkForUpdates: () => Promise<boolean>;
  installUpdate: () => Promise<boolean>;
  openExternal?: (url: string) => Promise<boolean>;
  onUpdateStatus: (cb: (payload: UpdatePayload) => void) => () => void;
}

declare global {
  interface Window {
    logisimDesktop?: LogiSimDesktopBridge;
  }
}

export function DesktopUpdaterBanner() {
  const [update, setUpdate] = useState<UpdatePayload | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [repoInput, setRepoInput] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [savingRepo, setSavingRepo] = useState(false);

  useEffect(() => {
    const bridge = window.logisimDesktop;
    if (!bridge?.isDesktop) return;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;

    const unsubscribe = bridge.onUpdateStatus((payload) => {
      if (clearTimer) {
        clearTimeout(clearTimer);
        clearTimer = null;
      }
      setDismissed(false);
      setSetupError(null);
      if (payload.repoSlug) {
        setRepoInput(payload.repoSlug);
      }
      setUpdate(payload);

      if (payload.status === 'up-to-date') {
        clearTimer = setTimeout(() => {
          setUpdate(null);
        }, 5000);
      }
    });

    return () => {
      if (clearTimer) clearTimeout(clearTimer);
      unsubscribe();
    };
  }, []);

  async function handleSaveRepo(e: React.FormEvent) {
    e.preventDefault();
    const bridge = window.logisimDesktop;
    if (!bridge?.setUpdateRepo) return;
    setSavingRepo(true);
    setSetupError(null);
    try {
      const res = await bridge.setUpdateRepo(repoInput, tokenInput);
      if (!res.ok) {
        setSetupError(res.error ?? 'Enter a valid GitHub repository URL.');
      } else {
        setTokenInput('');
      }
    } finally {
      setSavingRepo(false);
    }
  }

  // Completely invisible in web browsers — only shows inside packaged macOS desktop app
  if (!window.logisimDesktop?.isDesktop || !update || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-teal-500/40 bg-slate-900 text-white shadow-2xl p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
          {update.status === 'downloaded' || update.status === 'manual-download' ? (
            <Sparkles className="w-4 h-4 shrink-0" />
          ) : update.status === 'needs-setup' ? (
            <Link2 className="w-4 h-4 shrink-0 text-teal-300" />
          ) : update.status === 'up-to-date' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : update.status === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          )}
          <span>
            {update.status === 'needs-setup'
              ? 'Connect GitHub for 1-Click Updates'
              : update.status === 'downloaded'
                ? `LogiSim Pro v${update.version ?? ''} Ready`
                : update.status === 'manual-download'
                  ? `LogiSim Pro v${update.version ?? ''} Available`
                  : update.status === 'downloading'
                    ? `Downloading v${update.version ?? ''} (${update.percent ?? 0}%)`
                    : update.status === 'checking'
                      ? 'Checking GitHub Releases...'
                      : update.status === 'up-to-date'
                        ? `Up to Date (v${update.version ?? ''})`
                        : update.status === 'error'
                          ? 'Update Check Issue'
                          : `New Update v${update.version ?? ''} Available`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-slate-400 hover:text-white cursor-pointer"
          aria-label="Dismiss update notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {update.status === 'needs-setup' && (
        <form onSubmit={handleSaveRepo} className="space-y-2.5">
          <p className="text-[11px] leading-relaxed text-slate-300">
            Paste your GitHub repo URL once. Leave the token blank if your repo is Public (recommended), or paste a read-only GitHub token if Private.
          </p>
          <input
            type="text"
            value={repoInput}
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="https://github.com/YungBenn80/LogiSim-Pro"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            autoFocus
          />
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder={
              update.hasToken
                ? 'Private repo token saved (leave blank to keep)'
                : 'Optional: GitHub token (only for Private repos)'
            }
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
          />
          {setupError && <p className="text-[11px] text-amber-300">{setupError}</p>}
          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              disabled={savingRepo || !repoInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${savingRepo ? 'animate-spin' : ''}`} />
              Save &amp; Check Updates
            </button>
          </div>
        </form>
      )}

      {update.status === 'downloading' && (
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-teal-400 transition-all duration-200"
              style={{ width: `${Math.min(100, update.percent ?? 0)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            Downloading and preparing automatic install...
          </p>
        </div>
      )}

      {update.status === 'up-to-date' && (
        <div className="space-y-1">
          {update.message && <p className="text-[11px] text-slate-300">{update.message}</p>}
          {update.repoSlug && (
            <p className="text-[10px] font-mono text-slate-400">Source: github.com/{update.repoSlug}</p>
          )}
        </div>
      )}

      {update.status === 'error' && (
        <div className="space-y-2 pt-0.5">
          <p className="text-[11px] leading-relaxed text-slate-300">
            {update.message ?? 'Check your internet connection and try again.'}
          </p>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setUpdate({
                  status: 'needs-setup',
                  version: update.version,
                  repoSlug: update.repoSlug,
                })
              }
              className="text-[11px] font-semibold text-teal-300 hover:text-teal-200 cursor-pointer"
            >
              Change GitHub Repo
            </button>
            <button
              type="button"
              onClick={() => window.logisimDesktop?.checkForUpdates()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          </div>
        </div>
      )}

      {update.status === 'manual-download' && update.downloadUrl && (
        <div className="space-y-2 pt-0.5">
          <p className="text-[11px] leading-relaxed text-slate-300">
            {update.message ?? 'A newer Mac installer is published on GitHub Releases.'}
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => window.logisimDesktop?.openExternal?.(update.downloadUrl!)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Download .dmg
            </button>
          </div>
        </div>
      )}

      {update.status === 'downloaded' && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-[11px] text-slate-300">
            Ready to replace this app and relaunch automatically.
          </p>
          <button
            type="button"
            onClick={() => window.logisimDesktop?.installUpdate()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Restart &amp; Install
          </button>
        </div>
      )}
    </div>
  );
}
