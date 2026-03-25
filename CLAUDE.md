# 360 Monorepo

## Projektstruktur
```
apps/
├── customer/    # Next.js - Kunden-Frontend (app.domain.com) - Port 3000
├── partner/     # Next.js - Partner-Dashboard (crm.domain.com) - Port 3001
├── admin/       # Next.js - Admin-Dashboard (admin.domain.com) - Port 3002
└── chatbot/     # Mastra - Chatbot-Service - Port 4111

packages/
├── ui/                  # Shared UI Components (Shadcn/ui)
├── database/            # Prisma + SQLite (DEV) / PostgreSQL (PROD)
├── auth/                # Shared Auth-Logik (NextAuth v5)
├── eslint-config/       # Shared ESLint Config
└── typescript-config/   # Shared TypeScript Config

todo/                    # Markdown-Dateien mit nächsten Schritten
```

## Befehle
```bash
# Alle Apps starten
pnpm dev

# Einzelne App starten
pnpm dev --filter @repo/customer
pnpm dev --filter @repo/chatbot

# Dependencies installieren
pnpm install

# Build
pnpm build

# Database
pnpm --filter @repo/database db:generate  # Prisma Client generieren
pnpm --filter @repo/database db:push      # Schema zur DB pushen
pnpm --filter @repo/database db:studio    # Prisma Studio öffnen
pnpm --filter @repo/database db:migrate   # Migration erstellen
```

## Tech Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **Chatbot**: Mastra
- **Database**: Prisma + SQLite (DEV) → PostgreSQL (PROD)
- **UI**: Shadcn/ui in packages/ui

## Entwicklung

### Package zu einer App hinzufügen
```json
// In apps/[app]/package.json
"dependencies": {
  "@repo/ui": "workspace:*"
}
```
Dann `pnpm install` im Root.

### Neue Komponente in packages/ui
1. Datei in `packages/ui/src/` erstellen
2. Export in `packages/ui/package.json` unter "exports" hinzufügen

### Tailwind 4 + Monorepo
In jeder App muss die `globals.css` die `@source` Direktive enthalten, um das UI-Package zu scannen:
```css
@import "tailwindcss";
@source "../../../../packages/ui/src/**/*.tsx";
```

### Database in einer App nutzen
```typescript
import { db } from "@repo/database"

const users = await db.user.findMany()
```

### Auth in einer App nutzen
```typescript
// app/api/auth/[...nextauth]/route.ts
export { handlers as GET, handlers as POST } from "@repo/auth"

// Server Component
import { auth } from "@repo/auth"
const session = await auth()

// Client Component
import { signIn, signOut } from "@repo/auth"
```