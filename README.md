## Getting Started

### Prerequisites

- Node.js 20+
- npm
- (Optional) Docker & Docker Compose

---

## Local Development

```bash
# 1. Install dependencies
npm ci

# 2. Initialize the database (creates beerpong.db + applies all migrations)
npx drizzle-kit migrate

# 3. Start the dev server
npm run dev
```

The app is now running at http://localhost:3000.

### Database

```bash
# Apply pending migrations
npx drizzle-kit migrate

# Generate a new migration after schema changes
npx drizzle-kit generate

# Inspect the database in a browser
npx drizzle-kit studio
```

---

## Docker

### Build & Run

```bash
# 1. Copy .env.example to .env and fill in your values
cp .env.example .env

# 2. Build and start
docker compose up --build

# 3. Stop
docker compose down
```

The SQLite database is persisted in `./data/` on the host — it won't be lost when the container stops.

### First Run

On the first start, `start.sh` detects that `data/beerpong.db` doesn't exist and runs all Drizzle migrations automatically. Subsequent starts skip migration.

To reinitialize the database, delete `data/beerpong.db*` and restart:

```bash
rm data/beerpong.db*
docker compose up
```

### .env Configuration

| Variable | Description |
|---|---|
| `NEXTAUTH_SECRET` | JWT signing secret (generate with `openssl rand -hex 32`) |
| `AUTH_KEYCLOAK_ID` | Keycloak client ID |
| `AUTH_KEYCLOAK_ISSUER` | Keycloak realm URL (e.g. `https://keycloak.example.com/realms/beerpong`) |

---

## Architecture

- **Framework**: Next.js 16 (App Router, React 19, SSR)
- **Database**: SQLite via `better-sqlite3` + Drizzle ORM
- **Styling**: Tailwind CSS v4 (dark theme)
- **Auth**: Keycloak OIDC via `next-auth`
- **Drag & Drop**: `@dnd-kit/core` (touch-enabled)
