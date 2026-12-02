# Stage 1: Build with Bun
FROM oven/bun:1 AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .

# VITE_ vars are baked into the client bundle at build time (public, non-secret).
# Server-only vars (SUPABASE_URL, AI_API_KEY) are injected at runtime as Fly secrets.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_SITE_URL
ARG VITE_PORTFOLIO_BASE_URL

ENV VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
ENV VITE_SUPABASE_PUBLISHABLE_KEY=${VITE_SUPABASE_PUBLISHABLE_KEY}
ENV VITE_SITE_URL=${VITE_SITE_URL}
ENV VITE_PORTFOLIO_BASE_URL=${VITE_PORTFOLIO_BASE_URL}
ENV NITRO_PRESET=node-server

RUN bun run build

# Stage 2: Minimal Node.js runtime
FROM node:22-alpine AS runner
WORKDIR /app

COPY --from=builder /app/.output ./.output

ENV PORT=3000
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
