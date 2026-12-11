import type { DeviceSession, MountedFile, SharedFolder } from './types';

export const HOST_NAME = 'DESKTOP-WIN11';
export const HOST_IP = '192.168.1.42:3000';

export const INITIAL_FOLDERS: SharedFolder[] = [
  { id: 'f1', path: 'D:\\Projects', enabled: true, permission: 'read-write' },
  { id: 'f2', path: 'C:\\Tools', enabled: true, permission: 'read-only' },
  { id: 'f3', path: 'C:\\Users\\Naveen\\Downloads', enabled: true, permission: 'read-write' },
  { id: 'f4', path: 'D:\\Media', enabled: false, permission: 'read-only' },
];

export const INITIAL_DEVICES: DeviceSession[] = [
  {
    id: 'd1',
    name: 'Redmi 9',
    browser: 'Chrome Mobile',
    ipAddress: '192.168.1.57',
    connectedAt: new Date(Date.now() - 1000 * 60 * 42),
    transferRate: '42.5 MB/s',
  },
];

const SAMPLE_PHOTO_URLS = [
  'https://images.pexels.com/photos/19248218/pexels-photo-19248218.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/1105374/pexels-photo-1105374.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/2792092/pexels-photo-2792092.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/6235476/pexels-photo-6235476.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

export const SAMPLE_TEXT = `LanVault sample document
========================

This is a simulated text preview for a sample file.
If you mount a real folder from the PC Host Dashboard,
text files picked from your disk render their true content here.

- Streamed over local Wi-Fi
- No cloud upload
- End-to-end on your LAN
`;

const day = 1000 * 60 * 60 * 24;
const iso = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * day).toISOString();

const file = (name: string, ext: string, size: number, daysAgo: number): MountedFile => ({
  name,
  kind: 'file',
  ext,
  size,
  modified: iso(daysAgo),
});

export const SAMPLE_FILE_TREE: MountedFile[] = [
  {
    name: 'Projects',
    kind: 'folder',
    modified: iso(1),
    children: [
      file('roadmap-2026.pdf', 'pdf', 2_450_112, 2),
      file('server-config.json', 'json', 18_432, 1),
      file('lan-transfer.ts', 'ts', 42_009, 0),
      file('notes.txt', 'txt', 4_096, 0),
      {
        name: 'assets',
        kind: 'folder',
        modified: iso(3),
        children: [
          { name: 'mountain-sunrise.jpg', kind: 'file', ext: 'jpg', size: 3_802_214, modified: iso(3), previewUrl: SAMPLE_PHOTO_URLS[0] },
          { name: 'misty-hills.jpg', kind: 'file', ext: 'jpg', size: 2_914_002, modified: iso(4), previewUrl: SAMPLE_PHOTO_URLS[1] },
        ],
      },
    ],
  },
  {
    name: 'Tools',
    kind: 'folder',
    modified: iso(9),
    children: [
      file('deploy.ps1', 'ps1', 12_880, 9),
      file('lanvault-setup.exe', 'exe', 88_412_160, 21),
      file('readme.md', 'md', 7_332, 10),
      file('checksums.zip', 'zip', 15_728_640, 8),
    ],
  },
  {
    name: 'Downloads',
    kind: 'folder',
    modified: iso(0),
    children: [
      file('quarterly-report.pdf', 'pdf', 5_550_830, 0),
      file('budget.xlsx', 'xlsx', 1_203_766, 2),
      file('holiday-photos.zip', 'zip', 142_606_336, 3),
      { name: 'sunset-ridge.jpg', kind: 'file', ext: 'jpg', size: 4_410_001, modified: iso(1), previewUrl: SAMPLE_PHOTO_URLS[2] },
      { name: 'golden-hour.jpg', kind: 'file', ext: 'jpg', size: 3_204_559, modified: iso(1), previewUrl: SAMPLE_PHOTO_URLS[3] },
    ],
  },
  {
    name: 'Media',
    kind: 'folder',
    modified: iso(30),
    children: [
      file('product-demo.mp4', 'mp4', 486_539_264, 30),
      file('podcast-ep12.mp3', 'mp3', 38_797_312, 12),
      file('album-artwork.png', 'png', 2_097_152, 30),
    ],
  },
  file('system-requirements.txt', 'txt', 2_048, 5),
  file('archive-2025.tar.gz', 'gz', 92_274_688, 45),
];
