import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';

interface UpdatePayload {
  status: 'checking' | 'available' | 'downloading' | 'downloaded' | 'up-to-date' | 'error';
  version?: string;
  percent?: number;
  message?: string;
}

interface LogiSimDesktopBridge {
  isDesktop: boolean;
  platform: string;
  getVersion: () => Promise<string>;
  checkForUpdates: () => Promise<boolean>;
  installUpdate: () => Promise<boolean>;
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
    const unsubscribe = bridge.onUpdateStatus((payload) => {
      if (payload.status === 'available' || payload.status === 'downloading' || payload.status === 'downloaded') {
        setDismissed(false);
        setUpdate(payload);
      }
    });
    return unsubscribe;
  }, []);

  // Completely invisible in web browsers — only shows inside packaged macOS desktop app when an update is active
  if (!window.logisimDesktop?.isDesktop || !update || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-teal-500/40 bg-slate-900 text-white shadow-2xl p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-teal-300">
          {update.status === 'downloaded' ? (
            <Sparkles className="w-4 h-4 shrink-0" />
          ) : (
            <Download className="w-4 h-4 shrink-0" />
          )}
          <span>
            {update.status === 'downloaded'
              ? `LogiSim Pro v${update.version ?? ''} Ready`
              : update.status === 'downloading'
                ? `Downloading Update (${update.percent ?? 0}%)`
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
