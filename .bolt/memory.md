# Project memory

## Product intent & audience

- LanVault: web app letting a mobile browser access, stream, and manage files on a Windows PC over local Wi-Fi — no mobile app install.
- Dual-audience single app: "PC Host Dashboard" (runs on the laptop) and "Mobile Client View" (phone browser experience, phone-framed on desktop).
- Developer-utility positioning; user persona examples use names like "Naveen" and devices like "Redmi 9 - Chrome Mobile".
- Key demo feature: real local folder mounting via File System Access API (`showDirectoryPicker()`), with graceful fallback to rich sample data when blocked (e.g., iframes).

## Brand personality & voice

- Technical, confident, precise — utility-tool tone, not playful.
- Live-state feedback language: connection statuses, transfer speeds, sync confirmations ("synced just now").

## Visual design & UX direction

- Dark developer aesthetic: slate-950 background, slate-900 cards, subtle slate-800 borders, emerald-500 for active/connection badges, indigo-500 primary actions.
- Monospace font for IPs, file paths, sizes, PINs; crisp sans-serif elsewhere (fonts wired via HTML shell).
- Layout patterns: top mode switcher (PC ↔ Mobile), QR code visuals, 4-digit PIN display, phone frame on desktop for mobile view.
- Mobile-first explorer: storage usage bar, breadcrumbs, search, category filter pills (All, Documents, Media, Archives, Code), list/grid toggle.
- Interactions: toasts for device approvals, preview modals (real render for images/text, mock previews for PDFs/other), download progress with simulated LAN speed (e.g., "42.5 MB/s"), permission-aware uploads, per-folder sharing toggles and Read-Only/Read-Write switches.
- Live LAN Clipboard: shared bar in both views, one-click copy, history, green sync flash.

## Decisions, constraints & rationale

- Stack: React + TypeScript + Tailwind + lucide-react only (per `.bolt/prompt` global instructions); `@/` path alias used for module imports.
- Shared clipboard persisted in Supabase (table + realtime sync) so clipboard syncs across the two open views in real time — chosen over purely local state to make cross-view sync actually work.
- File System Access API used for real folder mount; intentional fallback to sample data (with real photo previews via stock images) when API is blocked.
- Clipboard history and recent items kept in the shared bar; build kept warning-free (static imports preferred over dynamic).
- App title/fonts set at HTML shell level.

## Open questions & assumptions

- Transfer speed, PINs, device sessions, and approvals are simulated — real networking/backend pairing is not implemented; assumption that demo-grade simulation is acceptable.
- Supabase realtime used for clipboard sync assumes both views share the same project/env; unclear if offline-only LAN scenario would need a different sync mechanism later.
- Upload target validation depends on whitelist permission state; behavior when API mount differs from whitelisted paths (e.g., mounting a folder outside the whitelist) is not yet specified.
- Whether QR code should encode a real reachable URL in production vs. being a visual placeholder.