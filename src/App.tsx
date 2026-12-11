import { useCallback, useEffect, useMemo, useState } from 'react';
import { HardDrive, Laptop, Lock, Smartphone, Unlock, Wifi } from 'lucide-react';
import PcDashboard from './components/PcDashboard';
import MobileView from './components/MobileView';
import ClipboardBar from './components/ClipboardBar';
import { Badge } from './components/ui';
import { useSharedClipboard } from './lib/clipboard';
import { SAMPLE_FILE_TREE } from './lib/sampleData';
import type { Mode, MountedFile, Toast } from './lib/types';

let toastId = 0;

export default function App() {
  const [mode, setMode] = useState<Mode>('pc');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mountedFolder, setMountedFolder] = useState<{ name: string; tree: MountedFile[] } | null>(null);
  const { entries, push, syncing, error } = useSharedClipboard();

  const onToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = ++toastId;
    setToasts((prev) => [{ ...t, id }, ...prev].slice(0, 4));
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4500);
  }, []);

  const tree = mountedFolder?.tree ?? SAMPLE_FILE_TREE;
  const rootLabel = mountedFolder?.name ?? 'DESKTOP-WIN11 · Sample Share';
  const readOnly = !mountedFolder;

  const mobileContent = useMemo(
    () => <MobileView tree={tree} rootLabel={rootLabel} readOnly={readOnly} onToast={onToast} />,
    [tree, rootLabel, readOnly, onToast]
  );

  const clipboard = (
    <ClipboardBar
      entries={entries}
      onPush={push}
      sender={mode === 'pc' ? 'PC Host' : 'Mobile Client'}
      syncing={syncing}
      error={error}
    />
  );

  useEffect(() => {
    document.title = mode === 'pc' ? 'LanVault · PC Host' : 'LanVault · Mobile Client';
  }, [mode]);

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 antialiased">
      {/* Header + mode switcher */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
              <Laptop size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-100">LanVault</h1>
              <p className="text-[11px] text-slate-500">Wireless LAN file access · no app install</p>
            </div>
            <Badge tone="emerald" >
              <Wifi size={10} /> LAN
            </Badge>
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            {(
              [
                { key: 'pc', label: 'PC Host Dashboard', icon: HardDrive },
                { key: 'mobile', label: 'Mobile Client View', icon: Smartphone },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setMode(key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  mode === key
                    ? 'bg-indigo-500 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {mode === 'pc' ? (
          <div className="space-y-5">
            <PcDashboard
              mountedFolder={mountedFolder}
              setMountedFolder={setMountedFolder}
              toasts={toasts}
              onToast={onToast}
            />
            {clipboard}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Phone frame on desktop, plain card on mobile */}
            <div className="mx-auto w-full max-w-md rounded-[2rem] border border-slate-800 bg-slate-900 p-3 shadow-2xl shadow-indigo-500/5 min-[640px]:rounded-[2.5rem]">
              <div className="mb-2 flex items-center justify-between px-3 pt-1">
                <span className="h-1.5 w-16 rounded-full bg-slate-800" />
                <span className="font-mono text-[10px] text-slate-600">192.168.1.57</span>
                <span className="h-1.5 w-16 rounded-full bg-slate-800" />
              </div>
              <div className="rounded-[1.6rem] border border-slate-800 bg-slate-950 p-3">
                {mobileContent}
              </div>
            </div>
            {clipboard}
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
              {readOnly ? (
                <>
                  <Lock size={12} className="text-slate-600" />
                  Sample share is read-only — mount a real folder on the PC Host to enable uploads
                </>
              ) : (
                <>
                  <Unlock size={12} className="text-emerald-500" />
                  Real folder mounted with read/write access — uploads will land on your PC
                </>
              )}
            </p>
          </div>
        )}
      </main>

      {/* Toasts */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border bg-slate-900/95 p-3.5 shadow-xl backdrop-blur transition-all ${
              t.tone === 'success'
                ? 'border-emerald-500/40'
                : t.tone === 'warning'
                  ? 'border-amber-500/40'
                  : 'border-indigo-500/40'
            }`}
          >
            <p className="text-sm font-semibold text-slate-100">{t.title}</p>
            <p className="mt-0.5 text-xs text-slate-400">{t.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
