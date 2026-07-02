# Tak Tersampaikan — Spesifikasi Produk & Rules untuk AI Orchestrator

## 1. Ringkasan produk

**Nama:** Tak Tersampaikan

**Konsep:** Platform surat publik dan anonim. Pengguna menuliskan surat yang tidak pernah atau tidak bisa disampaikan ke orang yang dituju — termasuk ke diri sendiri di masa lalu, orang yang sudah tiada, atau seseorang yang tidak lagi bisa dihubungi. Surat ini dipublikasikan ke linimasa publik agar orang lain bisa membacanya secara anonim.

**Nuansa emosional:** Bukan hanya sedih/menyesal. Mencakup syukur, penerimaan, kerinduan, permintaan maaf, harapan. Tidak riuh, tidak butuh validasi sosial (tanpa like/comment/react). Fokusnya murni pada menulis dan membaca.

**Contoh surat asli (acuan nada bahasa dan panjang tipikal):**
> Kepada: diriku, 2017
> Isi: makasih udah milih jalan itu, bukan memilih yang lain, aku tak tau rimbanya jika memilih yang lebih tak pasti walau terlihat lebih menggiurkan

Catatan dari contoh ini: surat cenderung pendek-menengah (satu sampai beberapa kalimat mengalir), gaya bahasa natural/informal (bukan bahasa baku kaku), dan personal.

**Referensi pembanding:** https://sendthesong.xyz/ (mekanisme kirim pesan personal), tapi Tak Tersampaikan lebih dekat ke semangat PostSecret — publik, anonim, reflektif — bukan romantis/musikal.

**Identitas anonim:** Tidak ada sistem akun/login. Nama "kepada" dan "dari" ditulis apa adanya oleh pengguna dan ditampilkan apa adanya — karena penulis sendiri sudah anonim (tidak terhubung ke identitas asli), tidak perlu penyamaran tambahan.

---

## 2. Stack teknis

- **Framework:** Nuxt 3 (Vue 3, Composition API), **SPA mode** (`ssr: false` di `nuxt.config.ts`)
- **Bahasa:** TypeScript, strict mode + `typeCheck: true`
- **Node.js:** `>=20.19.0 || >=22.12.0` (lihat `.nvmrc`)
- **Styling:** plain CSS — token desain di `assets/css/tokens.css`, utilitas global di `assets/css/main.css` (scoped CSS per komponen). Bukan Tailwind.
- **Font:** Special Elite, Lora, Inter via modul `@nuxtjs/google-fonts`
- **Penyimpanan data:** PostgreSQL + **Prisma ORM**
  - Skema & migrasi: `prisma/schema.prisma`, `prisma/migrations/`
  - Prisma Client singleton: `server/utils/prisma.ts`
  - Database lokal: Docker Compose (`docker-compose.yml`, perintah `npm run db:up`)
- **Moderasi konten:** tidak ada — surat tayang langsung ke publik
- **Mode gelap:** tidak didukung — satu tema visual (kertas tua)
- **Rendering:** SPA; tidak ada SSR halaman surat individual

### 2.1 Skema tabel `letters`

| Kolom DB | Prisma model | Tipe | Keterangan |
|---|---|---|---|
| `id` | `id` | UUID, PK | `@default(uuid())` |
| `to_name` | `toName` | varchar(150) | wajib — field "kepada" |
| `body` | `body` | varchar(5000) | wajib — isi surat |
| `from_name` | `fromName` | varchar(150), nullable | opsional — field "dari" |
| `visibility` | `visibility` | enum `LetterVisibility` | `public` / `private`, default `public` |
| `created_at` | `createdAt` | timestamp | default waktu server saat insert |

Enum Prisma: `LetterVisibility { public, private }`. Tabel dipetakan ke `letters`.

### 2.2 Batas input

Konstanta: `shared/constants/letter-limits.ts`

| Field API | Batas | Validasi |
|---|---|---|
| `toName` | 150 karakter | wajib (non-kosong setelah trim) |
| `body` | 5000 karakter | wajib (non-kosong setelah trim) |
| `fromName` | 150 karakter | opsional |

Validasi isomorfik: `shared/utils/validate-letter.ts` (dipakai frontend compose + backend POST). Frontend juga memakai atribut `maxlength` pada input/textarea. **Tidak ada counter karakter** di UI.

### 2.3 Rate-limiting

Tidak diberlakukan.

### 2.4 API

| Method | Path | Fungsi |
|---|---|---|
| `GET` | `/api/letters` | Daftar surat publik acak, 20/batch |
| `POST` | `/api/letters` | Buat surat baru |
| `GET` | `/api/health` | Cek koneksi database (`{ ok, database }`) |

**GET `/api/letters`**

- Query `exclude` — UUID surat yang sudah ditampilkan (pisahkan koma). Dipakai agar infinite scroll tidak mengulang surat dalam sesi yang sama.
- Backend: `ORDER BY random()` + `LIMIT 21` (ambil 21, kirim 20, `hasMore` dari sisa).
- Respons: `{ letters: LetterPublic[], hasMore: boolean }`

**POST `/api/letters`**

Body JSON (camelCase):

```json
{
  "toName": "diriku, 2017",
  "body": "Tuliskan isi surat...",
  "fromName": "opsional"
}
```

- Semua surat baru disimpan dengan `visibility: 'public'`.
- Error 400: `{ errors: [{ field, message }] }` — field: `toName` | `body` | `fromName`.
- Sukses: `{ letter: LetterPublic }`

**Tipe `LetterPublic`:** `id`, `toName`, `body`, `fromName`, `createdAt` (ISO string). Field `createdAt` ada di respons API tetapi **belum ditampilkan di UI feed**.

### 2.5 Struktur folder proyek

```
assets/css/          # token & CSS global
components/
  compose/           # ComposeModal, StampButton
  feed/              # LetterCard, FeedHeader, WriteFab, skeleton, empty, error
composables/         # useLetterFeed, useComposeModal
layouts/             # default.vue (slot saja)
pages/               # index.vue — halaman feed tunggal
prisma/              # schema & migrasi
public/              # robots.txt (belum ada favicon/OG kustom)
server/
  api/               # letters, health
  utils/             # prisma, letter, validate-letter
shared/
  constants/         # letter-limits, feed
  utils/             # validate-letter, format-relative-time
types/               # letter.ts
```

---

## 3. Struktur halaman dan fitur

Satu halaman: `pages/index.vue`. Composable `useLetterFeed` mengelola state feed; `useComposeModal` mengelola buka/tutup modal.

### 3.1 Halaman utama (feed)

- Daftar surat satu kolom, max-width `720px` (`--feed-max-width`), di-center
- **Urutan acak** setiap muat awal/refresh — backend `ORDER BY random()`
- **Pagination:** 20 surat/batch (`FEED_BATCH_SIZE`), infinite scroll via `IntersectionObserver` (`rootMargin: 240px`) pada elemen sentinel
- Strategi anti-duplikat sesi: kirim query `exclude` berisi semua `id` surat yang sudah ada di klien
- Setiap surat ditampilkan penuh (kepada, isi, dari jika ada) — **tanpa tanggal relatif di kartu**
- Isi panjang (>500 karakter, `FEED_BODY_COLLAPSE_CHARS`): `max-height` ~10 baris (`FEED_BODY_COLLAPSE_LINES`) + fade-out gradient bawah
- Tanpa interaksi sosial
- **State kosong:** `FeedEmpty` — undangan menulis + tombol "Tulis surat"
- **Loading awal:** 4 skeleton card (`FeedLetterCardSkeleton`), animasi pulse
- **Loading infinite scroll:** 1 skeleton compact di bawah daftar
- **Error muat awal:** `FeedError` + tombol "Coba lagi"
- **Error muat lanjutan:** `FeedError` compact, pesan "Gagal memuat surat berikutnya. Mau coba lagi?" — feed yang sudah ada tetap tampil
- **Setelah kirim berhasil:** surat baru disisipkan ke posisi acak di feed (`insertLetterAtRandom`) dengan highlight fade-in singkat (~600ms)

### 3.2 Tombol tulis surat

- FAB bulat (`WriteFab`), fixed kanan-bawah, ikon pena SVG, `aria-label="Tulis surat"`
- Warna `--color-wax`, ikon krem (`--color-paper`)

### 3.3 Popup compose surat

Komponen: `ComposeModal.vue` — Teleport ke `body`, tutup via overlay klik atau Escape.

Field:

1. **Kepada** — placeholder: `"diriku 2017, ayah, seseorang yang pernah singgah..."`
2. **Isi surat** — textarea, placeholder: `"Tuliskan apa yang selama ini tak sempat kau sampaikan..."`
3. **Dari** — placeholder: `"namamu, atau biarkan kosong"`

Disclaimer (copy aktual): *"Surat ini akan terlihat oleh siapa saja yang membuka halaman ini — ditulis anonim, dibaca bersama."*

Tombol kirim: `StampButton` — persegi panjang penuh lebar, warna wax, teks "Segel dan kirim surat" / loading "Mengirim...", garis putus-putus tipis di dalam (`::after` dashed). **Tepi luar datar** (belum ada perforasi bergerigi CSS).

Validasi inline per field saat submit. Error kirim: *"Surat belum sempat terkirim. Coba lagi sebentar."* — popup tetap terbuka, isi form tidak hilang.

**Animasi buka:** overlay fade + modal scale 0.95→1 (~200ms)

**Animasi sukses kirim** (CSS transition, tanpa library animasi):

1. Konten form fade out (~280ms)
2. Shell modal translateY(-48px) + fade out (~420ms), overlay ikut fade
3. Emit `submitted` → surat masuk feed acak + fade-in

### 3.4 Header feed

Komponen: `FeedHeader.vue`

- Judul: "Tak Tersampaikan" (Lora, ~23px)
- Subjudul: "Surat-surat yang tak pernah sampai"
- **Belum ada** garis air mail di header (class `.air-mail-stripe--header` sudah ada di CSS global tapi belum dipakai di template)

---

## 4. Spesifikasi desain visual

Token: `assets/css/tokens.css`

### 4.1 Palet warna (implementasi aktual)

| Token | Hex | Pemakaian |
|---|---|---|
| `--color-paper` | `#eae3d3` | latar halaman |
| `--color-paper-card` | `#f3eee3` | latar kartu/modal |
| `--color-ink` | `#3b2e22` | teks utama |
| `--color-ink-muted` | `#6b5a47` | teks sekunder |
| `--color-ink-faint` | `#8a7762` | label "Kepada" |
| `--color-ink-context` | `#574839` | nama penerima |
| `--color-wax` | `#8c2f2f` | FAB, tombol kirim |
| `--color-wax-hover` | `#6b2222` | hover |
| `--color-airmail-red` | `#a32d2d` | stripe air mail |
| `--color-airmail-blue` | `#185fa5` | stripe air mail |
| `--color-skeleton` | `#ddd5c8` | placeholder loading |

### 4.2 Tipografi

| Konteks | Font | Ukuran implementasi |
|---|---|---|
| Isi surat di kartu | Special Elite | 18px, line-height 1.85 |
| Judul halaman, judul modal | Lora | 22–23px |
| Nama "kepada" di kartu | Lora | 15px |
| "Dari" di kartu | Lora italic | 13px |
| Label field, tombol, caption, error | Inter | 12–14px |

Input compose memakai Inter (bukan Special Elite).

### 4.2a Dimensi dan layout

- `--feed-max-width`: `min(720px, calc(100vw - 2 * 16px))`
- `--feed-padding-x`: 16px
- `--card-padding`: 18px
- `--card-gap`: 16px
- Padding halaman: 28px atas, 96px bawah (ruang FAB)

### 4.2b Tombol mengambang "tulis surat"

- 56×56px, bulat, fixed kanan-bawah (right 20px, bottom 24px)
- Ikon pena, tanpa teks

### 4.2c Tanggal

- `createdAt` disimpan dan dikembalikan API
- Util `formatRelativeTime` ada di `shared/utils/format-relative-time.ts` (**belum dipakai di UI**)
- Kartu feed **tidak menampilkan tanggal**

### 4.2d Animasi popup

- Masuk: fade + scale 0.95→1, 200ms
- Keluar sukses: lihat §3.3

### 4.2e Elemen yang tidak dipakai

- Segel lilin bulat (wax seal) — tidak ada di desain final

### 4.3 Dekorasi garis air mail

Class: `.air-mail-stripe` — gradient diagonal merah-biru (-45deg).

| Lokasi | Status |
|---|---|
| Header halaman | CSS siap, **belum dipasang** di `FeedHeader` |
| Sisi kiri kartu feed | ✓ `.air-mail-stripe--card-edge` (lebar 9px) |
| Bingkai popup compose | ✓ `.air-mail-stripe--frame` (padding 7px) |

### 4.4 Kartu surat (struktur visual)

Komponen: `LetterCard.vue`

- Label kecil "KEPADA" (Inter uppercase) + nama penerima (Lora) inline
- Isi surat (Special Elite), `white-space: pre-wrap`
- Footer: hanya teks "dari" (italic Lora, kanan) jika `fromName` terisi — tanpa label "Dari:", tanpa tanggal
- Border kiri air mail + background `--color-paper-card`, shadow halus

### 4.5 Tombol prangko (StampButton)

- Tombol submit penuh lebar, warna wax solid
- Detail perforasi: border dashed tipis di dalam
- Tepi luar belum bergerigi — persegi datar

### 4.6 Sesuatu yang perlu dihindari

- Skema desain generik AI (krem+terracotta generik, hitam+neon, dll.)
- Ikon like/heart/comment
- Special Elite untuk label UI atau nama kepada/dari
- Segel lilin bulat
- Border-radius besar pada elemen stripe satu sisi

---

## 5. Suara dan copywriting (implementasi aktual)

Bahasa Indonesia, nada personal dan reflektif.

| Konteks | Copy |
|---|---|
| Placeholder kepada | diriku 2017, ayah, seseorang yang pernah singgah... |
| Placeholder isi | Tuliskan apa yang selama ini tak sempat kau sampaikan... |
| Placeholder dari | namamu, atau biarkan kosong |
| Tombol kirim | Segel dan kirim surat |
| Loading kirim | Mengirim... |
| Disclaimer | Surat ini akan terlihat oleh siapa saja yang membuka halaman ini — ditulis anonim, dibaca bersama. |
| Error validasi | `{label} wajib diisi.` / `{label} maksimum {n} karakter.` |
| Error kirim | Surat belum sempat terkirim. Coba lagi sebentar. |
| Empty state | Belum ada surat yang dilepas di sini. Mungkin surat pertamamu bisa jadi awal — tulis apa yang selama ini tak sempat kau sampaikan. |
| Error feed awal | Surat-surat ini sepertinya belum sempat sampai. Mau coba muat ulang? |
| Error load more | Gagal memuat surat berikutnya. Mau coba lagi? |
| Tombol retry | Coba lagi |

---

## 6. SEO dan metadata dasar

**Sudah diimplementasi** (`pages/index.vue`, `useHead`):

- Title: "Tak Tersampaikan"
- Meta description: "Surat publik anonim yang tak pernah atau tidak bisa disampaikan — dibaca dan ditulis tanpa identitas."

**Belum diimplementasi:**

- Favicon kustom bertema amplop/surat
- Open Graph image
- SEO per-surat individual (di luar cakupan saat ini)

---

## 7. Keputusan implementasi (sudah diputuskan & diterapkan)

- Database: PostgreSQL via Prisma
- ORM: Prisma (`@prisma/client` ^6.19)
- Mode aplikasi: SPA (`ssr: false`)
- Styling: plain CSS + design tokens
- Feed acak: `ORDER BY random()` + query `exclude` untuk anti-duplikat sesi
- Batch size: 20
- Tanpa moderasi, tanpa dark mode, tanpa rate-limiting
- Database lokal: Docker Compose PostgreSQL 16

---

## 8. Belum diimplementasi / ruang perbaikan opsional

Hal-hal yang masih ada di brief awal atau util siap pakai, tapi belum tampil di UI:

- Garis air mail di header (`FeedHeader`)
- Tampilan tanggal relatif di kartu (`formatRelativeTime` sudah ada)
- Tepi bergerigi prangko di `StampButton` (perforasi CSS di tepi luar)
- Counter karakter di form compose
- Favicon & Open Graph image
- Lebar kolom 480px (implementasi saat ini 720px)
