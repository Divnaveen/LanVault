import { Badge } from './ui';
import { Smartphone, Wifi } from 'lucide-react';
import FileExplorer from './FileExplorer';
import { HOST_IP } from '../lib/sampleData';
import { formatBytes } from '../lib/fileUtils';
import type { MountedFile, Toast } from '../lib/types';

export default function MobileView({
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
  const total = countSize(tree);

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      {/* Phone status strip */}
      <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
            <Smartphone size={17} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Redmi 9 · Chrome Mobile</p>
            <p className="font-mono text-[11px] text-slate-500">connected to {HOST_IP} · LAN</p>
          </div>
        </div>
        <Badge tone="emerald">
          <Wifi size={11} /> 42.5 MB/s
        </Badge>
      </div>

      <FileExplorer tree={tree} rootLabel={rootLabel} readOnly={readOnly} onToast={onToast} />

      <p className="pb-2 text-center font-mono text-[11px] text-slate-600">
        {tree.length} roots · {formatBytes(total)} indexed · session secured by PIN
      </p>
    </div>
  );
}

function countSize(nodes: MountedFile[]): number {
  return nodes.reduce((n, f) => n + (f.kind === 'folder' ? countSize(f.children ?? []) : f.size ?? 0), 0);
}
