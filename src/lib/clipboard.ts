import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export interface ClipboardEntry {
  id: string;
  content: string;
  sender: string;
  created_at: string;
}

export function useSharedClipboard() {
  const [entries, setEntries] = useState<ClipboardEntry[]>([]);
  const [syncing, setSyncing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    supabase
      .from('lan_clipboard')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data, error: err }) => {
        if (err) {
          setError('Clipboard sync unavailable');
          setSyncing(false);
          return;
        }
        setEntries(data ?? []);
        setSyncing(false);
      });

    const channel = supabase
      .channel('lan-clipboard')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lan_clipboard' },
        (payload) => {
          const row = payload.new as ClipboardEntry;
          setEntries((prev) => [row, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const push = async (content: string, sender: string) => {
    setError(null);
    const { data, error: err } = await supabase
      .from('lan_clipboard')
      .insert({ content, sender })
      .select()
      .single();
    if (err || !data) {
      setError('Could not sync to clipboard');
      return false;
    }
    setEntries((prev) => [data as ClipboardEntry, ...prev].slice(0, 20));
    return true;
  };

  return { entries, push, syncing, error };
}

export { supabase };
