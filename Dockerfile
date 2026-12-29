# Multi-stage production Dockerfile for Scace (TanStack Start + Nitro + Sanity CMS + Bun)
FROM oven/bun:1-alpine AS bun-bin

FROM node:22-alpine AS base
WORKDIR /app
COPY --from=bun-bin /usr/local/bin/bun /usr/local/bin/bun

FROM base AS deps
COPY package.json bun.lock* bun.lockb* .npmrc* ./
RUN if [ -f bun.lock ] || [ -f bun.lockb ]; then bun install --frozen-lockfile; else bun install; fi

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time args are optional; runtime env vars injected via Docker/Compose/.env override them on boot
ARG APP_URL=""
ARG VITE_SANITY_PROJECT_ID=""
ARG VITE_SANITY_DATASET=production
ARG VITE_SANITY_API_VERSION=2025-02-01
ARG VITE_SENTRY_DSN=""
ARG VITE_POSTHOG_KEY=""
ARG VITE_POSTHOG_HOST="https://us.i.posthog.com"
ENV APP_URL=${APP_URL}
ENV VITE_SANITY_PROJECT_ID=${VITE_SANITY_PROJECT_ID}
ENV VITE_SANITY_DATASET=${VITE_SANITY_DATASET}
ENV VITE_SANITY_API_VERSION=${VITE_SANITY_API_VERSION}
ENV VITE_SENTRY_DSN=${VITE_SENTRY_DSN}
ENV VITE_POSTHOG_KEY=${VITE_POSTHOG_KEY}
ENV VITE_POSTHOG_HOST=${VITE_POSTHOG_HOST}
RUN bun run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 scace

COPY --from=builder --chown=scace:nodejs /app/.output ./.output
COPY --from=builder --chown=scace:nodejs /app/package.json ./package.json

USER scace
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null || exit 1

# Supports runtime env injection via `docker run -e`, Compose `environment`/`env_file`, or a mounted `/app/.env`
CMD ["node", "--env-file-if-exists=.env", ".output/server/index.mjs"]
