# ECommerce

Tek satıcılı e-ticaret sistemi. Yerel vitrin, yönetim paneli ve Trendyol aynı katalog, stok ve sipariş kaydını kullanır.

Müşteri Next.js vitrinden ürün inceler, sepete ekler ve havale/EFT veya kapıda ödeme ile sipariş verir. Yönetici ASP.NET Core MVC panelinden katalog, stok, sipariş ve Trendyol senkronunu yönetir. Her iki arayüz de ASP.NET Core Web API üzerinden çalışır.

## Özellikler

- Katalog: kategori, marka, ürün, varyant, görsel, yayınlama
- Müşteri hesabı: kayıt, giriş, profil, adres, şifre sıfırlama
- Sepet ve sipariş: havale/EFT, kapıda ödeme, müşteri iptali, yönetici kargo akışı
- Trendyol: ürün yayınlama, fiyat/stok senkronu, sipariş içe alma ve durum bildirimi
- Güvenlik: JWT + dönen refresh token, rate limit, hesap kilitleme
- Yayın: Docker Compose, Caddy, SQL Server, migration bundle

## Mimari

```
İnternet ──▶ Caddy ──▶ storefront (Next.js)
                 ├──▶ api (ASP.NET Core)
                 └──▶ admin (MVC)
api ──▶ SQL Server
api ──▶ Trendyol API
```

| Yol | Görev |
|---|---|
| `src/ECommerce.API` | Web API, OpenAPI, kimlik doğrulama |
| `src/ECommerce.Application` | İş kuralları ve servisler |
| `src/ECommerce.Domain` | Varlıklar ve domain kuralları |
| `src/ECommerce.Persistence` | EF Core, SQL Server |
| `src/ECommerce.AdminPanel` | Yönetim paneli |
| `frontend/storefront` | Müşteri vitrini |
| `marketplaces/Trendyol.Client` | Trendyol HTTP istemcisi |
| `tests/` | Birim, entegrasyon, panel ve sözleşme testleri |

Yerel adresler:

| Uygulama | Adres |
|---|---|
| API | http://localhost:5180 · Scalar: http://localhost:5180/scalar |
| Vitrin | http://localhost:3000 |
| Yönetim paneli | https://localhost:7190 |

## Gereksinimler

- .NET SDK 10 (`global.json`)
- Node.js 22
- Docker (SQL Server ve yayın)

## Yerel kurulum

SQL Server:

```bash
cp .env.example .env   # MSSQL_SA_PASSWORD doldurun
docker compose -f docker-compose.dev.yml up -d
```

API gizli ayarları (`src/ECommerce.API`):

```bash
dotnet user-secrets set "ConnectionStrings:ECommerce" "Server=localhost,1433;Database=ECommerce;User Id=sa;Password=<şifre>;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:SigningKey" "<en az 32 karakter>"
dotnet user-secrets set "Seed:Admin:UserName" "admin"
dotnet user-secrets set "Seed:Admin:Password" "<güçlü parola>"
dotnet user-secrets set "Seed:Admin:Email" "<e-posta>"
dotnet user-secrets set "Trendyol:SellerId" "<seller-id>"
dotnet user-secrets set "Trendyol:ApiKey" "<api-key>"
dotnet user-secrets set "Trendyol:ApiSecret" "<api-secret>"
```

Veritabanı, API, panel ve vitrin:

```bash
dotnet tool restore
dotnet ef database update --project src/ECommerce.Persistence --startup-project src/ECommerce.API
dotnet run --project src/ECommerce.API
dotnet run --project src/ECommerce.AdminPanel
```

```bash
cd frontend/storefront
cp .env.example .env.local
npm ci
npm run dev
```

## Testler

```bash
dotnet test ECommerce.sln
```

Vitrin tarayıcı testleri için SQL, API ve vitrin ayakta olmalı; katalog seed için `E2E_ADMIN_USERNAME` ve `E2E_ADMIN_PASSWORD` gerekir.

```bash
cd frontend/storefront
npx playwright install chromium
npm run test:e2e
```

GitHub Actions `dotnet`, `frontend` ve `e2e` job'larını çalıştırır. E2E yığını `docker-compose.ci.yml` ile ayağa kalkar.

## Yayın

Sunucu kurulumu [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) içindedir. Özet:

```bash
cp .env.example .env   # değerleri doldurun
docker compose up -d --build
```

## Dokümanlar

- [docs/CONVENTIONS.md](docs/CONVENTIONS.md) — kod düzeni
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Docker yayın, yedekleme
- [docs/MVP-PLAN.md](docs/MVP-PLAN.md) — kapsam ve fazlar
