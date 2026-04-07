FROM node:20-alpine AS base
WORKDIR /app

# ── Install frontend deps ─────────────────────────────────────────────────
FROM base AS frontend-deps
COPY package*.json ./
RUN npm ci

# ── Build frontend ────────────────────────────────────────────────────────
FROM frontend-deps AS frontend-build
COPY . .
RUN npm run build

# ── Install server deps ───────────────────────────────────────────────────
FROM base AS server-deps
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# ── Build server ──────────────────────────────────────────────────────────
FROM base AS server-build
COPY server/package*.json ./server/
RUN cd server && npm ci
COPY server/ ./server/
RUN cd server && npm run build

# ── Final image ───────────────────────────────────────────────────────────
FROM base AS final
ENV NODE_ENV=production

# Copy server compiled output + prod deps
COPY --from=server-build /app/server/dist ./server/dist
COPY --from=server-deps  /app/server/node_modules ./server/node_modules

# Copy React build (served as static files)
COPY --from=frontend-build /app/dist ./dist

EXPOSE 3000
CMD ["node", "server/dist/index.js"]
