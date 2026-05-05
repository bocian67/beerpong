# ---- build ----
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Initialize a temporary DB so Next.js build can collect page data for SSR pages
RUN mkdir -p data && npx drizzle-kit migrate
RUN npm run build

# ---- production ----
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production

# Copy node_modules from builder (includes drizzle-kit for runtime migrations)
COPY --from=builder /app/node_modules ./node_modules

# Copy built artifacts and runtime files
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY package.json ./
COPY next.config.ts ./
COPY drizzle ./drizzle
COPY src/db/schema.ts ./src/db/schema.ts
COPY drizzle.config.ts ./
COPY start.sh ./
RUN chmod +x start.sh

RUN mkdir -p data

EXPOSE 3000
CMD ["./start.sh"]
