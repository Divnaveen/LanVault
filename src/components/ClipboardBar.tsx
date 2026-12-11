import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, Check, ClipboardPaste, Radio, Send } from 'lucide-react';
import CopyButton from './CopyButton';
import type { ClipboardEntry } from '../lib/clipboard';

export default function ClipboardBar({
  entries,
  onPush,
  sender,
  syncing,
  error,
}: {
  entries: ClipboardEntry[];
  onPush: (content: string, sender: string) => Promise<boolean>;
  sender: string;
  syncing: boolean;
  error: string | null;
}) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [flashId, setFlashId] = useState<string | null>(null);
  const seenFirst = useRef<string | null>(null);

  const latest = entries[0];

  useEffect(() => {
    if (!latest) return;
    if (seenFirst.current === null) {
      seenFirst.current = latest.id;
      return;
    }
    if (latest.id !== seenFirst.current && latest.sender !== sender) {
      seenFirst.current = latest.id;
      setFlashId(latest.id);
      const t = setTimeout(() => setFlashId(null), 1200);
      return () => clearTimeout(t);
    }
    seenFirst.current = latest.id;
  }, [latest, sender]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await onPush(text, sender);
    if (ok) setDraft('');
    setSending(false);
  };

  const pasteFromSystem = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setDraft(text);
    } catch {
      // clipboard read blocked; user can type manually
    }
  };

  return (
    <div
      className={`rounded-xl border bg-slate-900 transition-colors duration-500 ${
        flashId ? 'border-emerald-500/60' : 'border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Radio size={15} className={flashId ? 'animate-pulse text-emerald-400' : 'text-indigo-400'} />
          Live LAN Clipboard
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {syncing ? 'syncing…' : error ? error : `${entries.length} entries · synced`}
        </span>
      </div>

      <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2">
          <ClipboardPaste size={14} className="shrink-0 text-slate-500" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Type or paste text / a link to share across views…"
            className="w-full bg-transparent font-mono text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={pasteFromSystem}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
          >
            Paste
          </button>
          <button
            onClick={send}
            disabled={!draft.trim() || sending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={13} />
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>

      {latest && (
        <div className="border-t border-slate-800 px-4 py-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-mono text-slate-500">
              latest · {latest.sender} ·{' '}
              {new Date(latest.created_at).toLocaleTimeString()}
              {flashId && <span className="ml-2 font-semibold text-emerald-400">synced just now</span>}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 break-all rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-200">
              {latest.content}
            </p>
            <div className="flex flex-col gap-1.5">
              <CopyButton text={latest.content} />
              <button
                onClick={() => setDraft(latest.content)}
                title="Load into input"
                aria-label="Load into input"
                className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
              >
                <ArrowDownToLine size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {entries.length > 1 && (
        <div className="border-t border-slate-800 px-4 py-2.5">
          <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            History
          </div>
          <ul className="space-y-1">
            {entries.slice(1, 5).map((e) => (
              <li key={e.id} className="flex items-center gap-2 text-xs">
                <span className="font-mono text-slate-600">
                  {new Date(e.created_at).toLocaleTimeString()}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-slate-400">{e.content}</span>
                <span className="hidden shrink-0 text-slate-600 sm:inline">{e.sender}</span>
                <Check size={12} className="shrink-0 text-slate-700" />
                <CopyButton text={e.content} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
