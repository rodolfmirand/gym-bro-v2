# Imagem única: API (Hono) servindo também o build do app web (ADR-0004).
# Build em duas etapas para a imagem final ter só dependências de produção.

FROM node:22-alpine AS base
RUN npm install -g pnpm@12.14.0
WORKDIR /app

# ---------- build ----------
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# ---------- produção ----------
FROM base AS producao
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
# --ignore-scripts: o "prepare" da raiz (husky) é só para desenvolvimento.
RUN pnpm install --frozen-lockfile --prod --filter @gymbro/api --ignore-scripts
COPY --from=build /app/apps/api/dist apps/api/dist
COPY --from=build /app/apps/api/drizzle apps/api/drizzle
COPY --from=build /app/apps/web/dist apps/web/dist
USER node
EXPOSE 3000
CMD ["node", "apps/api/dist/index.js"]
