export type Permission = 'read-only' | 'read-write';

export interface SharedFolder {
  id: string;
  path: string;
  enabled: boolean;
  permission: Permission;
}

export interface DeviceSession {
  id: string;
  name: string;
  browser: string;
  ipAddress: string;
  connectedAt: Date;
  transferRate: string;
}

export interface MountedFile {
  name: string;
  kind: 'folder' | 'file';
  ext?: string;
  size?: number;
  modified: string;
  children?: MountedFile[];
  previewUrl?: string;
  textContent?: string;
}

export type FileCategory = 'all' | 'documents' | 'media' | 'archives' | 'code';

export interface Toast {
  id: number;
  title: string;
  body: string;
  tone: 'info' | 'success' | 'warning';
}

export type Mode = 'pc' | 'mobile';
