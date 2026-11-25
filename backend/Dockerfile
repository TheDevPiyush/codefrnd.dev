# The API. Build context is the repo root (the server bundles shared/ in).
FROM oven/bun:1.4.3-debian AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
COPY shared/package.json shared/
COPY lab/package.json lab/
RUN --mount=type=cache,target=/root/.bun/install/cache \
  bun install --frozen-lockfile --ignore-scripts --filter @codefrnd/backend
COPY tsconfig.base.json ./
COPY shared shared
COPY backend backend
RUN cd backend && bunx --bun prisma generate && bun run build
# Swap in production-only packages, from the cache the install above filled.
RUN --mount=type=cache,target=/root/.bun/install/cache \
  rm -rf node_modules */node_modules \
  && bun install --frozen-lockfile --production --ignore-scripts --filter @codefrnd/backend

FROM oven/bun:1.4.3-debian
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/backend/node_modules backend/node_modules
COPY --from=build /app/backend/package.json backend/
COPY --from=build /app/backend/dist backend/dist
WORKDIR /app/backend
USER bun
EXPOSE 4000
CMD ["bun", "dist/index.js"]
