# Derleme aşaması: SDK image'ında restore ve publish
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Önce sadece proje dosyaları kopyalanır; kod değişince restore katmanı cache'ten gelir
COPY Directory.Build.props .editorconfig ./
COPY src/ECommerce.API/ECommerce.API.csproj                     src/ECommerce.API/
COPY src/ECommerce.Application/ECommerce.Application.csproj     src/ECommerce.Application/
COPY src/ECommerce.Core/ECommerce.Core.csproj                   src/ECommerce.Core/
COPY src/ECommerce.Domain/ECommerce.Domain.csproj               src/ECommerce.Domain/
COPY src/ECommerce.Persistence/ECommerce.Persistence.csproj     src/ECommerce.Persistence/
COPY marketplaces/Trendyol.Client/Trendyol.Client.csproj        marketplaces/Trendyol.Client/
RUN dotnet restore src/ECommerce.API/ECommerce.API.csproj

COPY src/ src/
COPY marketplaces/Trendyol.Client/ marketplaces/Trendyol.Client/
RUN dotnet publish src/ECommerce.API/ECommerce.API.csproj -c Release -o /app/publish --no-restore /p:UseAppHost=false /p:OpenApiGenerateDocuments=false

# Migration bundle aşaması: tüm migration'lar tek bir çalıştırılabilir dosyada
FROM build AS migrations-build
COPY dotnet-tools.json ./
RUN dotnet tool restore
RUN dotnet ef migrations bundle \
      --project src/ECommerce.Persistence/ECommerce.Persistence.csproj \
      --startup-project src/ECommerce.Persistence/ECommerce.Persistence.csproj \
      --configuration Release \
      --output /app/efbundle

# Migrator image'ı: bundle'ı çalıştırıp kapanır
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS migrator
WORKDIR /app
COPY --from=migrations-build /app/efbundle .
USER $APP_UID
ENTRYPOINT ["./efbundle"]

# Vitrin derleme aşaması: Next.js standalone çıktısı (Debian 11 glibc 2.31 → Ubuntu 22.04/24.04 uyumlu)
FROM node:22-bullseye-slim AS storefront-build
WORKDIR /storefront

COPY frontend/storefront/package.json frontend/storefront/package-lock.json ./
RUN npm ci

COPY frontend/storefront/ ./
RUN mkdir -p public
ENV NEXT_TELEMETRY_DISABLED=1 \
    API_INTERNAL_URL=http://127.0.0.1:8080
RUN npm run build

# API + Vitrin çalışma aşaması (harici SQL Server ile)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*

COPY --from=storefront-build /usr/local/bin/node /usr/local/bin/node

WORKDIR /app
RUN mkdir -p /app/media /app/storefront/.next/cache \
 && chown -R "$APP_UID:$APP_UID" /app/media /app/storefront

COPY --from=build /app/publish .
COPY --from=storefront-build --chown=$APP_UID:$APP_UID /storefront/.next/standalone /app/storefront
COPY --from=storefront-build --chown=$APP_UID:$APP_UID /storefront/.next/static /app/storefront/.next/static
COPY --from=storefront-build --chown=$APP_UID:$APP_UID /storefront/public /app/storefront/public
COPY docker/entrypoint.sh /app/entrypoint.sh
RUN sed -i 's/\r$//' /app/entrypoint.sh && chmod 755 /app/entrypoint.sh

USER $APP_UID
ENV ASPNETCORE_HTTP_PORTS=8080 \
    NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    STOREFRONT_PORT=3000 \
    API_INTERNAL_URL=http://127.0.0.1:8080 \
    NEXT_TELEMETRY_DISABLED=1
EXPOSE 8080 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/health/live && curl -fsS http://127.0.0.1:3000/healthz || exit 1

ENTRYPOINT ["/app/entrypoint.sh"]

# Tek container (varsayılan): SQL Server + Migration + ASP.NET API + Next.js Vitrin
FROM mcr.microsoft.com/mssql/server:2022-latest AS allinone
USER root

RUN apt-get update \
 && apt-get install -y --no-install-recommends curl ca-certificates libicu70 \
 && curl -fsSL https://dot.net/v1/dotnet-install.sh | bash -s -- --channel 10.0 --runtime aspnetcore --install-dir /usr/share/dotnet \
 && ln -s /usr/share/dotnet/dotnet /usr/bin/dotnet \
 && rm -rf /var/lib/apt/lists/*

COPY --from=storefront-build /usr/local/bin/node /usr/local/bin/node

WORKDIR /app
RUN mkdir -p /app/media /app/storefront/.next/cache /home/mssql /tmp/dotnet-bundle \
 && chown -R 10001:10001 /app /home/mssql /tmp/dotnet-bundle

COPY --from=build --chown=10001:10001 /app/publish /app
COPY --from=migrations-build --chown=10001:10001 /app/efbundle /app/efbundle
COPY --from=storefront-build --chown=10001:10001 /storefront/.next/standalone /app/storefront
COPY --from=storefront-build --chown=10001:10001 /storefront/.next/static /app/storefront/.next/static
COPY --from=storefront-build --chown=10001:10001 /storefront/public /app/storefront/public
COPY docker/entrypoint-allinone.sh /app/entrypoint-allinone.sh
RUN sed -i 's/\r$//' /app/entrypoint-allinone.sh \
 && chmod 755 /app/entrypoint-allinone.sh /app/efbundle

USER 10001
ENV ACCEPT_EULA=Y \
    MSSQL_PID=Express \
    DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_BUNDLE_EXTRACT_BASE_DIR=/tmp/dotnet-bundle \
    ASPNETCORE_HTTP_PORTS=8080 \
    NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    STOREFRONT_PORT=3000 \
    API_INTERNAL_URL=http://127.0.0.1:8080 \
    NEXT_TELEMETRY_DISABLED=1
EXPOSE 3000 8080 1433

VOLUME ["/var/opt/mssql", "/app/media"]

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=5 \
  CMD curl -fsS http://127.0.0.1:8080/health/ready && curl -fsS http://127.0.0.1:3000/healthz || exit 1

ENTRYPOINT ["/app/entrypoint-allinone.sh"]
