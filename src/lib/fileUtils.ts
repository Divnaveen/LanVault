import type { MountedFile } from './types';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let val = bytes;
  let i = -1;
  do {
    val /= 1024;
    i++;
  } while (val >= 1024 && i < units.length - 1);
  return `${val.toFixed(val >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(date: Date): string {
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

export function extOf(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx === -1 ? '' : name.slice(idx + 1).toLowerCase();
}

const DOC_EXTS = ['pdf', 'doc', 'docx', 'txt', 'md', 'xlsx', 'xls', 'ppt', 'pptx', 'csv'];
const MEDIA_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'mp4', 'mkv', 'mov', 'mp3', 'wav', 'flac', 'avi'];
const ARCHIVE_EXTS = ['zip', 'rar', '7z', 'tar', 'gz', 'iso'];
const CODE_EXTS = ['ts', 'tsx', 'js', 'jsx', 'py', 'json', 'html', 'css', 'java', 'c', 'cpp', 'rs', 'go', 'sh', 'ps1', 'bat', 'sql', 'yml', 'yaml', 'xml'];

export type CategoryKey = 'documents' | 'media' | 'archives' | 'code';

export function categoryOf(name: string): CategoryKey | null {
  const ext = extOf(name);
  if (DOC_EXTS.includes(ext)) return 'documents';
  if (MEDIA_EXTS.includes(ext)) return 'media';
  if (ARCHIVE_EXTS.includes(ext)) return 'archives';
  if (CODE_EXTS.includes(ext)) return 'code';
  return null;
}

export function fileIconKind(f: MountedFile): 'folder' | CategoryKey | 'other' {
  if (f.kind === 'folder') return 'folder';
  return categoryOf(f.name) ?? 'other';
}

export function matchesCategory(name: string, category: string): boolean {
  if (category === 'all') return true;
  return categoryOf(name) === category;
}

export function randomSpeed(): string {
  return `${(28 + Math.random() * 30).toFixed(1)} MB/s`;
}
