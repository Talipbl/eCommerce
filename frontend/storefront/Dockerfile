FROM node:22-bullseye-slim AS build
WORKDIR /storefront

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN mkdir -p public
ENV NEXT_TELEMETRY_DISABLED=1 \
    API_INTERNAL_URL=http://api:8080
RUN npm run build

FROM node:22-bullseye-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    NEXT_TELEMETRY_DISABLED=1 \
    API_INTERNAL_URL=http://api:8080

COPY --from=build --chown=node:node /storefront/.next/standalone ./
COPY --from=build --chown=node:node /storefront/.next/static ./.next/static
COPY --from=build --chown=node:node /storefront/public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
