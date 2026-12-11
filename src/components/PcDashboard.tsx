import { useEffect, useState } from 'react';
import {
  Check,
  FolderOpen,
  HardDrive,
  Lock,
  Pencil,
  Plus,
  QrCode as QrIcon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Unlock,
  Wifi,
} from 'lucide-react';
import QrCode from './QrCode';
import { Badge, Card, Toggle } from './ui';
import { HOST_IP, HOST_NAME, INITIAL_DEVICES, INITIAL_FOLDERS } from '../lib/sampleData';
import { formatRelativeTime } from '../lib/fileUtils';
import type { DeviceSession, MountedFile, SharedFolder, Toast } from '../lib/types';

interface FileSystemDirHandle {
  name: string;
  values: () => AsyncIterableIterator<FileSystemHandle>;
}
interface FileSystemHandle {
  kind: 'file' | 'directory';
  name: string;
}

declare global {
  interface Window {
    showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirHandle>;
  }
}

export default function PcDashboard({
  mountedFolder,
  setMountedFolder,
  toasts,
  onToast,
}: {
  mountedFolder: { name: string; tree: MountedFile[] } | null;
  setMountedFolder: (v: { name: string; tree: MountedFile[] } | null) => void;
  toasts: Toast[];
  onToast: (t: Omit<Toast, 'id'>) => void;
}) {
  const [folders, setFolders] = useState<SharedFolder[]>(INITIAL_FOLDERS);
  const [devices, setDevices] = useState<DeviceSession[]>(INITIAL_DEVICES);
  const [pin, setPin] = useState('8492');
  const [newPath, setNewPath] = useState('');
  const [adding, setAdding] = useState(false);
  const [mounting, setMounting] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Simulated incoming device approval, once per dashboard visit after 12s.
  useEffect(() => {
    const t = setTimeout(() => {
      onToast({
        title: 'New Device Approval',
        body: 'Pixel 7 · Chrome Mobile requests access via PIN 8492',
        tone: 'info',
      });
    }, 12000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const regenerateToken = () => {
    setPin(String(Math.floor(1000 + Math.random() * 9000)));
    onToast({ title: 'Pairing token regenerated', body: `New PIN issued for ${HOST_NAME}`, tone: 'success' });
  };

  const toggleFolder = (id: string, enabled: boolean) => {
    setFolders((prev) => prev.map((f) => (f.id === id ? { ...f, enabled } : f)));
    const folder = folders.find((f) => f.id === id);
    if (folder) {
      onToast({
        title: enabled ? 'Folder shared' : 'Sharing disabled',
        body: folder.path,
        tone: enabled ? 'success' : 'warning',
      });
    }
  };

  const setPermission = (id: string, permission: SharedFolder['permission']) => {
    setFolders((prev) => prev.map((f) => (f.id === id ? { ...f, permission } : f)));
  };

  const addFolder = () => {
    const p = newPath.trim();
    if (!p || !/^[A-Za-z]:\\/.test(p)) return;
    setFolders((prev) => [
      ...prev,
      { id: `f${Date.now()}`, path: p, enabled: true, permission: 'read-only' },
    ]);
    setNewPath('');
    setAdding(false);
    onToast({ title: 'Folder added to whitelist', body: p, tone: 'success' });
  };

  const removeFolder = (id: string) => {
    const folder = folders.find((f) => f.id === id);
    setFolders((prev) => prev.filter((f) => f.id !== id));
    if (folder) onToast({ title: 'Folder removed', body: folder.path, tone: 'warning' });
  };

  const revoke = (id: string) => {
    const dev = devices.find((d) => d.id === id);
    setDevices((prev) => prev.filter((d) => d.id !== id));
    if (dev) onToast({ title: 'Access revoked', body: `${dev.name} · ${dev.browser} disconnected`, tone: 'warning' });
  };

  const mountRealFolder = async () => {
    if (!window.showDirectoryPicker) {
      onToast({
        title: 'Direct mount unavailable',
        body: 'Browser blocked folder access in this frame — using sample data instead',
        tone: 'warning',
      });
      return;
    }
    setMounting(true);
    try {
      const handle = await window.showDirectoryPicker({ mode: 'read' });
      const tree = await readDirectory(handle, 0);
      setMountedFolder({ name: handle.name, tree });
      onToast({
        title: 'Real folder mounted',
        body: `"${handle.name}" is now browsable from the Mobile Client`,
        tone: 'success',
      });
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === 'AbortError') return;
      onToast({
        title: 'Mount blocked',
        body: 'The File System Access API is unavailable here — showing sample data',
        tone: 'warning',
      });
    } finally {
      setMounting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Connection status / pairing */}
      <Card className="p-5">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <Badge tone="emerald">
                <Wifi size={11} /> Connected · LAN
              </Badge>
            </div>
            <div>
              <div className="flex items-center gap-2 text-lg font-semibold text-slate-100">
                <HardDrive size={18} className="text-indigo-400" />
                {HOST_NAME}
              </div>
              <p className="mt-0.5 text-sm text-slate-400">Windows 11 · LanVault Host v2.4.1</p>
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <dt className="text-[11px] uppercase tracking-wide text-slate-500">Local Wi-Fi IP</dt>
                <dd className="mt-1 font-mono text-sm text-emerald-400">{HOST_IP}</dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <dt className="text-[11px] uppercase tracking-wide text-slate-500">Pairing PIN</dt>
                <dd className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-xl font-semibold tracking-[0.3em] text-slate-100">{pin}</span>
                  <button
                    onClick={regenerateToken}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-indigo-500/50 hover:text-indigo-300"
                  >
                    <RefreshCw size={12} />
                    Regenerate Token
                  </button>
                </dd>
              </div>
            </dl>
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-400">
              <ShieldCheck size={14} className="shrink-0 text-emerald-500" />
              http://{HOST_IP} · token expires {new Date(now + 1000 * 60 * 55).toLocaleTimeString()}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 sm:w-48">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <QrCode value={`http://${HOST_IP}/pair?pin=${pin}`} />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <QrIcon size={12} />
              Scan to pair from phone browser
            </div>
          </div>
        </div>
      </Card>

      {/* Real folder mount */}
      <Card className="border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 via-slate-900 to-slate-900 p-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <FolderOpen size={16} className="text-indigo-400" />
              Real Local Folder Mount
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-400">
              Pick a folder straight from this PC's disk and browse its real contents from the Mobile
              Client view. Falls back to realistic sample data if the browser blocks it.
            </p>
            {mountedFolder && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-400">
                <Check />
                mounted: {mountedFolder.name}/ · {countFiles(mountedFolder.tree)} items indexed
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2">
            {mountedFolder && (
              <button
                onClick={() => {
                  setMountedFolder(null);
                  onToast({ title: 'Folder unmounted', body: 'Back to sample data', tone: 'warning' });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600"
              >
                <Trash2 size={14} />
                Unmount
              </button>
            )}
            <button
              onClick={mountRealFolder}
              disabled={mounting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:bg-indigo-400 disabled:opacity-50"
            >
              <FolderOpen size={15} />
              {mounting ? 'Reading folder…' : 'Mount Real Local Folder'}
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Whitelist */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Lock size={15} className="text-indigo-400" />
              Directory Whitelist &amp; Permissions
            </h3>
            <button
              onClick={() => setAdding((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-indigo-500/50 hover:text-indigo-300"
            >
              <Plus size={13} />
              Add
            </button>
          </div>

          {adding && (
            <div className="mb-3 flex gap-2">
              <input
                autoFocus
                value={newPath}
                onChange={(e) => setNewPath(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addFolder()}
                placeholder="E:\\NewFolder"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-500/50 focus:outline-none"
              />
              <button
                onClick={addFolder}
                className="inline-flex items-center rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
              >
                <Pencil size={12} className="mr-1" />
                Save
              </button>
            </div>
          )}

          <ul className="space-y-2.5">
            {folders.map((f) => (
              <li
                key={f.id}
                className={`rounded-lg border p-3 transition-colors ${
                  f.enabled ? 'border-slate-800 bg-slate-950' : 'border-slate-800/60 bg-slate-950/50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-sm text-slate-200">{f.path}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge tone={f.permission === 'read-write' ? 'indigo' : 'slate'}>
                        {f.permission === 'read-write' ? <Unlock size={10} /> : <Lock size={10} />}
                        {f.permission === 'read-write' ? 'Read/Write' : 'Read-Only'}
                      </Badge>
                      {f.enabled && (
                        <Badge tone="emerald">
                          <Wifi size={10} /> sharing
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <Toggle checked={f.enabled} onChange={(v) => toggleFolder(f.id, v)} label={`Share ${f.path}`} />
                    <div className="flex rounded-md border border-slate-700 text-[10px]">
                      {(['read-only', 'read-write'] as const).map((perm) => (
                        <button
                          key={perm}
                          onClick={() => setPermission(f.id, perm)}
                          className={`px-2 py-0.5 transition-colors ${
                            f.permission === perm
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {perm === 'read-only' ? 'RO' : 'RW'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => removeFolder(f.id)}
                    className="inline-flex items-center gap-1 text-[11px] text-slate-500 transition-colors hover:text-red-400"
                  >
                    <Trash2 size={11} />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Devices */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Smartphone size={15} className="text-indigo-400" />
              Connected Devices
            </h3>
            <Badge tone={devices.length ? 'emerald' : 'slate'}>{devices.length} active</Badge>
          </div>

          {devices.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-sm text-slate-500">
              No devices connected. Scan the QR code or enter the PIN from a phone browser.
            </p>
          )}

          <ul className="space-y-2.5">
            {devices.map((d) => (
              <li key={d.id} className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                      <Smartphone size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">
                        {d.name} <span className="text-slate-500">· {d.browser}</span>
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {d.ipAddress} · connected {formatRelativeTime(d.connectedAt)}
                        {now > 0 && ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => revoke(d.id)}
                    className="shrink-0 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-400 transition-colors hover:bg-red-500/20"
                  >
                    Revoke Access
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {toasts.length > 0 && (
            <div className="mt-4 border-t border-slate-800 pt-3">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Recent activity
              </p>
              <ul className="space-y-1.5">
                {toasts.slice(0, 3).map((t) => (
                  <li key={t.id} className="flex items-start gap-2 text-xs">
                    <ShieldCheck size={13} className="mt-0.5 shrink-0 text-indigo-400" />
                    <span className="text-slate-300">
                      <span className="font-medium text-slate-200">{t.title}</span> — {t.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

async function readDirectory(dir: FileSystemDirHandle, depth: number): Promise<MountedFile[]> {
  const out: MountedFile[] = [];
  const MAX = 200;
  let count = 0;
  for await (const entry of dir.values()) {
    if (count++ >= MAX) break;
    if (entry.kind === 'directory') {
      out.push({
        name: entry.name,
        kind: 'folder',
        modified: new Date().toISOString(),
        children: depth >= 2 ? [] : await readDirectory(entry as unknown as FileSystemDirHandle, depth + 1),
      });
    } else {
      out.push({ name: entry.name, kind: 'file', ext: entry.name.split('.').pop(), modified: new Date().toISOString() });
    }
  }
  out.sort((a, b) =>
    a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'folder' ? -1 : 1
  );
  return out;
}

function countFiles(tree: MountedFile[]): number {
  return tree.reduce((n, f) => n + (f.kind === 'folder' ? 1 + countFiles(f.children ?? []) : 1), 0);
}
