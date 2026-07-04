# PulseLabs Member Portal

A React + Vite + TypeScript member portal for **PulseLabs** patients. Members can log in, view orders, manage refills, chat with providers, and update account settings.

## Features

- **Authentication** â€” Login, change password, update password (phone OTP support)
- **Dashboard** â€” Member overview and quick actions
- **Orders** â€” Order list and order detail views
- **Refills** â€” Prescription refill requests
- **Prescription** â€” Prescription management
- **Chat** â€” Doctor chat and per-order chat details
- **Account** â€” Account details and profile
- **Member Support** â€” Support resources
- **Instruction Videos** â€” Onboarding and care videos
- **Upload Image** â€” Order-related image uploads

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool and dev server |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling |
| React Router v6 | Client-side routing |
| React Hook Form + Zod | Form validation |
| Axios | HTTP client |
| Lucide React | Icons |
| Stripe | Payment elements |
| Supabase | Backend integration |
| Sentry | Error monitoring |

## Prerequisites

- **Node.js 18+**
- **npm** (or compatible package manager)

## Getting Started

### Clone

```bash
git clone https://github.com/shiv-dev-01/pulselabs_member.git
cd pulselabs_member
```

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and production build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run refill-log-server` | Run local refill log server |

## Project Structure

```
src/
  components/     # Shared UI and layout components
  constants/      # Site branding and API path config (site.ts)
  hooks/          # Custom React hooks
  pages/          # Route-level page components
  providers/      # Auth and branding context providers
  services/api/   # Axios clients and API configuration
  styles/         # Global CSS
  utils/          # Helpers and storage utilities
  App.tsx         # Root app with router and providers
  routes.tsx      # Application routes
server/           # Optional Node refill log server
```

## API Configuration

Configuration lives in `src/constants/site.ts` and `src/services/api/`.

| Setting | Value |
|---|---|
| Panel host | `https://panel.whitelabelmd.com` |
| Main API base | `https://panel.whitelabelmd.com/fit50md` |
| Login API base | `https://panel.whitelabelmd.com/fit50md_token/api` |
| API path | `fit50md` |
| Login token path | `fit50md_token` |
| Site ID | `359` |

Override at build time with Vite env vars such as `VITE_PANEL_BASE_URL`, `VITE_FIT50MD_API_BASE`, and `VITE_SITE_ID`.

## Production Build

```bash
npm run build
```

Output is written to `dist/`. Serve `dist/` with any static host (Nginx, S3, Netlify, etc.).

```bash
npm run preview
```

## License

Private â€” Binary Geckos / White Label MD.
