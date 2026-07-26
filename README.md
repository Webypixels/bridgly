# Webypixels

Local service **bridge** marketplace: customers browse services and prices, then choose:

- **Bridge** — Webypixels assigns a provider, charges a platform fee, and stands behind the job within stated terms
- **Direct** — customer contacts the provider themselves; Webypixels is **not** liable for damage, quality, or payment disputes

## Monorepo

| Path | App |
|------|-----|
| `apps/web` | Next.js web app (customer, provider, admin) + REST API |
| `apps/mobile` | Expo React Native app |
| `packages/shared` | Shared constants (categories, liability copy, fees) |

## Quick start — Web

```bash
npm install
npm run db:push
npm run db:seed
npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000)

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Customer | `customer@webypixels.app` | `demo1234` |
| Provider | `provider@webypixels.app` | `demo1234` |
| Admin | `admin@webypixels.app` | `demo1234` |

## Quick start — Mobile

1. Start the web API (`npm run dev:web`)
2. In another terminal:

```bash
npm run dev:mobile
```

3. Optional: set API URL for a physical device:

```bash
# apps/mobile/.env
EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3000
```

Android emulator uses `10.0.2.2:3000` by default. iOS simulator uses `localhost:3000`.

## Product rules baked into the MVP

1. Every hire requires an explicit liability acknowledgment for the chosen path
2. Direct contact details are revealed only after Direct acknowledgment
3. Bridge jobs are assignable/trackable by admin + provider
4. Disputes are only available on completed Bridge jobs
5. Bridge fee defaults to **12%** (`BRIDGE_FEE_PERCENT` in `@webypixels/shared`)

## Scripts

```bash
npm run dev:web      # Next.js dev server
npm run build:web    # Production build
npm run db:push      # Sync Prisma schema (SQLite)
npm run db:seed      # Reset + seed demo data
npm run dev:mobile   # Expo
```
