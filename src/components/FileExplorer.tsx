import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Download,
  FileArchive,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  FileAudio,
  File as FileIcon,
  FolderClosed,
  FolderOpen,
  Grid3X3,
  HardDrive,
  List,
  Pencil,
  Search,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { Badge, Modal } from './ui';
import { SAMPLE_TEXT } from '../lib/sampleData';
import { formatBytes, formatDate, matchesCategory, randomSpeed } from '../lib/fileUtils';
import type { FileCategory, MountedFile, Toast } from '../lib/types';

const CATEGORIES: { key: FileCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'documents', label: 'Documents' },
  { key: 'media', label: 'Media' },
  { key: 'archives', label: 'Archives' },
  { key: 'code', label: 'Code' },
];

export default function FileExplorer({
  tree,
  rootLabel,
  readOnly,
  onToast,
}: {
  tree: MountedFile[];
  rootLabel: string;
  readOnly: boolean;
  onToast: (t: Omit<Toast, 'id'>) => void;
}) {
  const [path, setPath] = useState<number[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FileCategory>('all');
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [preview, setPreview] = useState<MountedFile | null>(null);
  const [download, setDownload] = useState<{ file: MountedFile; progress: number } | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploads, setUploads] = useState<{ name: string; progress: number }[]>([]);

  const current = path.reduce<MountedFile[]>((acc, i) => acc[i]?.children ?? acc, tree);

  const visible = current
    .filter((f) => f.name.toLowerCase().includes(query.toLowerCase()))
    .filter((f) => matchesCategory(f.name, category));

  const root = path.length === 0;

  useEffect(() => {
    if (!download) return;
    if (download.progress >= 100) {
      const t = setTimeout(() => setDownload(null), 1200);
      return () => clearTimeout(t);
    }
    const t = setTimeout(
      () => setDownload((d) => (d ? { ...d, progress: Math.min(100, d.progress + 8 + Math.random() * 14) } : d)),
      180
    );
    return () => clearTimeout(t);
  }, [download]);

  const startDownload = (file: MountedFile) => {
    if (file.kind === 'folder') return;
    setDownload({ file, progress: 0 });
  };

  const startUpload = (files: FileList | null) => {
    if (!files?.length) return;
    if (readOnly) {
      onToast({ title: 'Folder is Read-Only', body: `Upload blocked in ${rootLabel}`, tone: 'warning' });
      return;
    }
    setUploadOpen(true);
    for (const f of Array.from(files)) {
      setUploads((prev) => [...prev, { name: f.name, progress: 0 }]);
    }
  };

  useEffect(() => {
    if (uploads.length === 0) return;
    const done = uploads.every((u) => u.progress >= 100);
    if (done) {
      const t = setTimeout(() => {
        setUploads([]);
        setUploadOpen(false);
        onToast({
          title: 'Upload complete',
          body: `${uploads.length} file(s) added to ${rootLabel}`,
          tone: 'success',
        });
      }, 900);
      return () => clearTimeout(t);
    }
    const t = setTimeout(
      () => setUploads((prev) => prev.map((u) => (u.progress >= 100 ? u : { ...u, progress: Math.min(100, u.progress + 10 + Math.random() * 12) }))),
      200
    );
    return () => clearTimeout(t);
  }, [uploads, readOnly, rootLabel, onToast]);

  const breadcrumb = [rootLabel, ...path.map((i) => currentName(tree, path, i))];

  return (
    <div className="space-y-4">
      {/* Drives / storage */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
          <HardDrive size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-sm">
            <span className="truncate font-medium text-slate-200">{rootLabel}</span>
            <span className="ml-2 shrink-0 font-mono text-[11px] text-slate-500">184 GB / 512 GB</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-[36%] rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" />
          </div>
        </div>
      </div>

      {/* Search + view toggle */}
      <div className="flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5">
          <Search size={15} className="shrink-0 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files…"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setView(view === 'list' ? 'grid' : 'list')}
          aria-label="Toggle list/grid view"
          className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 px-3 text-slate-400 transition-colors hover:text-slate-100"
        >
          {view === 'list' ? <Grid3X3 size={17} /> : <List size={17} />}
        </button>
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === c.key
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap font-mono text-xs">
        {path.length > 0 && (
          <button
            onClick={() => setPath(path.slice(0, -1))}
            className="mr-1 rounded-md bg-slate-800 p-1 text-slate-300 transition-colors hover:bg-slate-700"
            aria-label="Go up one level"
          >
            <ArrowLeft size={14} />
          </button>
        )}
        {breadcrumb.map((seg, i) => (
          <span key={i} className="flex items-center">
            {i > 0 && <ChevronRight size={12} className="mx-0.5 text-slate-600" />}
            <button
              onClick={() => i > 0 && setPath(path.slice(0, i))}
              className={`rounded px-1 transition-colors ${
                i === breadcrumb.length - 1 ? 'text-slate-100' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {seg}
            </button>
          </span>
        ))}
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          {root && <Badge tone={readOnly ? 'slate' : 'emerald'}>{readOnly ? 'read-only' : 'read/write'}</Badge>}
          {!readOnly && (
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300 transition-colors hover:bg-indigo-500/20">
              <Upload size={11} />
              Upload
              <input type="file" multiple className="hidden" onChange={(e) => startUpload(e.target.files)} />
            </label>
          )}
        </span>
      </div>

      {/* File listing */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
          No files match your search or filter.
        </div>
      ) : view === 'list' ? (
        <ul className="divide-y divide-slate-800/70 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          {visible.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              {f.kind === 'folder' ? (
                <button
                  onClick={() => setPath([...path, (treePathIndex(current, f.name))])}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-800/50"
                >
                  <FolderClosed size={19} className="shrink-0 text-indigo-400" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-200">{f.name}</span>
                    <span className="block font-mono text-[11px] text-slate-500">{formatDate(f.modified)}</span>
                  </span>
                  <ChevronRight size={15} className="shrink-0 text-slate-600" />
                </button>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-800/50">
                  <button onClick={() => setPreview(f)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <FileGlyph name={f.name} size={19} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-200">{f.name}</span>
                      <span className="block font-mono text-[11px] text-slate-500">
                        {formatBytes(f.size ?? 0)} · {formatDate(f.modified)}
                      </span>
                    </span>
                  </button>
                  <button
                    onClick={() => startDownload(f)}
                    title="Download over LAN"
                    aria-label={`Download ${f.name}`}
                    className="shrink-0 rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-emerald-400"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {visible.map((f, i) =>
            f.kind === 'folder' ? (
              <button
                key={`${f.name}-${i}`}
                onClick={() => setPath([...path, treePathIndex(current, f.name)])}
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-indigo-500/40"
              >
                <FolderOpen size={30} className="text-indigo-400" />
                <span className="w-full truncate text-center text-xs font-medium text-slate-200">{f.name}</span>
                <span className="font-mono text-[10px] text-slate-500">{f.children?.length ?? 0} items</span>
              </button>
            ) : (
              <button
                key={`${f.name}-${i}`}
                onClick={() => setPreview(f)}
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-4 transition-colors hover:border-indigo-500/40"
              >
                <FileGlyph name={f.name} size={30} />
                <span className="w-full truncate text-center text-xs font-medium text-slate-200">{f.name}</span>
                <span className="font-mono text-[10px] text-slate-500">{formatBytes(f.size ?? 0)}</span>
              </button>
            )
          )}
        </div>
      )}

      {/* Preview modal */}
      <PreviewModal file={preview} onClose={() => setPreview(null)} onDownload={startDownload} />

      {/* Download progress modal */}
      <Modal open={!!download} onClose={() => setDownload(null)} title="LAN Transfer">
        {download && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <FileGlyph name={download.file.name} size={28} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-200">{download.file.name}</p>
                <p className="font-mono text-[11px] text-slate-500">
                  {formatBytes(download.file.size ?? 0)} · {randomSpeed()} · 192.168.1.42 → this device
                </p>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-150"
                style={{ width: `${download.progress}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-xs text-slate-400">
              <span>{download.progress >= 100 ? 'Complete' : 'Transferring…'}</span>
              <span>{Math.round(download.progress)}%</span>
            </div>
            {download.progress >= 100 && (
              <p className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
                <Check /> Saved to Downloads
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Upload progress modal */}
      <Modal open={uploadOpen} onClose={() => setUploads([])} title="Uploading to PC">
        <ul className="space-y-3">
          {uploads.map((u) => (
            <li key={u.name} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="truncate font-medium text-slate-200">{u.name}</span>
                <span className="font-mono text-slate-500">{Math.round(u.progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all duration-150"
                  style={{ width: `${u.progress}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}

function currentName(tree: MountedFile[], path: number[], lastIndex: number): string {
  let nodes = tree;
  for (const i of path) nodes = nodes[i]?.children ?? nodes;
  return nodes[lastIndex]?.name ?? '';
}

function treePathIndex(nodes: MountedFile[], name: string): number {
  return nodes.findIndex((n) => n.name === name);
}

export function FileGlyph({ name, size = 18 }: { name: string; size?: number }) {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext))
    return <FileImage size={size} className="shrink-0 text-emerald-400" />;
  if (['mp4', 'mkv', 'mov', 'avi'].includes(ext))
    return <FileVideo size={size} className="shrink-0 text-rose-400" />;
  if (['mp3', 'wav', 'flac'].includes(ext))
    return <FileAudio size={size} className="shrink-0 text-sky-400" />;
  if (['zip', 'rar', '7z', 'tar', 'gz', 'iso'].includes(ext))
    return <FileArchive size={size} className="shrink-0 text-amber-400" />;
  if (['ts', 'tsx', 'js', 'json', 'py', 'html', 'css', 'ps1', 'md'].includes(ext))
    return <FileCode size={size} className="shrink-0 text-indigo-400" />;
  if (['xlsx', 'xls', 'csv'].includes(ext))
    return <FileSpreadsheet size={size} className="shrink-0 text-emerald-400" />;
  return <FileText size={size} className="shrink-0 text-slate-400" />;
}

function PreviewModal({
  file,
  onClose,
  onDownload,
}: {
  file: MountedFile | null;
  onClose: () => void;
  onDownload: (f: MountedFile) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setText(null);
    if (!file || file.kind !== 'file') return;
    const ext = file.ext ?? file.name.split('.').pop()?.toLowerCase();
    if (file.textContent) {
      setText(file.textContent);
      return;
    }
    if (['txt', 'md', 'json', 'ts', 'js', 'py', 'ps1'].includes(ext ?? '')) {
      setText(`# ${file.name}\n\n${SAMPLE_TEXT}`);
    }
  }, [file]);

  if (!file || file.kind !== 'file') return null;
  const ext = file.ext ?? file.name.split('.').pop()?.toLowerCase() ?? '';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
  const isPdf = ext === 'pdf';

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={
        <span className="flex items-center gap-2">
          <FileGlyph name={file.name} size={16} />
          <span className="truncate">{file.name}</span>
        </span>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2 font-mono text-[11px] text-slate-500">
          <span className="rounded border border-slate-800 bg-slate-950 px-2 py-1">{formatBytes(file.size ?? 0)}</span>
          <span className="rounded border border-slate-800 bg-slate-950 px-2 py-1">{formatDate(file.modified)}</span>
          <span className="rounded border border-slate-800 bg-slate-950 px-2 py-1">.{ext || 'dat'}</span>
          <span className="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-emerald-400">
            LAN · 192.168.1.42
          </span>
        </div>

        {file.previewUrl ? (
          <img
            src={file.previewUrl}
            alt={file.name}
            className="max-h-[50vh] w-full rounded-lg border border-slate-800 object-contain"
          />
        ) : text !== null ? (
          <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-300">
            {text}
          </pre>
        ) : isPdf ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-lg border border-slate-800 bg-slate-950 text-center">
            <FileText size={40} className="text-rose-400" />
            <div>
              <p className="text-sm font-medium text-slate-200">PDF preview</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                {loading ? 'Rendering document…' : `Page 1 of 8 · ${file.name}`}
              </p>
            </div>
          </div>
        ) : isImage ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-lg border border-slate-800 bg-slate-950 text-center">
            <FileIcon size={40} className="text-slate-600" />
            <p className="text-xs text-slate-500">Preview unavailable for this format</p>
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center gap-3 rounded-lg border border-slate-800 bg-slate-950 text-center">
            <SlidersHorizontal size={32} className="text-slate-600" />
            <p className="text-xs text-slate-500">No inline preview for .{ext} files — download to open</p>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={() => onDownload(file)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400"
          >
            <Download size={13} />
            Download
          </button>
        </div>
      </div>
    </Modal>
  );
}
