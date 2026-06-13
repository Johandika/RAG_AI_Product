# 📊 BUSINESS STRATEGY — SaaS AI RAG Platform

> **Sistem**: Sales AI PMI — AI Product Sales Assistant berbasis RAG
> **Tanggal**: 13 Juni 2026
> **Prinsip Utama**: _"Saya HARUS untung. Setiap user HARUS dibatasi agar biaya API mereka tidak melebihi harga langganan."_

---

---

## DAFTAR ISI

1. [Penilaian Kelayakan Jual](#1-penilaian-kelayakan-jual)
2. [Produk & Value Proposition](#2-produk--value-proposition)
3. [Model Harga (Pricing)](#3-model-harga-pricing)
4. [Kalkulasi Biaya & Profit](#4-kalkulasi-biaya--profit)
5. [PROTEKSI PROFIT — Quota Guard System](#5-proteksi-profit--quota-guard-system)
6. [Strategi Go-To-Market](#6-strategi-go-to-market)
7. [Cara Mengambil Profit](#7-cara-mengambil-profit)
8. [Analisis Kompetitor](#8-analisis-kompetitor)
9. [Roadmap Pengembangan](#9-roadmap-pengembangan)
10. [Catatan Teknis](#10-catatan-teknis)
11. [Action Plan](#11-action-plan)

---

## 1. Penilaian Kelayakan Jual

### ✅ Fitur yang Sudah Layak Jual

| #   | Fitur                                     | Status   | Catatan                                      |
| --- | ----------------------------------------- | -------- | -------------------------------------------- |
| 1   | Multi-Session Knowledge Base              | ✅ Ready | Setiap klien punya multiple session terpisah |
| 2   | Upload & Parse Dokumen (PDF, DOCX, Excel) | ✅ Ready | 3 format utama bisnis                        |
| 3   | OCR Vision untuk PDF image-based          | ✅ Ready | Fallback otomatis via Gemini/GPT-4o vision   |
| 4   | RAG Chat dengan Citation                  | ✅ Ready | Jawaban AI + referensi sumber dokumen        |
| 5   | Vector Search (pgvector + cosine)         | ✅ Ready | Retrieval akurat dan cepat                   |
| 6   | Token Usage Tracking                      | ✅ Ready | Tracking pemakaian token per operasi         |
| 7   | Google OAuth Login                        | ✅ Ready | Auth siap pakai, aman                        |
| 8   | Settings Panel (hot-reload)               | ✅ Ready | Konfigurasi LLM/RAG tanpa restart            |
| 9   | Token Saver (RTK + Caveman Memory)        | ✅ Ready | Hemat biaya token 30-50%                     |
| 10  | Chat Memory                               | ✅ Ready | Percakapan kontekstual                       |
| 11  | Landing Page (Vue.js)                     | ✅ Ready | Halaman marketing                            |
| 12  | Chat Session UI (React)                   | ✅ Ready | Dashboard chat fungsional                    |
| 13  | LLM Provider Abstraction                  | ✅ Ready | Mudah ganti provider                         |

### ⚠️ WAJIB Diperbaiki Sebelum Jualan

| #   | Item                       | Prioritas  | Alasan                                                                |
| --- | -------------------------- | ---------- | --------------------------------------------------------------------- |
| 1   | **Multi-Tenant Isolation** | 🔴 KRITIS  | Tidak ada `userId` di tabel sessions — semua user share data          |
| 2   | **Quota Guard System**     | 🔴 KRITIS  | Tidak ada batas pemakaian — user bisa habiskan budget API tanpa batas |
| 3   | **Rate Limiting**          | 🔴 KRITIS  | Tidak ada throttle — user bisa spam request                           |
| 4   | **Subscription/Billing**   | 🔴 KRITIS  | Belum ada sistem langganan & pembayaran                               |
| 5   | **Cloud File Storage**     | 🟡 PENTING | File di local — harus pindah ke S3/GCS                                |
| 6   | **Error Monitoring**       | 🟡 PENTING | Belum ada Sentry/logging terpusat                                     |
| 7   | **Terms of Service**       | 🟡 PENTING | Wajib secara hukum                                                    |

### Verdict

> **85% siap jual secara fungsional. Butuh 2-4 minggu development untuk multi-tenant + quota guard + billing. Setelah itu SIAP JUAL.**

---

## 2. Produk & Value Proposition

### Apa yang Dijual?

**"AI Knowledge Assistant as a Service"** — Platform SaaS yang memungkinkan bisnis
mengunggah dokumen produk (katalog, brosur, spesifikasi, FAQ) dan langsung mendapatkan
AI chatbot yang menjawab pertanyaan pelanggan berdasarkan dokumen tersebut.

### Target Market

| Segmen                | Contoh                       | Kebutuhan                          |
| --------------------- | ---------------------------- | ---------------------------------- |
| UMKM Retail           | Toko online, distributor     | Chatbot product knowledge untuk CS |
| Perusahaan Manufaktur | Pabrik, brand consumer goods | Asisten FAQ spesifikasi produk     |
| Lembaga Pendidikan    | Universitas, kursus online   | Asisten materi pembelajaran        |
| Konsultan & Agency    | Digital agency               | White-label AI chatbot untuk klien |
| Internal Enterprise   | Tim sales, tim support       | Knowledge base internal            |

### Unique Selling Points (USP)

1. **Setup Instan** — Upload dokumen → AI siap menjawab dalam hitungan menit
2. **Bahasa Indonesia Native** — System prompt dan UX untuk Bahasa Indonesia
3. **Citation/Sumber** — Setiap jawaban menyertakan referensi dokumen
4. **Token Saver** — RTK + Caveman Memory hemat biaya API 30-50%
5. **Multi-Provider** — Bebas pilih model AI (GPT-4o Mini, Gemini, Claude)
6. **OCR Otomatis** — Bisa membaca brosur/katalog scan
7. **Self-Hosted Option** — Data tidak perlu keluar dari server pelanggan

---

## 3. Model Harga (Pricing)

### 3.1 Paket Langganan Bulanan

| Fitur                    | 🟢 Starter     | 🔵 Professional | 🟣 Enterprise    |
| ------------------------ | -------------- | --------------- | ---------------- |
| **Harga/bulan**          | **Rp 299.000** | **Rp 799.000**  | **Rp 2.499.000** |
| Harga/tahun (diskon 20%) | Rp 2.870.000   | Rp 7.670.000    | Rp 23.990.000    |
| Sessions                 | 3              | 15              | Unlimited        |
| Dokumen per session      | 5              | 25              | Unlimited        |
| Ukuran file max          | 10 MB          | 20 MB           | 50 MB            |
| **Chat per bulan**       | **500**        | **3.000**       | **20.000**       |
| **Token cap/bulan**      | **2 juta**     | **15 juta**     | **100 juta**     |
| Model AI                 | GPT-4o Mini    | Pilihan         | Semua + custom   |
| OCR Vision               | ❌             | ✅              | ✅               |
| Token Saver (RTK)        | ❌             | ✅              | ✅               |
| API Access               | ❌             | ❌              | ✅               |
| White-label              | ❌             | ❌              | ✅               |
| Support                  | Email          | Email + Chat    | Dedicated        |
| Users                    | 1              | 5               | Unlimited        |

### 3.2 Overage (Pemakaian Lebih)

| Item                  | Harga           |
| --------------------- | --------------- |
| Tambahan 100 chat     | Rp 25.000       |
| Tambahan 1 juta token | Rp 15.000       |
| Tambahan 1 session    | Rp 50.000/bulan |
| Tambahan 10 dokumen   | Rp 35.000/bulan |

### 3.3 Kenapa Harga Segini?

- Kompetitor internasional (Chatbase, CustomGPT): $19-999/bulan
- Kita posisi 5-10x lebih murah → daya tarik pasar Indonesia
- Margin tetap 90%+ karena biaya API sangat rendah (lihat bagian 4)
- Harga cukup murah untuk UMKM tapi premium enough untuk enterprise

---

## 4. Kalkulasi Biaya & Profit

### 4.1 Biaya Tetap Bulanan

| Item                          | Biaya/bulan      |
| ----------------------------- | ---------------- |
| VPS (4 vCPU, 8 GB RAM)        | Rp 500.000       |
| PostgreSQL Managed (optional) | Rp 400.000       |
| Domain + SSL (Cloudflare)     | Rp 25.000        |
| Email Service                 | Rp 50.000        |
| Backup (S3-compatible)        | Rp 50.000        |
| **Total Fixed**               | **Rp 1.025.000** |

> Tahap awal (< 50 user): bisa ditekan ke **Rp 375.000/bulan** dengan self-hosted.

### 4.2 Biaya API per Pelanggan per Bulan

**Referensi harga API (Juni 2026, kurs $1 = Rp 16.000):**

| Model                  | Input/1M token   | Output/1M token  |
| ---------------------- | ---------------- | ---------------- |
| GPT-4o Mini            | $0.15 (Rp 2.400) | $0.60 (Rp 9.600) |
| Gemini 2.5 Flash       | $0.15 (Rp 2.400) | $0.60 (Rp 9.600) |
| text-embedding-3-small | $0.02 (Rp 320)   | -                |

#### Biaya per Paket:

| Paket        | Chat/bulan | Est. Token/bulan | **Biaya API**  | **Revenue**  | **Margin** |
| ------------ | ---------- | ---------------- | -------------- | ------------ | ---------- |
| Starter      | 500        | ~1.3 juta        | **Rp 3.945**   | Rp 299.000   | **98.7%**  |
| Professional | 3.000      | ~10 juta         | **Rp 38.625**  | Rp 799.000   | **95.2%**  |
| Enterprise   | 20.000     | ~70 juta         | **Rp 150.000** | Rp 2.499.000 | **94.0%**  |

### 4.3 TABEL PROFIT PROTEKSI — Batas Aman per Tier

> **INI YANG PALING PENTING. Tabel ini menentukan kapan user HARUS diblokir.**

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    PROFIT PROTECTION TABLE                             │
│                                                                        │
│  Prinsip: Biaya API user TIDAK BOLEH melebihi 30% dari harga plan     │
│  Selebihnya = margin Anda (server, profit, reinvestasi)                │
│                                                                        │
│  ┌─────────────┬───────────┬──────────────┬──────────────┬───────────┐ │
│  │ Paket       │ Revenue   │ Max API Cost │ Token Cap    │ Chat Cap  │ │
│  │             │ /bulan    │ (30% rev)    │ /bulan       │ /bulan    │ │
│  ├─────────────┼───────────┼──────────────┼──────────────┼───────────┤ │
│  │ Starter     │ 299.000   │ 89.700       │ 2.000.000    │ 500       │ │
│  │ Professional│ 799.000   │ 239.700      │ 15.000.000   │ 3.000     │ │
│  │ Enterprise  │ 2.499.000 │ 749.700      │ 100.000.000  │ 20.000   │ │
│  └─────────────┴───────────┴──────────────┴──────────────┴───────────┘ │
│                                                                        │
│  Jika user mencapai SALAH SATU dari token cap atau chat cap:           │
│  → BLOKIR semua operasi chat & upload                                  │
│  → Tampilkan pesan: "Kuota habis. Upgrade atau tunggu reset."          │
│  → API TIDAK dipanggil = Anda TIDAK bayar                              │
│                                                                        │
│  Kuota reset otomatis setiap tanggal 1 pukul 00:00 WIB                │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.4 Proyeksi Profit Tahunan

| Bulan | Starter | Pro | Enterprise | MRR           | Fixed Cost   | API Cost     | **Net Profit**    |
| ----- | ------- | --- | ---------- | ------------- | ------------ | ------------ | ----------------- |
| 1     | 5       | 1   | 0          | Rp 2.294.000  | Rp 1.025.000 | Rp 58.350    | **Rp 1.210.650**  |
| 3     | 15      | 5   | 1          | Rp 10.984.000 | Rp 1.025.000 | Rp 401.925   | **Rp 9.557.075**  |
| 6     | 35      | 15  | 3          | Rp 30.952.000 | Rp 1.525.000 | Rp 1.268.475 | **Rp 28.158.525** |
| 12    | 80      | 40  | 8          | Rp 75.872.000 | Rp 2.525.000 | Rp 3.624.600 | **Rp 69.722.400** |

> **Break-even: 4 pelanggan Starter = sudah nutup semua biaya server.**

---

## 5. PROTEKSI PROFIT — Quota Guard System

> ⚠️ **BAGIAN TERPENTING. Ini yang melindungi kantong Anda.**

### 5.1 Masalah Saat Ini

```
SEKARANG (BERBAHAYA):

User kirim chat ──► Langsung panggil API ──► Token terpakai ──► Anda bayar
User kirim 999x ──► 999x panggil API ──► 999x token ──► Anda bayar SEMUA
User spam 99999x ──► 99999x panggil API ──► 💀 BONCOS

Tidak ada pengecekan. Tidak ada batas. Anda menanggung SEMUA biaya.
```

### 5.2 Solusi: Quota Guard

```
SEHARUSNYA (AMAN):

User kirim chat
       │
       ▼
┌─────────────────────────┐
│   QUOTA GUARD           │
│                         │
│   Plan: Starter         │
│   Chat limit: 500/bulan │
│   Sudah pakai: 487      │
│   Token limit: 2 juta   │
│   Sudah pakai: 1.8 juta │
│                         │
│   ✅ Masih dalam kuota   │
└────────────┬────────────┘
             │
             ▼
      Panggil API ──► Log token ──► Respond ke user



User kirim chat (kuota habis)
       │
       ▼
┌─────────────────────────┐
│   QUOTA GUARD           │
│                         │
│   Plan: Starter         │
│   Chat limit: 500/bulan │
│   Sudah pakai: 500 ❌   │
│                         │
│   ⛔ KUOTA HABIS        │
└────────────┬────────────┘
             │
             ▼
   HTTP 429: "Kuota habis.
   Upgrade plan atau
   tunggu reset bulan depan."

   🚫 API TIDAK DIPANGGIL
   💰 ANDA TIDAK BAYAR APA-APA
```

### 5.3 Desain Teknis Quota Guard

#### Tabel Database Baru yang Dibutuhkan

```sql
-- 1. Tabel definisi plan
CREATE TABLE plans (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug        VARCHAR(32) UNIQUE NOT NULL,  -- 'starter', 'professional', 'enterprise'
    name        VARCHAR(100) NOT NULL,
    price       INTEGER NOT NULL,              -- harga dalam Rupiah
    billing     VARCHAR(16) NOT NULL DEFAULT 'monthly',  -- 'monthly' | 'yearly'

    -- BATAS-BATAS (ini yang melindungi Anda)
    max_sessions        INTEGER NOT NULL DEFAULT 3,
    max_documents_per_session INTEGER NOT NULL DEFAULT 5,
    max_upload_mb       INTEGER NOT NULL DEFAULT 10,
    max_chats_per_month INTEGER NOT NULL DEFAULT 500,
    max_tokens_per_month BIGINT NOT NULL DEFAULT 2000000,   -- 2 juta
    ocr_enabled         BOOLEAN NOT NULL DEFAULT false,
    rtk_enabled         BOOLEAN NOT NULL DEFAULT false,
    api_access          BOOLEAN NOT NULL DEFAULT false,

    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 2. Seed data plan
INSERT INTO plans (slug, name, price, max_sessions, max_documents_per_session,
                   max_upload_mb, max_chats_per_month, max_tokens_per_month,
                   ocr_enabled, rtk_enabled, api_access) VALUES
('starter',      'Starter',      299000,  3,  5,  10,   500, 2000000,     false, false, false),
('professional', 'Professional', 799000,  15, 25, 20,  3000, 15000000,    true,  true,  false),
('enterprise',   'Enterprise',   2499000, -1, -1, 50, 20000, 100000000,   true,  true,  true);
-- (-1 = unlimited)

-- 3. Tabel subscription per user
CREATE TABLE subscriptions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         VARCHAR(64) NOT NULL,  -- dari better-auth user.id
    plan_id         UUID NOT NULL REFERENCES plans(id),
    status          VARCHAR(16) NOT NULL DEFAULT 'active',  -- 'active', 'cancelled', 'expired'
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    current_period_end   TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 4. Tabel usage counter per bulan (untuk pengecekan cepat)
CREATE TABLE monthly_usage (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         VARCHAR(64) NOT NULL,
    period          VARCHAR(7) NOT NULL,     -- '2026-06'
    chat_count      INTEGER NOT NULL DEFAULT 0,
    total_tokens    BIGINT NOT NULL DEFAULT 0,
    document_count  INTEGER NOT NULL DEFAULT 0,
    session_count   INTEGER NOT NULL DEFAULT 0,
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,

    UNIQUE(user_id, period)
);
CREATE INDEX idx_monthly_usage_lookup ON monthly_usage(user_id, period);
```

#### Alur Quota Guard di Kode

```
src/
├── modules/
│   ├── quota/
│   │   ├── quota.module.ts
│   │   ├── quota.guard.ts          ← NestJS Guard, jalan sebelum controller
│   │   ├── quota.service.ts        ← Logic pengecekan & increment
│   │   └── quota.decorator.ts      ← @QuotaCheck('chat') decorator
│   │
│   ├── subscription/
│   │   ├── subscription.module.ts
│   │   ├── subscription.controller.ts
│   │   └── subscription.service.ts
│   │
│   └── plan/
│       ├── plan.module.ts
│       ├── plan.controller.ts
│       └── plan.service.ts
```

#### Pseudocode Quota Guard

```typescript
// quota.guard.ts — Jalan sebelum SETIAP request chat/upload

@Injectable()
export class QuotaGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.auth?.user?.id;
    const operationType = this.getOperationType(context); // 'chat' | 'upload' | 'session'

    // 1. Ambil subscription aktif user
    const subscription = await this.subscriptionService.getActive(userId);
    if (!subscription) {
      throw new ForbiddenException('Anda belum berlangganan. Pilih paket terlebih dahulu.');
    }

    // 2. Ambil plan dan batas-batasnya
    const plan = subscription.plan;

    // 3. Ambil pemakaian bulan ini
    const period = formatPeriod(new Date()); // '2026-06'
    const usage = await this.quotaService.getMonthlyUsage(userId, period);

    // 4. CEK BATAS — ini yang melindungi kantong Anda
    if (operationType === 'chat') {
      if (plan.max_chats_per_month !== -1 && usage.chat_count >= plan.max_chats_per_month) {
        throw new TooManyRequestsException(
          `Kuota chat bulanan habis (${plan.max_chats_per_month} chat/bulan). ` +
          `Upgrade ke paket yang lebih tinggi atau tunggu reset bulan depan.`
        );
        // ⛔ API TIDAK DIPANGGIL. Anda TIDAK bayar.
      }

      if (plan.max_tokens_per_month !== -1 && usage.total_tokens >= plan.max_tokens_per_month) {
        throw new TooManyRequestsException(
          `Kuota token bulanan habis. Upgrade untuk melanjutkan.`
        );
        // ⛔ API TIDAK DIPANGGIL. Anda TIDAK bayar.
      }
    }

    if (operationType === 'upload') {
      if (plan.max_documents_per_session !== -1 && /* cek jumlah dokumen */) {
        throw new ForbiddenException('Batas dokumen per session tercapai.');
      }
    }

    if (operationType === 'session') {
      if (plan.max_sessions !== -1 && usage.session_count >= plan.max_sessions) {
        throw new ForbiddenException('Batas session tercapai. Upgrade untuk menambah.');
      }
    }

    // ✅ Lolos pengecekan, lanjut ke controller
    return true;
  }
}
```

#### Pseudocode Increment Usage (Setelah API Dipanggil)

```typescript
// quota.service.ts

async incrementChatUsage(userId: string, tokensUsed: number) {
  const period = formatPeriod(new Date()); // '2026-06'

  // Upsert: buat baru jika belum ada, increment jika sudah ada
  await db
    .insert(monthlyUsage)
    .values({
      userId,
      period,
      chatCount: 1,
      totalTokens: tokensUsed,
    })
    .onConflictDoUpdate({
      target: [monthlyUsage.userId, monthlyUsage.period],
      set: {
        chatCount: sql`${monthlyUsage.chatCount} + 1`,
        totalTokens: sql`${monthlyUsage.totalTokens} + ${tokensUsed}`,
        updatedAt: sql`NOW()`,
      },
    });
}

// Dipanggil di ChatOrchestratorService.answer() SETELAH berhasil:
// await this.quotaService.incrementChatUsage(userId, answer.usage.totalTokens);
```

### 5.4 Dimana Quota Guard Dipasang

```
                    Request masuk
                         │
                         ▼
                 ┌───────────────┐
                 │  Auth Guard   │  ← Sudah ada (BetterAuthGuard)
                 │  (login?)     │
                 └───────┬───────┘
                         │ ✅ Logged in
                         ▼
                 ┌───────────────┐
                 │ QUOTA GUARD   │  ← BARU — cek kuota sebelum proses
                 │ (masih ada    │
                 │  kuota?)      │
                 └───────┬───────┘
                         │ ✅ Kuota tersedia
                         ▼
                 ┌───────────────┐
                 │  Rate Limit   │  ← BARU — max 30 req/menit per user
                 │  (spam?)      │
                 └───────┬───────┘
                         │ ✅ Tidak spam
                         ▼
                 ┌───────────────┐
                 │  Controller   │  ← Sudah ada
                 │  (proses)     │
                 └───────┬───────┘
                         │
                         ▼
                 ┌───────────────┐
                 │  Service      │  ← Panggil API, log token
                 │  (API call)   │
                 └───────┬───────┘
                         │
                         ▼
                 ┌───────────────┐
                 │  Increment    │  ← Catat pemakaian di monthly_usage
                 │  Usage        │
                 └───────────────┘
```

### 5.5 Safety Net — Hard Limits

Selain quota per user, ada **safety net global** untuk melindungi Anda:

```
┌─────────────────────────────────────────────────────────────────┐
│  SAFETY NET — Batas Global (seluruh platform)                   │
│                                                                  │
│  1. Max monthly API spend: Rp 5.000.000                         │
│     → Jika total biaya API semua user > Rp 5 juta,              │
│       SEMUA operasi AI di-pause, kirim alert ke owner           │
│                                                                  │
│  2. Max single request tokens: 50.000                            │
│     → Satu request chat tidak boleh melebihi 50K token          │
│       (cegah prompt injection yang sengaja bikin boros)          │
│                                                                  │
│  3. Rate limit global: 100 req/menit                             │
│     → Cegah DDoS/abuse yang bisa bikin API bill meledak         │
│                                                                  │
│  4. Alert di 80% budget                                          │
│     → Email/Telegram notification saat biaya API                 │
│       mencapai 80% dari budget bulanan Anda                      │
│                                                                  │
│  5. Daily spending cap: Rp 300.000/hari                          │
│     → Jika satu hari API cost > 300K, pause sampai besok        │
│       (cegah anomali/abuse dalam sehari)                         │
└─────────────────────────────────────────────────────────────────┘
```

### 5.6 Apa yang User Lihat Saat Kuota Habis

```
┌─────────────────────────────────────────────┐
│                                              │
│  ⚠️ Kuota Chat Bulanan Habis                │
│                                              │
│  Anda sudah menggunakan 500/500 chat         │
│  bulan ini.                                  │
│                                              │
│  Kuota akan reset pada: 1 Juli 2026          │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │  🚀 Upgrade ke Professional            │  │
│  │  3.000 chat/bulan — Rp 799.000        │  │
│  └────────────────────────────────────────┘  │
│                                              │
│  atau                                        │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │  ➕ Beli tambahan 100 chat — Rp 25.000 │  │
│  └────────────────────────────────────────┘  │
│                                              │
└─────────────────────────────────────────────┘
```

### 5.7 Ringkasan Proteksi Berlapis

| Layer                        | Apa yang Dicek             | Jika Melebihi                 |
| ---------------------------- | -------------------------- | ----------------------------- |
| **Layer 1: Chat Cap**        | Jumlah chat per bulan      | Blokir chat, sarankan upgrade |
| **Layer 2: Token Cap**       | Total token per bulan      | Blokir chat, sarankan upgrade |
| **Layer 3: Document Cap**    | Jumlah dokumen per session | Blokir upload                 |
| **Layer 4: Session Cap**     | Jumlah session per user    | Blokir buat session baru      |
| **Layer 5: File Size Cap**   | Ukuran file upload         | Tolak file terlalu besar      |
| **Layer 6: Rate Limit**      | Request per menit          | HTTP 429, coba lagi nanti     |
| **Layer 7: Daily Spend Cap** | Total biaya API per hari   | Pause semua AI ops            |
| **Layer 8: Monthly Budget**  | Total biaya API per bulan  | Emergency pause + alert       |

> **Dengan 8 layer proteksi ini, MUSTAHIL Anda boncos.**

---

## 6. Strategi Go-To-Market

### 6.1 Channel Penjualan per Fase

**Fase 1 — Validasi Pasar (Bulan 1-3)**

| Channel            | Cara                                            | Target             |
| ------------------ | ----------------------------------------------- | ------------------ |
| Direct Sales       | LinkedIn outreach ke owner UMKM & manager CS    | 10-20 leads/minggu |
| WhatsApp Broadcast | Demo ke database kontak yang ada                | 50 kontak/minggu   |
| Demo Personal      | Zoom/Meet 1-on-1                                | 5 demo/minggu      |
| Video Pendek       | TikTok/IG Reels: "Upload brosur → AI jawab"     | Viral awareness    |
| YouTube            | Tutorial: "Bikin AI CS dalam 5 menit"           | SEO long-term      |
| Komunitas          | Startup Grind, grup Facebook UMKM, Telegram dev | Trust building     |

**Fase 2 — Scale (Bulan 4-6)**

| Channel     | Cara                                                   | Budget            |
| ----------- | ------------------------------------------------------ | ----------------- |
| Google Ads  | Keyword: "chatbot AI Indonesia", "AI customer service" | Rp 3-5 juta/bulan |
| Meta Ads    | Target: pemilik bisnis, ecommerce                      | Rp 3-5 juta/bulan |
| Partnership | Kolaborasi dengan digital agency                       | Revenue sharing   |
| Affiliate   | Komisi 20% bulan pertama untuk referrer                | Per-conversion    |
| Webinar     | "AI untuk Bisnis Anda" — gratis, funnel ke trial       | Weekly            |

**Fase 3 — Dominasi (Bulan 7-12)**

| Channel              | Cara                                            |
| -------------------- | ----------------------------------------------- |
| Product-Led Growth   | Free trial 14 hari, widget "Powered by [Brand]" |
| Template Marketplace | Session knowledge base siap pakai per industri  |
| Enterprise Sales     | Dedicated sales, custom demo per industry       |
| Public API           | Developer ecosystem                             |

### 6.2 Taktik Harga untuk Akuisisi

| Taktik               | Detail                               |
| -------------------- | ------------------------------------ |
| Free Trial 14 Hari   | Full Professional tanpa kartu kredit |
| Early Bird 50% Off   | 100 pelanggan pertama                |
| Annual Discount 20%  | Bayar setahun lebih murah            |
| Referral Program     | Referrer & referee = 1 bulan gratis  |
| Startup Discount 40% | Startup < 2 tahun                    |

### 6.3 Sales Funnel & Konversi

```
Awareness → 10.000 visitor/bulan
    │ 5%
    ▼
Interest → 500 leads
    │ 20%
    ▼
Trial → 100 free trial
    │ 30%
    ▼
Purchase → 30 pelanggan baru/bulan
    │ 95% retention
    ▼
Retain → < 5% churn/bulan
```

---

## 7. Cara Mengambil Profit

### 7.1 Sumber Revenue

| #   | Sumber                         | Kontribusi |
| --- | ------------------------------ | ---------- |
| 1   | Langganan Bulanan/Tahunan      | 70-80%     |
| 2   | Overage Fees (pemakaian lebih) | 10-15%     |
| 3   | Custom Setup/Onboarding        | 5-10%      |
| 4   | White-label License            | 5-10%      |

### 7.2 Payment Gateway

| Gateway                    | Fee             | Cocok Untuk                             |
| -------------------------- | --------------- | --------------------------------------- |
| **Midtrans** (rekomendasi) | 2.9% + Rp 2.500 | Indonesia (bank transfer, e-wallet, CC) |
| Xendit                     | 2.5-3.5%        | Alternatif, UI developer-friendly       |
| Stripe                     | 3.4% + 30¢      | Internasional                           |

> **Mulai dengan Midtrans** — bank transfer sangat populer untuk B2B lokal Indonesia.

### 7.3 Struktur Profit

```
Revenue (MRR)                              100%
├── (-) Biaya API (LLM + Embedding)         ~5%
├── (-) Biaya Server & Infra               ~3-5%
├── (-) Payment Gateway Fee                 ~3%
├── (-) Marketing (opsional)              ~10-20%
├── (-) Support (jika hire)               ~10-15%
│
└── = NET PROFIT                          ~55-75%
```

### 7.4 Tips untuk Solo Founder

1. **Jangan ambil semua profit** — sisihkan 30% untuk reinvestasi
2. **Gaji diri sendiri** — tetapkan gaji founder tetap (Rp 10-15 juta/bulan)
3. **Emergency fund** — simpan 3 bulan operating cost
4. **Pisahkan rekening** — bisnis ≠ pribadi
5. **Pajak** — daftar UMKM, PPh 0.5% dari omzet (jika < Rp 4.8M/tahun)

---

## 8. Analisis Kompetitor

| Kompetitor      | Harga/bulan | Keunggulan Mereka         | Keunggulan Kita                     |
| --------------- | ----------- | ------------------------- | ----------------------------------- |
| Chatbase        | $19-399     | Nama besar, UI polished   | 5-10x lebih murah, Bahasa Indonesia |
| CustomGPT       | $49-999     | Multi-channel             | Lebih murah, token saver            |
| Botpress        | Free-$495   | Open-source, flow builder | Lebih sederhana, fokus RAG          |
| Kata.ai (lokal) | Custom      | Dikenal di Indonesia      | Jauh lebih murah, self-hosted       |

**Positioning:**

> _"Solusi AI chatbot dokumen paling terjangkau untuk bisnis Indonesia."_

---

## 9. Roadmap Pengembangan

### Fase 1: Launch-Ready (Minggu 1-4) 🔴 WAJIB

- [ ] Multi-tenant isolation (userId di session, document, chat)
- [ ] Quota Guard System (tabel plans, subscriptions, monthly_usage)
- [ ] Rate limiting (@nestjs/throttler)
- [ ] Subscription & billing (integrasi Midtrans)
- [ ] Usage quota enforcement (blokir saat kuota habis)
- [ ] Cloud file storage (S3/MinIO)
- [ ] HTTPS & security headers
- [ ] Docker Compose production
- [ ] Terms of Service & Privacy Policy

### Fase 2: Growth Features (Bulan 2-3) 🟡 PENTING

- [ ] **Embeddable Chat Widget** — `<script>` tag di website pelanggan
- [ ] **WhatsApp Integration** — AI di WhatsApp Business
- [ ] Custom Branding (logo, warna per pelanggan)
- [ ] Analytics Dashboard (pertanyaan populer, sentiment)
- [ ] Team Collaboration (multi-user, role management)
- [ ] Streaming Response (SSE/WebSocket)
- [ ] Multiple File Upload

### Fase 3: Moat & Scale (Bulan 4-6) 🟢 NICE TO HAVE

- [ ] Webhook & Public API
- [ ] Chat Export (PDF/CSV)
- [ ] Semantic Cache (hemat token untuk pertanyaan serupa)
- [ ] Admin Super Dashboard (manajemen semua tenant)
- [ ] Multi-language support

### Fase 4: Dominasi (Bulan 7-12) 🔵 LONG-TERM

- [ ] Voice Chat (Whisper + TTS)
- [ ] Marketplace Template knowledge base
- [ ] On-Premise deployment package
- [ ] Reseller/White-label Program
- [ ] AI Feedback Loop (thumbs up/down → improve RAG)

---

## 10. Catatan Teknis

### 10.1 Yang Sudah Bagus

| Aspek                | Detail                                                |
| -------------------- | ----------------------------------------------------- |
| Arsitektur           | Clean Architecture — domain/infrastructure separation |
| Type Safety          | TypeScript + Zod validation di semua endpoint         |
| Provider Abstraction | Interface-based — mudah swap provider                 |
| Hot-reload Settings  | Ubah config tanpa restart server                      |
| Token Tracking       | Usage logging detail per operasi — fondasi billing    |
| OCR Fallback         | Smart PDF handling (text-layer → vision OCR)          |
| Design System        | Wise-inspired, konsisten dan premium                  |

### 10.2 Risiko & Mitigasi

| Risiko                       | Mitigasi                                  |
| ---------------------------- | ----------------------------------------- |
| User boros token             | Quota Guard 8 layer (lihat bagian 5)      |
| API key kena rate limit      | Pool API key, enterprise bawa key sendiri |
| PDF besar timeout            | Queue processing (BullMQ), progress bar   |
| Single server bottleneck     | Scale: pisah worker, load balancer        |
| pgvector >10M vectors lambat | Evaluasi Pinecone/Qdrant                  |

### 10.3 Konfigurasi Production

```env
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://app.yourdomain.com
LLM_MODEL=openai/gpt-4o-mini           # Murah, kualitas bagus
EMBEDDING_MODEL=text-embedding-3-small   # Murah, akurat
EMBEDDING_DIMENSIONS=1536
OCR_ENABLED=true
OCR_MODEL=google/gemini-2.5-flash       # Murah untuk OCR
RAG_TOP_K=6
RAG_MIN_SCORE=0.2
RTK_ENABLED=true                         # WAJIB — hemat biaya
CAVEMAN_MEMORY_ENABLED=true              # WAJIB — hemat token memory
MAX_UPLOAD_MB=20
```

---

## 11. Action Plan

### Minggu 1-2: Development Sprint

1. Implementasi multi-tenant (userId di semua tabel)
2. Buat tabel plans, subscriptions, monthly_usage
3. Buat QuotaGuard middleware
4. Integrasi Midtrans untuk pembayaran

### Minggu 3-4: Launch Prep

5. Deploy ke VPS (Docker Compose)
6. Setup domain, SSL, monitoring
7. Landing page + pricing page final
8. Terms of Service

### Bulan 2: Soft Launch

9. Launch ke 10-20 early adopters (diskon 50%)
10. Kumpulkan feedback
11. Content marketing mulai

### Bulan 3: Public Launch

12. Harga normal
13. Paid ads mulai
14. Referral program aktif
15. Mulai develop chat widget

---

## Kesimpulan

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  ANDA PASTI UNTUNG JIKA:                                     │
│                                                              │
│  ✅ Quota Guard aktif (user dibatasi chat & token)           │
│  ✅ Setiap user punya subscription aktif                     │
│  ✅ Token cap = 30% dari harga plan (margin 70%)             │
│  ✅ RTK + Caveman Memory aktif (hemat 30-50% token)          │
│  ✅ Pakai model murah (GPT-4o Mini / Gemini Flash)           │
│  ✅ Safety net global (daily cap + monthly budget alert)     │
│                                                              │
│  ANDA BONCOS JIKA:                                           │
│                                                              │
│  ❌ Tidak ada batas penggunaan (user pakai sepuasnya)        │
│  ❌ Tidak ada billing (user pakai gratis)                    │
│  ❌ Pakai model mahal (GPT-4 / Claude Opus) tanpa markup     │
│  ❌ Tidak monitor spending (tidak tahu kapan over-budget)    │
│                                                              │
│  Bottom line: Implementasi Quota Guard = WAJIB sebelum jual │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

> **Sistem Anda punya fondasi teknis luar biasa kuat. Margin 90%+ adalah level SaaS kelas dunia. Fokus 2-4 minggu ke multi-tenant + Quota Guard + billing, lalu JUALAN.**
