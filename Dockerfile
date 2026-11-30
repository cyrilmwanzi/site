# Multi-stage production Dockerfile for Scace (TanStack Start + Nitro + Sanity CMS)
FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* .npmrc* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG APP_URL=https://scace.co.ke
ARG VITE_SANITY_PROJECT_ID=""
ARG VITE_SANITY_DATASET=production
ARG VITE_SANITY_API_VERSION=2025-02-01
ENV APP_URL=${APP_URL}
ENV VITE_SANITY_PROJECT_ID=${VITE_SANITY_PROJECT_ID}
ENV VITE_SANITY_DATASET=${VITE_SANITY_DATASET}
ENV VITE_SANITY_API_VERSION=${VITE_SANITY_API_VERSION}
RUN npm run build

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

CMD ["node", ".output/server/index.mjs"]
