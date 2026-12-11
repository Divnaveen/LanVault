# LanVault

**Zero-install, QR-paired wireless LAN file explorer and real-time clipboard bridge for Windows PCs and mobile browsers.**

LanVault lets you browse, preview, and transfer files stored on a Windows PC directly from a smartphone web browser over local Wi-Fi—eliminating the need for USB cables, Windows SMB configuration, or dedicated mobile client apps.

---

## Key Features

- **Dual-Mode Interface (`PC Host Dashboard` & `Mobile Client View`)**
  - Switch seamlessly between the desktop host control panel and the mobile-first file browser interface.
- **QR Code & Expiring PIN Pairing**
  - Displays local Wi-Fi host IP (`192.168.x.x:3000`), dynamic QR pairing code, and auto-expiring 4-digit session tokens with one-click token regeneration.
- **Granular Directory Whitelist & Access Control**
  - Toggle individual PC folders (`D:\Projects`, `C:\Tools`, `Downloads`, `D:\Media`) on or off and assign **Read-Only (`RO`)** or **Read/Write (`RW`)** permissions per directory.
- **Active Device Session Management**
  - Monitor connected mobile clients in real time, review incoming connection requests, and revoke device access immediately.
- **Real Local Folder Mounting (File System Access API)**
  - Mount an actual folder from your local machine via `window.showDirectoryPicker()` to inspect real files and directories in the browser, with automatic fallback sample data when sandboxed.
- **Mobile File Explorer & Previews**
  - Filter files by category (`All`, `Documents`, `Media`, `Archives`, `Code`), toggle between list and grid layouts, search across directories, preview files in-modal, and upload into `RW`-permitted folders.
- **Real-Time LAN Clipboard Sync**
  - Shared clipboard bar backed by Supabase real-time sync—paste text or links on either PC or mobile to mirror them across views with one-click copy and recent history.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide React
- **Backend / Realtime Sync:** Supabase (PostgreSQL + Realtime subscriptions for `lan_clipboard`)
- **Browser APIs:** File System Access API (`showDirectoryPicker`), Clipboard API

---

## Project Structure

```text
LanVault/
├── src/
│   ├── components/
│   │   ├── ClipboardBar.tsx     # Real-time PC ↔ Mobile shared clipboard UI
│   │   ├── CopyButton.tsx       # One-click copy helper component
│   │   ├── FileExplorer.tsx     # Mobile-first directory browser, filters & preview modal
│   │   ├── MobileView.tsx       # Mobile client wrapper view
│   │   ├── PcDashboard.tsx      # Host IP, QR pairing, folder permissions & device manager
│   │   ├── QrCode.tsx           # Dynamic SVG QR code generator
│   │   └── ui.tsx               # Reusable dark-mode UI primitives
│   ├── lib/
│   │   ├── clipboard.ts         # Supabase real-time clipboard service
│   │   ├── fileUtils.ts         # File size formatting, icons & File System Access helpers
│   │   ├── sampleData.ts        # Preloaded directory & device state
│   │   └── types.ts             # TypeScript interfaces
│   ├── App.tsx                  # Root layout & PC/Mobile mode switcher
│   └── main.tsx                 # Application entry point
├── supabase/
│   └── migrations/
│       └── 20261211020550_create_lan_clipboard.sql
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- A **Supabase** project (for real-time LAN clipboard persistence)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone [https://github.com/Divnaveen/LanVault.git](https://github.com/Divnaveen/LanVault.git)
   cd LanVault
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Apply the database migration**
   Run the SQL migration in `supabase/migrations/20261211020550_create_lan_clipboard.sql` inside your Supabase SQL Editor to create the `lan_clipboard` table and enable real-time updates.

5. **Start the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in your terminal (typically `http://localhost:5173`).

---

## Roadmap (Full-Stack LAN Host Upgrade)

- [ ] **Local Node.js + Express Host Agent:** Serve whitelisted Windows directories directly over `0.0.0.0:3000` on local Wi-Fi (`192.168.x.x`) without browser sandbox restrictions.
- [ ] **HTTP Byte-Range Media Streaming:** Stream large local videos and audio files smoothly to mobile browsers with seek support.
- [ ] **Cryptographic Session Enforcement:** Validate temporary QR pairing tokens and device approval states via backend middleware.
- [ ] **Natural-Language File Search:** Index local file metadata for fast keyword and semantic lookups from mobile.

---

## License

This project is open-source and available under the [MIT License](LICENSE).