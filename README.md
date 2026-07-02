# Tak Tersampaikan

Platform surat publik dan anonim — Nuxt 3 + TypeScript + PostgreSQL.

## Stack

- **Framework:** Nuxt 3 (SPA mode)
- **Bahasa:** TypeScript (strict)
- **ORM:** Prisma + PostgreSQL
- **Font:** Special Elite, Lora, Inter (via `@nuxtjs/google-fonts`)

## Setup aplikasi

**Node.js:** gunakan versi di `.nvmrc` (`nvm use`) — Nuxt 3.21 membutuhkan Node `>=20.19` atau `>=22.12`.

```bash
nvm use
npm install
cp .env.example .env
npm run dev
```

## Setup database lokal

Aplikasi membutuhkan PostgreSQL dengan tabel `letters`. Skema dan migrasi ada di `prisma/`.

### Opsi A — Docker Compose (disarankan)

Pastikan [Docker Desktop](https://www.docker.com/products/docker-desktop/) sudah terpasang.

```bash
# 1. Salin variabel lingkungan
cp .env.example .env

# 2. Jalankan PostgreSQL
npm run db:up
# atau: docker compose up -d postgres

# 3. Tunggu container sehat, lalu terapkan migrasi
npm run db:migrate:deploy

# 4. (Opsional) buka Prisma Studio untuk melihat data
npm run db:studio
```

Hentikan database:

```bash
npm run db:down
```

### Opsi B — PostgreSQL Homebrew (macOS)

```bash
brew install postgresql@16
brew services start postgresql@16

# Buat user & database
createuser -s taktersampaikan 2>/dev/null || true
createdb -O taktersampaikan taktersampaikan 2>/dev/null || true
psql -d postgres -c "ALTER USER taktersampaikan WITH PASSWORD 'taktersampaikan';"

cp .env.example .env
npm run db:migrate:deploy
```

Sesuaikan `DATABASE_URL` di `.env` jika kredensial berbeda.

### Opsi C — PostgreSQL sudah ada

Set `DATABASE_URL` di `.env`, lalu:

```bash
npm run db:migrate:deploy   # production / CI
# atau
npm run db:migrate          # development — interaktif, buat migrasi baru
```

### Skema tabel `letters`

| Kolom DB | Tipe | Keterangan |
|---|---|---|
| `id` | UUID | primary key |
| `to_name` | varchar(150) | wajib — field "kepada" |
| `body` | varchar(5000) | wajib — isi surat |
| `from_name` | varchar(150), nullable | opsional — field "dari" |
| `visibility` | enum (`public` / `private`) | default `public` |
| `created_at` | timestamp | default waktu server |

Batas karakter (validasi frontend/backend): `to_name` 150, `body` 5000, `from_name` 150 — konstanta di `shared/constants/letter-limits.ts`.

### Perintah database

| Perintah | Fungsi |
|---|---|
| `npm run db:up` | Jalankan PostgreSQL via Docker |
| `npm run db:down` | Hentikan container PostgreSQL |
| `npm run db:migrate` | Buat & terapkan migrasi (dev) |
| `npm run db:migrate:deploy` | Terapkan migrasi yang ada (CI/prod) |
| `npm run db:push` | Sinkronkan skema tanpa migrasi (prototipe cepat) |
| `npm run db:studio` | GUI Prisma Studio |
| `npm run db:generate` | Regenerasi Prisma Client |

### Koneksi dari aplikasi

Prisma Client disediakan sebagai singleton di `server/utils/prisma.ts` dan otomatis tersedia di route Nitro (`server/api/`). Contoh:

```ts
import { prisma } from '~/server/utils/prisma'

const count = await prisma.letter.count()
```

Verifikasi koneksi: `curl http://localhost:3000/api/health` (setelah `npm run dev`).

## API surat

| Method | Path | Fungsi |
|---|---|---|
| `GET` | `/api/letters` | Daftar surat publik acak, 20/batch |
| `POST` | `/api/letters` | Buat surat baru |

**GET `/api/letters`**

- Query `exclude` — UUID surat yang sudah ditampilkan (pisahkan koma), agar infinite scroll tidak mengulang surat dalam sesi yang sama.
- Respons: `{ letters: LetterPublic[], hasMore: boolean }`

**POST `/api/letters`**

Body JSON:

```json
{
  "toName": "diriku, 2017",
  "body": "Tuliskan isi surat...",
  "fromName": "opsional"
}
```

Validasi backend: `toName` dan `body` wajib (non-kosong setelah trim), batas karakter §2.2. Error 400 dengan `{ errors: [{ field, message }] }`.

## Struktur folder

```
assets/          # CSS, gambar, aset statis
components/      # komponen Vue
composables/     # composable Vue
layouts/         # layout halaman
pages/           # routing halaman
plugins/         # plugin Nuxt
prisma/          # skema & migrasi database
public/          # file publik (favicon, robots.txt)
server/
  api/           # API routes Nitro
  middleware/    # middleware server
  utils/         # utilitas server (Prisma client)
shared/          # konstanta & util isomorfik (frontend + backend)
types/           # definisi tipe TypeScript
```

Spesifikasi produk lengkap: [`taktersampaikan-spec.md`](./taktersampaikan-spec.md).
