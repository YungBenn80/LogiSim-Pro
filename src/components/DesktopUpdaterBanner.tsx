import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, ExternalLink, RefreshCw, Sparkles, X } from 'lucide-react';

interface UpdatePayload {
  status:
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
}

interface LogiSimDesktopBridge {
  isDesktop: boolean;
  platform: string;
  getVersion: () => Promise<string>;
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
      setUpdate(payload);

      if (payload.status === 'up-to-date') {
        clearTimer = setTimeout(() => {
          setUpdate(null);
        }, 4500);
      }
    });

    return () => {
      if (clearTimer) clearTimeout(clearTimer);
      unsubscribe();
    };
  }, []);

  // Completely invisible in web browsers — only shows inside packaged macOS desktop app
  if (!window.logisimDesktop?.isDesktop || !update || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-teal-500/40 bg-slate-900 text-white shadow-2xl p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
          {update.status === 'downloaded' || update.status === 'manual-download' ? (
            <Sparkles className="w-4 h-4 shrink-0" />
          ) : update.status === 'up-to-date' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : update.status === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          )}
          <span>
            {update.status === 'downloaded'
              ? `LogiSim Pro v${update.version ?? ''} Ready`
              : update.status === 'manual-download'
                ? `LogiSim Pro v${update.version ?? ''} Available`
                : update.status === 'downloading'
                  ? `Downloading Update (${update.percent ?? 0}%)`
                  : update.status === 'checking'
                    ? 'Checking for Updates...'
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

      {update.status === 'downloading' && (
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-teal-400 transition-all duration-200"
            style={{ width: `${Math.min(100, update.percent ?? 0)}%` }}
          />
        </div>
      )}

      {update.status === 'up-to-date' && update.message && (
        <p className="text-[11px] text-slate-300">{update.message}</p>
      )}

      {update.status === 'error' && (
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <p className="text-[11px] text-slate-300">
            {update.message ?? 'Check your internet connection and try again.'}
          </p>
          <button
            type="button"
            onClick={() => window.logisimDesktop?.checkForUpdates()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Retry
          </button>
        </div>
      )}

      {update.status === 'manual-download' && update.downloadUrl && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-[11px] text-slate-300">
            A newer Mac installer is published on GitHub Releases.
          </p>
          <button
            type="button"
            onClick={() => window.logisimDesktop?.openExternal?.(update.downloadUrl!)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Download .dmg
          </button>
        </div>
      )}

      {update.status === 'downloaded' && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-[11px] text-slate-300">
            Restart now to install the latest version automatically.
          </p>
          <button
            type="button"
            onClick={() => window.logisimDesktop?.installUpdate()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Restart &amp; Update
          </button>
        </div>
      )}
    </div>
  );
}
