# 🧠 PANDUAN TOKEN & EKONOMI AI — Untuk Pemilik Bisnis SaaS

> **Ditulis untuk**: Pemilik SaaS AI RAG yang ingin memahami cara kerja token,
> cara menghitung biaya, dan cara memastikan bisnis tetap UNTUNG.
>
> **Prinsip dokumen ini**: Jika Anda memahami isi file ini, Anda akan mengerti
> **persis** berapa uang keluar dan masuk di bisnis AI Anda.

---

## DAFTAR ISI

1. [Apa Itu Token?](#1-apa-itu-token)
2. [Input Token vs Output Token](#2-input-token-vs-output-token)
3. [Harga Token dari Berbagai Provider LLM](#3-harga-token-dari-berbagai-provider-llm)
4. [Simulasi Lengkap: 1 Chat di Sistem Anda = Berapa Token?](#4-simulasi-lengkap-1-chat-di-sistem-anda--berapa-token)
5. [Sistem Credit yang Dipakai Bisnis AI di Seluruh Dunia](#5-sistem-credit-yang-dipakai-bisnis-ai-di-seluruh-dunia)
6. [Quota Guard — Tameng Profit Anda](#6-quota-guard--tameng-profit-anda)
7. [Kenapa Harus Pakai Pricing Tier?](#7-kenapa-harus-pakai-pricing-tier)
8. [Cara Mengendalikan Pemakaian Token User](#8-cara-mengendalikan-pemakaian-token-user)
9. [Tabel Hitung Cepat: Pengeluaran vs Pendapatan](#9-tabel-hitung-cepat-pengeluaran-vs-pendapatan)
10. [Skenario Terburuk & Cara Mengatasinya](#10-skenario-terburuk--cara-mengatasinya)
11. [Ringkasan Akhir — Cheatsheet Bisnis AI](#11-ringkasan-akhir--cheatsheet-bisnis-ai)

---

## 1. Apa Itu Token?

### Token = Potongan Kata

Ketika Anda mengirim teks ke AI (seperti ChatGPT), teks tersebut **tidak** dibaca
per huruf atau per kata. Teks itu dipotong-potong menjadi **token** — potongan kecil
yang kadang satu kata utuh, kadang sebagian kata, kadang cuma tanda baca.

### Contoh Tokenisasi (Bahasa Indonesia)

```
Kalimat: "Berapa harga produk sabun cuci ini?"

Dipecah menjadi token oleh model:
┌───────┬──────────┬───────┬──────┬──────┬──────┬──────┬────┐
│ "Ber" │ "apa"    │ " har"│ "ga" │ " pro"│"duk" │" sab"│"un"│
├───────┴──────────┼───────┼──────┼──────┼──────┼──────┼────┤
│ " cu"            │ "ci"  │ " in"│ "i"  │ "?"  │      │    │
└──────────────────┴───────┴──────┴──────┴──────┴──────┴────┘

Total: 13 token untuk 7 kata

Jadi 1 kata ≈ 1.5 - 2 token (dalam Bahasa Indonesia)
```

### Contoh Tokenisasi (Bahasa Inggris)

```
Kalimat: "What is the price of this soap?"

Dipecah menjadi token:
┌──────┬─────┬──────┬───────┬──────┬──────┬───────┬────┐
│"What"│" is"│" the"│" price"│" of" │" this"│" soap"│"?" │
└──────┴─────┴──────┴───────┴──────┴──────┴───────┴────┘

Total: 8 token untuk 7 kata

Bahasa Inggris lebih efisien karena model dilatih terutama dengan data Inggris.
```

### Aturan Praktis

```
┌───────────────────────────────────────────────────────────┐
│  ATURAN CEPAT MENGHITUNG TOKEN:                           │
│                                                            │
│  Bahasa Inggris:                                           │
│  • 1 token ≈ 4 huruf ≈ 0.75 kata                         │
│  • 100 kata ≈ 130 token                                    │
│  • 1 halaman A4 ≈ 500-800 token                           │
│                                                            │
│  Bahasa Indonesia:                                         │
│  • 1 token ≈ 3 huruf ≈ 0.5-0.7 kata                      │
│  • 100 kata ≈ 150-200 token (lebih boros 30-50%)          │
│  • 1 halaman A4 ≈ 700-1.100 token                         │
│                                                            │
│  Catatan: Bahasa Indonesia selalu lebih BOROS token        │
│  karena model tokenizer dioptimalkan untuk Bahasa Inggris  │
└───────────────────────────────────────────────────────────┘
```

### Apa Saja yang Dihitung Sebagai Token?

```
✅ Dihitung sebagai token:
   • Setiap kata dan potongan kata
   • Spasi (kadang digabung dengan kata berikutnya)
   • Tanda baca: . , ! ? : ; ( ) " ' -
   • Angka: "12345" bisa jadi 1-3 token tergantung panjangnya
   • Emoji: 🎉 = 1-3 token (boros!)
   • Baris baru (enter): = 1 token
   • Kode program: setiap simbol dihitung
   • URL: https://example.com = 5-10 token

✅ Yang JUGA dihitung tapi tidak terlihat oleh user:
   • System prompt (instruksi ke AI yang Anda tulis di kode)
   • Konteks dokumen RAG yang disisipkan
   • Riwayat chat (memory) yang dikirim ulang
   • Format JSON respons
```

---

## 2. Input Token vs Output Token

Ini konsep **paling penting** yang harus Anda pahami.

### Definisi

```
┌──────────────────────────────────────────────────────────────┐
│                                                               │
│  INPUT TOKEN = segala yang ANDA KIRIM ke API                 │
│  ──────────────────────────────────────────                   │
│  Ini mencakup:                                                │
│  • System prompt ("Anda adalah AI sales assistant...")        │
│  • Konteks dokumen dari RAG (hasil search di pgvector)       │
│  • Riwayat chat sebelumnya (memory)                          │
│  • Pertanyaan user                                            │
│                                                               │
│  Anda membayar INPUT TOKEN karena API harus MEMBACA          │
│  semua teks ini sebelum bisa menjawab.                       │
│                                                               │
│                                                               │
│  OUTPUT TOKEN = jawaban yang API HASILKAN                    │
│  ──────────────────────────────────────────                   │
│  Ini mencakup:                                                │
│  • Jawaban AI ke pertanyaan user                              │
│                                                               │
│  Anda membayar OUTPUT TOKEN karena API harus MENULIS         │
│  jawaban token demi token.                                    │
│                                                               │
│                                                               │
│  ⚠️  OUTPUT selalu LEBIH MAHAL dari INPUT                    │
│  Karena "menulis" jawaban lebih mahal secara komputasi       │
│  daripada "membaca" pertanyaan.                               │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### Visualisasi untuk Sistem Anda

```
╔══════════════════════════════════════════════════════════════════╗
║                    SATU KALI CHAT DI SISTEM ANDA                ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  ┌────── INPUT TOKEN (yang Anda kirim ke API) ──────┐           ║
║  │                                                    │           ║
║  │  ① System Prompt (selalu sama, setiap chat)       │           ║
║  │  "Anda adalah AI product sales assistant.          │           ║
║  │   Jawab berdasarkan konteks dokumen yang           │           ║
║  │   diberikan. Gunakan riwayat percakapan            │           ║
║  │   singkat hanya untuk memahami rujukan             │           ║
║  │   lanjutan seperti 'yang tadi'..."                 │           ║
║  │                                  ≈ 250 token      │           ║
║  │                                                    │           ║
║  │  ② Riwayat Chat / Memory (8 pesan terakhir)       │           ║
║  │  "1. User: harga produk A berapa?                  │           ║
║  │   2. AI: Produk A tersedia dalam 3 varian..."     │           ║
║  │                                  ≈ 400-800 token  │           ║
║  │                                                    │           ║
║  │  ③ Konteks Dokumen RAG (6 chunk dari pgvector)    │           ║
║  │  "[Sumber 1] Katalog.pdf                           │           ║
║  │   Produk X adalah sabun cuci premium...            │           ║
║  │   [Sumber 2] Brosur.pdf                            │           ║
║  │   Spesifikasi: pH 7.0, volume 500ml..."            │           ║
║  │                                  ≈ 800-1.800 token│           ║
║  │                                                    │           ║
║  │  ④ Pertanyaan User                                │           ║
║  │  "Berapa harga produk sabun cuci X?"               │           ║
║  │                                  ≈ 15-50 token    │           ║
║  │                                                    │           ║
║  │  TOTAL INPUT: ≈ 1.500 - 2.900 token               │           ║
║  │  RATA-RATA:   ≈ 2.000 token input                 │           ║
║  └────────────────────────────────────────────────────┘           ║
║                          │                                        ║
║                          ▼  dikirim ke API                       ║
║                     ┌─────────┐                                   ║
║                     │ GPT-4o  │                                   ║
║                     │  Mini   │                                   ║
║                     └────┬────┘                                   ║
║                          │                                        ║
║                          ▼  API membalas                         ║
║  ┌────── OUTPUT TOKEN (yang API balas) ─────────────┐            ║
║  │                                                    │           ║
║  │  "Produk sabun cuci X tersedia dalam 3 varian:    │           ║
║  │                                                    │           ║
║  │   1. **Reguler 500ml** — Rp 25.000                │           ║
║  │   2. **Premium 500ml** — Rp 35.000                │           ║
║  │   3. **Jumbo 1L** — Rp 55.000                     │           ║
║  │                                                    │           ║
║  │   Semua varian memiliki pH netral 7.0 dan         │           ║
║  │   formula anti-bakteri."                           │           ║
║  │                                                    │           ║
║  │  TOTAL OUTPUT: ≈ 200 - 800 token                  │           ║
║  │  RATA-RATA:    ≈ 500 token output                 │           ║
║  └────────────────────────────────────────────────────┘           ║
║                                                                   ║
║  TOTAL 1 CHAT = ≈ 2.000 input + 500 output = 2.500 token        ║
╚══════════════════════════════════════════════════════════════════╝
```

### Kenapa Input Selalu Lebih Besar dari Output?

Karena setiap kali user bertanya 1 kalimat pendek, sistem Anda mengirim **banyak
sekali teks tambahan** ke API — system prompt, memory chat sebelumnya, dan potongan
dokumen dari database. User tidak melihat ini, tapi Anda membayar semuanya.

```
User mengetik: "Harga produk X?"  (8 kata = ~15 token)

Tapi yang dikirim ke API:
  System prompt ............... 250 token
  Memory chat ................. 600 token
  6 chunk dokumen RAG ........ 1.200 token
  Pertanyaan user .............. 15 token
                               ──────────
  TOTAL KIRIM:                 2.065 token  ← Anda bayar ini

User hanya mengetik 15 token, tapi Anda membayar 2.065 token.
Ini normal dan semua bisnis AI bekerja seperti ini.
```

---

## 3. Harga Token dari Berbagai Provider LLM

### Tabel Harga Lengkap (Juni 2026, per 1 Juta Token)

```
┌─────────────────────────────────┬────────────┬─────────────┬─────────────────┐
│ Model                           │ Input/1M   │ Output/1M   │ Keterangan      │
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│                       MURAH — Cocok untuk bisnis Anda                        │
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│ GPT-4o Mini ⭐ (Anda pakai)     │ $0.15      │ $0.60       │ REKOMENDASI #1  │
│ Gemini 2.5 Flash               │ $0.15      │ $0.60       │ REKOMENDASI #2  │
│ Gemini 2.0 Flash               │ $0.10      │ $0.40       │ Paling murah    │
│ Claude 3.5 Haiku               │ $0.80      │ $4.00       │ Murah untuk tier│
│ DeepSeek V3                    │ $0.27      │ $1.10       │ Alternatif murah│
│ Llama 3.3 70B (via OpenRouter) │ $0.10      │ $0.30       │ Open-source     │
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│                       MAHAL — Hanya untuk Enterprise/khusus                  │
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│ GPT-4o                         │ $2.50      │ $10.00      │ 17x lebih mahal │
│ GPT-4.1                        │ $2.00      │ $8.00       │ Baru, mahal     │
│ Claude 3.5 Sonnet              │ $3.00      │ $15.00      │ Sangat mahal    │
│ Claude Opus 4                  │ $15.00     │ $75.00      │ JANGAN PAKAI    │
│ Gemini 2.5 Pro                 │ $1.25      │ $10.00      │ Mahal           │
│ GPT-o1                         │ $15.00     │ $60.00      │ Reasoning, mahal│
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│                       EMBEDDING (untuk search dokumen)                       │
├─────────────────────────────────┼────────────┼─────────────┼─────────────────┤
│ text-embedding-3-small ⭐       │ $0.02      │ —           │ REKOMENDASI     │
│ text-embedding-3-large         │ $0.13      │ —           │ Lebih akurat    │
│ text-embedding-ada-002         │ $0.10      │ —           │ Model lama      │
└─────────────────────────────────┴────────────┴─────────────┴─────────────────┘
```

### Perbandingan Biaya per 1 Chat (2.000 input + 500 output)

```
┌─────────────────────────┬─────────────┬──────────────┬──────────────────────┐
│ Model                   │ Biaya/chat  │ Rp/chat      │ 500 chat/bulan       │
│                         │ (USD)       │ (kurs 16.000)│ (total biaya)        │
├─────────────────────────┼─────────────┼──────────────┼──────────────────────┤
│ GPT-4o Mini ⭐           │ $0.0006     │ Rp 9.6       │ Rp 4.800             │
│ Gemini 2.5 Flash        │ $0.0006     │ Rp 9.6       │ Rp 4.800             │
│ Gemini 2.0 Flash        │ $0.0004     │ Rp 6.4       │ Rp 3.200             │
│ DeepSeek V3             │ $0.00109    │ Rp 17.4      │ Rp 8.720             │
│ Claude 3.5 Haiku        │ $0.0036     │ Rp 57.6      │ Rp 28.800            │
│ ─── di atas garis aman ─┼─────────────┼──────────────┼──────────────────────┤
│ GPT-4o                  │ $0.01       │ Rp 160       │ Rp 80.000            │
│ Claude 3.5 Sonnet       │ $0.0135     │ Rp 216       │ Rp 108.000           │
│ Claude Opus 4           │ $0.0675     │ Rp 1.080     │ Rp 540.000 ← BONCOS │
└─────────────────────────┴─────────────┴──────────────┴──────────────────────┘

⚠️  Jika Anda pakai Claude Opus 4 untuk paket Starter (Rp 299.000):
    500 chat × Rp 1.080 = Rp 540.000 biaya API
    Revenue hanya Rp 299.000
    RUGI Rp 241.000 per pelanggan per bulan!

✅  Dengan GPT-4o Mini:
    500 chat × Rp 9.6 = Rp 4.800 biaya API
    Revenue Rp 299.000
    UNTUNG Rp 294.200 per pelanggan per bulan!
```

### Kesimpulan Pemilihan Model

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│  ATURAN EMAS PEMILIHAN MODEL:                           │
│                                                          │
│  Paket Starter & Professional:                          │
│  → WAJIB pakai GPT-4o Mini atau Gemini Flash            │
│  → Biaya Anda: Rp 10 per chat                           │
│  → Kualitas jawaban: sudah sangat bagus (90% kasus)     │
│                                                          │
│  Paket Enterprise (jika minta model premium):           │
│  → Boleh tawarkan GPT-4o atau Claude Sonnet             │
│  → TAPI harga plan harus di-markup sesuai               │
│  → Atau biarkan enterprise bawa API key sendiri (BYOK)  │
│                                                          │
│  JANGAN PERNAH:                                          │
│  → Pakai Claude Opus / GPT-o1 untuk plan murah          │
│  → Biarkan user bebas pilih model tanpa batas            │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 4. Simulasi Lengkap: 1 Chat di Sistem Anda = Berapa Token?

### Contoh Nyata dengan Model GPT-4o Mini Anda

Situasi: User sudah upload katalog produk sabun, lalu bertanya.

```
═══════════════════════════════════════════════════════════
  SIMULASI CHAT KE-15 DALAM SESI (ada memory sebelumnya)
═══════════════════════════════════════════════════════════

User mengetik: "Produk sabun cuci yang paling murah apa?"

─── STEP 1: Embedding Pertanyaan (untuk search dokumen) ──

  Pertanyaan diubah jadi vector angka:
  "Produk sabun cuci yang paling murah apa?" → [0.023, -0.041, 0.087, ...]

  Token terpakai: ~15 token
  Model: text-embedding-3-small
  Biaya: 15 token × $0.02/1M = $0.0000003 = Rp 0.0048
  (nyaris gratis)

─── STEP 2: Kirim ke LLM (chat completion) ────────────────

  Yang dikirim ke GPT-4o Mini:

  ┌─ SYSTEM PROMPT ────────────────────────────────────────┐
  │ "Anda adalah AI product sales assistant. Jawab         │
  │  berdasarkan konteks dokumen yang diberikan.           │
  │  Gunakan riwayat percakapan singkat hanya untuk        │
  │  memahami rujukan lanjutan seperti 'yang tadi',        │
  │  'produk itu', atau preferensi user. Jangan jadikan    │
  │  riwayat sebagai sumber fakta produk jika              │
  │  bertentangan dengan dokumen..."                       │
  │                                                        │
  │  Panjang: 649 karakter = ≈ 250 token                  │
  └────────────────────────────────────────────────────────┘

  ┌─ RIWAYAT CHAT / MEMORY ───────────────────────────────┐
  │ "Riwayat percakapan singkat:                           │
  │  1. User: ada produk apa saja?                         │
  │  2. AI: Kami memiliki 5 produk utama: Sabun Cuci...    │
  │  3. User: yang mana yang paling laris?                 │
  │  4. AI: Produk paling laris adalah Sabun Premium...    │
  │  5. User: ada diskon gak?                              │
  │  6. AI: Saat ini tersedia promo buy 2 get 1...         │
  │  7. User: ukuran yang tersedia?                        │
  │  8. AI: Tersedia dalam 3 ukuran: 250ml, 500ml, 1L..." │
  │                                                        │
  │  8 pesan × ~80 kata = ≈ 640 kata = ≈ 700 token       │
  └────────────────────────────────────────────────────────┘

  ┌─ KONTEKS DOKUMEN RAG (6 chunk terbaik) ───────────────┐
  │ "[Sumber 1] Katalog_Sabun_2026.pdf                     │
  │  Sabun Cuci Ekonomi 250ml - Rp 8.500. Formula hemat    │
  │  untuk kebutuhan sehari-hari. Tersedia dalam aroma     │
  │  lemon dan lavender...                                 │
  │                                                        │
  │  [Sumber 2] Katalog_Sabun_2026.pdf                     │
  │  Sabun Cuci Premium 500ml - Rp 25.000. Formula         │
  │  anti-bakteri dengan pH netral...                      │
  │                                                        │
  │  [Sumber 3] Daftar_Harga_Juni.xlsx                     │
  │  Kode: SCE-250, Nama: Sabun Ekonomi, Harga: 8.500...  │
  │                                                        │
  │  [Sumber 4-6] ... (chunk relevan lainnya)              │
  │                                                        │
  │  6 chunk × ~1.000 karakter = ≈ 1.500 token            │
  └────────────────────────────────────────────────────────┘

  ┌─ PERTANYAAN USER ─────────────────────────────────────┐
  │ "Pertanyaan terbaru:                                   │
  │  Produk sabun cuci yang paling murah apa?"             │
  │                                                        │
  │  ≈ 20 token                                            │
  └────────────────────────────────────────────────────────┘

  TOTAL INPUT TOKEN:
  ┌──────────────────────────┬─────────┐
  │ System prompt            │ 250     │
  │ Memory (8 pesan)         │ 700     │
  │ Konteks RAG (6 chunk)    │ 1.500   │
  │ Pertanyaan user          │ 20      │
  ├──────────────────────────┼─────────┤
  │ TOTAL INPUT              │ 2.470   │
  └──────────────────────────┴─────────┘

─── STEP 3: API Membalas ─────────────────────────────────

  ┌─ JAWABAN AI ──────────────────────────────────────────┐
  │ "Produk sabun cuci paling murah adalah **Sabun Cuci   │
  │  Ekonomi 250ml** dengan harga **Rp 8.500**.            │
  │                                                        │
  │  Detail produk:                                        │
  │  - **Ukuran**: 250ml                                   │
  │  - **Harga**: Rp 8.500                                 │
  │  - **Aroma**: Lemon dan Lavender                       │
  │  - **Formula**: Hemat untuk kebutuhan sehari-hari      │
  │                                                        │
  │  Jika Anda mencari ukuran lebih besar, tersedia juga   │
  │  varian 500ml seharga Rp 15.000."                      │
  │                                                        │
  │  ≈ 120 kata = ≈ 180 token                             │
  └────────────────────────────────────────────────────────┘

  TOTAL OUTPUT TOKEN: 180

═══════════════════════════════════════════════════════════
  TOTAL BIAYA 1 CHAT INI:
═══════════════════════════════════════════════════════════

  Embedding:  15 token × $0.02/1M    = $0.0000003
  Input:   2.470 token × $0.15/1M    = $0.0003705
  Output:    180 token × $0.60/1M    = $0.0001080
                                       ──────────
  TOTAL:                               $0.0004788

  Dalam Rupiah: $0.0004788 × 16.000 = Rp 7.66

  ┌───────────────────────────────────────────┐
  │  BIAYA ANDA UNTUK 1 CHAT INI:  Rp 7.66   │
  │                                            │
  │  User bayar (paket Starter):               │
  │  Rp 299.000 ÷ 500 chat = Rp 598 per chat │
  │                                            │
  │  UNTUNG ANDA PER CHAT: Rp 590.34          │
  │  MARGIN: 98.7%                             │
  └───────────────────────────────────────────┘
```

### Variasi Biaya per Chat (Tergantung Kompleksitas)

```
┌─────────────────────────────────┬────────┬────────┬───────────┐
│ Jenis Chat                      │ Input  │ Output │ Biaya (Rp)│
├─────────────────────────────────┼────────┼────────┼───────────┤
│ Pertanyaan singkat, jawab pendek│ 1.500  │ 100    │ Rp 4.6    │
│ ("harga produk X?")             │        │        │           │
├─────────────────────────────────┼────────┼────────┼───────────┤
│ Pertanyaan normal ⭐ (rata-rata) │ 2.000  │ 500    │ Rp 9.6    │
│ ("jelaskan perbedaan A dan B")  │        │        │           │
├─────────────────────────────────┼────────┼────────┼───────────┤
│ Pertanyaan kompleks             │ 3.000  │ 1.000  │ Rp 16.8   │
│ ("bandingkan semua produk")     │        │        │           │
├─────────────────────────────────┼────────┼────────┼───────────┤
│ Inventory/list semua            │ 5.000  │ 2.000  │ Rp 31.2   │
│ ("list semua API endpoint")     │        │        │           │
├─────────────────────────────────┼────────┼────────┼───────────┤
│ WORST CASE (memory penuh,      │ 6.000  │ 3.000  │ Rp 43.2   │
│  semua chunk, jawaban panjang)  │        │        │           │
└─────────────────────────────────┴────────┴────────┴───────────┘

Bahkan worst case (Rp 43) masih SANGAT jauh dari harga jual (Rp 598/chat).
```

---

## 5. Sistem Credit yang Dipakai Bisnis AI di Seluruh Dunia

### Konsep Umum: Abstraksi Token → Credit/Chat/Message

Hampir semua bisnis AI **menyembunyikan kompleksitas token** dari end user. User
tidak mau tahu soal token — mereka mau tahu "berapa kali saya bisa chat".

```
┌──────────────────────────────────────────────────────────────┐
│                                                               │
│  CARA BISNIS AI MENJUAL:                                     │
│                                                               │
│  ┌─────────────────┐      ┌──────────────────┐               │
│  │ YANG USER LIHAT │      │ YANG SEBENARNYA  │               │
│  │ (sederhana)     │      │ TERJADI (rumit)  │               │
│  ├─────────────────┤      ├──────────────────┤               │
│  │ "500 chat"      │  =   │ ~1.25 juta token │               │
│  │ "100 credits"   │  =   │ ~250.000 token   │               │
│  │ "1.000 messages"│  =   │ ~2.5 juta token  │               │
│  │ "50 queries"    │  =   │ ~125.000 token   │               │
│  └─────────────────┘      └──────────────────┘               │
│                                                               │
│  User beli "500 chat" — simpel, mudah dimengerti.            │
│  Di belakang, 1 chat = ~2.500 token yang Anda bayar.         │
│  User tidak perlu tahu. Anda yang atur.                       │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### Contoh Nyata dari Kompetitor

```
CHATBASE ($19/bulan):
  "40 message credits/bulan"
  Di belakang: 40 × ~2.500 token = ~100.000 token
  Biaya API mereka: ~$0.025
  Revenue: $19
  Margin: 99.9%

CUSTOMGPT ($49/bulan):
  "500 GPT-4o mini queries/bulan"
  Di belakang: 500 × ~2.500 token = ~1.25 juta token
  Biaya API mereka: ~$0.30
  Revenue: $49
  Margin: 99.4%

BOTPRESS (Free tier):
  "5.000 incoming messages + 100 AI tokens"
  (Ya, mereka benar-benar SUPER ketat. AI cuma 100 token gratis.)

ANDA (Rp 299.000/bulan):
  "500 chat/bulan"
  Di belakang: 500 × ~2.500 token = ~1.25 juta token
  Biaya API Anda: ~Rp 4.800
  Revenue: Rp 299.000
  Margin: 98.4%
```

### Tiga Model Pricing yang Dipakai Industri

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  MODEL 1: Per Chat / Per Message ⭐ (Anda pakai ini)        │
│  ─────────────────────────────────                           │
│  "500 chat per bulan"                                        │
│  + Mudah dipahami user                                       │
│  + Mudah dihitung profit (1 chat = biaya tetap)              │
│  - Biaya per chat bisa bervariasi (chat kompleks lebih mahal)│
│  Dipakai oleh: Chatbase, CustomGPT, Anda                    │
│                                                              │
│                                                              │
│  MODEL 2: Per Credit / Per Unit                              │
│  ─────────────────────────────                               │
│  "1.000 credits per bulan"                                   │
│  Chat sederhana = 1 credit, chat kompleks = 3 credit         │
│  + Lebih adil (kompleksitas = biaya lebih)                   │
│  - Lebih membingungkan untuk user                            │
│  Dipakai oleh: Jasper AI, Copy.ai                            │
│                                                              │
│                                                              │
│  MODEL 3: Per Token (langsung)                               │
│  ────────────────────────────                                │
│  "2 juta token per bulan"                                    │
│  + Paling transparan dan adil                                │
│  - User TIDAK MENGERTI apa itu token                         │
│  - Membuat bingung dan takut beli                            │
│  Dipakai oleh: OpenAI langsung, beberapa platform developer  │
│                                                              │
│                                                              │
│  REKOMENDASI UNTUK ANDA:                                     │
│  ─────────────────────────                                   │
│  Gunakan MODEL 1 (per chat) + safety net token cap.          │
│  User lihat "500 chat" — simpel.                             │
│  Di belakang, Anda juga pasang batas 2 juta token            │
│  untuk jaga-jaga jika ada chat yang sangat boros.            │
│                                                              │
│  Dua lapis proteksi:                                         │
│  Layer 1: Batas chat (mudah dipahami user)                   │
│  Layer 2: Batas token (safety net, user tidak lihat)         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Quota Guard — Tameng Profit Anda

### Apa Itu Quota Guard?

Quota Guard adalah **penjaga gerbang** yang berdiri di antara user dan API.
Sebelum setiap operasi yang memakan token, dia mengecek: "Masih boleh tidak?"

```
TANPA QUOTA GUARD:
──────────────────
User chat → Langsung panggil API → Token terpakai → Anda bayar
User chat → Langsung panggil API → Token terpakai → Anda bayar
User chat → Langsung panggil API → Token terpakai → Anda bayar
(100x, 1.000x, 10.000x — tidak ada batas)
→ 💀 Biaya API Anda membengkak tanpa kendali


DENGAN QUOTA GUARD:
───────────────────
User chat → Cek kuota ✅ → Panggil API → Token terpakai → Anda bayar
User chat → Cek kuota ✅ → Panggil API → Token terpakai → Anda bayar
...
User chat → Cek kuota ✅ → Chat ke-499 → Anda bayar
User chat → Cek kuota ✅ → Chat ke-500 → Anda bayar (terakhir)
User chat → Cek kuota ❌ → "KUOTA HABIS" → API TIDAK dipanggil
User chat → Cek kuota ❌ → "KUOTA HABIS" → API TIDAK dipanggil
→ 💰 Biaya Anda terkontrol. Sudah tahu persis berapa maxnya.
```

### Kenapa Quota Guard WAJIB?

```
Tanpa Quota Guard, skenario terburuk:

  1 user paket Starter (Rp 299.000)
  Dia bikin bot/script otomatis yang chat 50.000x sebulan

  50.000 chat × Rp 10/chat = Rp 500.000 biaya API
  Revenue dari user ini: Rp 299.000

  ANDA RUGI Rp 201.000 dari 1 USER SAJA.

  Kalau ada 10 user yang abuse? RUGI Rp 2.010.000/bulan.

Dengan Quota Guard:
  User ke-501 → "Kuota habis" → API tidak dipanggil
  Biaya Anda: maksimal 500 × Rp 10 = Rp 5.000
  SELALU untung Rp 294.000 dari user ini.
```

### Manfaat Quota Guard Secara Lengkap

```
┌──────────────────────────────────────────────────────────┐
│                                                           │
│  MANFAAT QUOTA GUARD:                                    │
│                                                           │
│  1. PROTEKSI PROFIT                                      │
│     Biaya API per user PASTI di bawah harga plan         │
│     Anda TIDAK MUNGKIN rugi per pelanggan                │
│                                                           │
│  2. PREDIKTABILITAS                                      │
│     Anda tahu PERSIS berapa max pengeluaran per user     │
│     Starter: max Rp 5.000 API cost                       │
│     Professional: max Rp 30.000 API cost                 │
│     Enterprise: max Rp 200.000 API cost                  │
│                                                           │
│  3. PENCEGAHAN ABUSE                                     │
│     Bot/script otomatis tidak bisa habiskan budget Anda  │
│     User iseng tidak bisa spam tak terbatas              │
│                                                           │
│  4. UPSELL TRIGGER                                       │
│     "Kuota habis" = kesempatan jualan upgrade!           │
│     "Upgrade ke Professional untuk 3.000 chat/bulan"     │
│                                                           │
│  5. FAIR USAGE                                           │
│     User yang pakai banyak bayar lebih                   │
│     User yang pakai sedikit bayar murah                  │
│     Adil untuk semua pihak                               │
│                                                           │
│  6. BUDGET PLANNING                                      │
│     Anda bisa hitung: "Jika punya 100 pelanggan Starter, │
│     max API cost saya per bulan = 100 × Rp 5.000        │
│     = Rp 500.000. PASTI untung."                         │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## 7. Kenapa Harus Pakai Pricing Tier?

### Alasan #1: Menyaring Tingkat Penggunaan

```
Tanpa tier (harga flat Rp 500.000 untuk semua):
  User A pakai 50 chat/bulan → terlalu mahal buat dia → tidak jadi beli
  User B pakai 500 chat/bulan → pas
  User C pakai 5.000 chat/bulan → terlalu murah → Anda rugi

Dengan tier:
  User A → Starter Rp 299.000 (500 chat) → cocok, dia beli
  User B → Professional Rp 799.000 (3.000 chat) → cocok, dia beli
  User C → Enterprise Rp 2.499.000 (20.000 chat) → cocok, dia beli
```

### Alasan #2: Profit Margin Terjaga di Setiap Level

```
┌──────────────┬───────────┬──────────────────┬──────────────┬────────┐
│ Paket        │ Revenue   │ Max biaya API    │ Min profit   │ Margin │
│              │           │ (jika full kuota)│              │        │
├──────────────┼───────────┼──────────────────┼──────────────┼────────┤
│ Starter      │ 299.000   │ 500×Rp10 = 5.000 │ 294.000     │ 98.3%  │
│ Professional │ 799.000   │ 3000×Rp10= 30.000│ 769.000     │ 96.2%  │
│ Enterprise   │ 2.499.000 │ 20000×Rp10=200.000│ 2.299.000  │ 92.0%  │
└──────────────┴───────────┴──────────────────┴──────────────┴────────┘

Pada SEMUA tier, bahkan jika user memakai 100% kuota,
margin Anda TIDAK PERNAH di bawah 92%.
```

### Alasan #3: Upsell Path

```
User mulai di Starter → "Kuota habis!" → Upgrade ke Professional → Revenue naik 2.7x
User di Professional → "Butuh API access" → Upgrade ke Enterprise → Revenue naik 3.1x

Tier adalah tangga pendapatan — user naik = revenue Anda naik.
```

---

## 8. Cara Mengendalikan Pemakaian Token User

### 8 Layer Proteksi (dari yang paling depan sampai paling belakang)

```
USER REQUEST MASUK
        │
        ▼
┌─ LAYER 1: RATE LIMIT ──────────────────────────────────────┐
│  Max 30 request per menit per user                          │
│  Fungsi: Cegah spam / bot / DDoS                            │
│  Jika gagal: HTTP 429 "Terlalu banyak request"              │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 2: CHAT CAP ───────────────────────────────────────┐
│  Max 500 / 3.000 / 20.000 chat per bulan sesuai plan       │
│  Fungsi: Batas utama yang user lihat dan pahami             │
│  Jika gagal: "Kuota chat habis. Upgrade plan."              │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 3: TOKEN CAP (hidden, user tidak lihat) ──────────┐
│  Max 2jt / 15jt / 100jt token per bulan                    │
│  Fungsi: Safety net jika ada chat yang sangat boros token   │
│  Jika gagal: "Kuota tercapai, hubungi support."             │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 4: DOCUMENT CAP ──────────────────────────────────┐
│  Max 5 / 25 / unlimited dokumen per session                │
│  Fungsi: Batasi biaya embedding & OCR                      │
│  Jika gagal: "Batas dokumen tercapai."                      │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 5: SESSION CAP ──────────────────────────────────┐
│  Max 3 / 15 / unlimited session per user                  │
│  Fungsi: Batasi scope penggunaan                          │
│  Jika gagal: "Batas session tercapai."                     │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 6: FILE SIZE CAP ────────────────────────────────┐
│  Max 10MB / 20MB / 50MB per file                         │
│  Fungsi: Batasi biaya parsing & embedding dokumen besar  │
│  Jika gagal: "File terlalu besar."                        │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 7: DAILY SPEND CAP (global) ────────────────────┐
│  Jika total biaya API hari ini > Rp 300.000              │
│  Fungsi: Emergency brake — cegah anomali/serangan        │
│  Jika gagal: Pause semua AI ops sampai besok             │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
┌─ LAYER 8: MONTHLY BUDGET ALERT (global) ───────────────┐
│  Alert di 80% budget. Full stop di 100%.                 │
│  Fungsi: Anda TAHU sebelum budget habis                  │
│  Jika gagal: Kirim notifikasi ke Anda + pause            │
└────────────────────────────────────────────────────┬────────┘
                                                     │ ✅
                                                     ▼
                                            PROSES CHAT
                                           (panggil API)
```

### Cara Kerja Double-Cap (Chat + Token)

```
Kenapa perlu DUA batas (chat + token)?

MASALAH JIKA HANYA BATAS CHAT:
  User chat 500x tapi setiap chat super panjang & kompleks
  = 500 × 6.000 token = 3 juta token (padahal cap harusnya 2 juta)
  = Biaya API: Rp 12.000 (bukan Rp 5.000)
  Masih untung, tapi lebih boros dari prediksi.

SOLUSI DOUBLE-CAP:
  Batas chat: 500 ← yang user lihat
  Batas token: 2 juta ← safety net tersembunyi

  Skenario normal:
    500 chat × 2.500 token rata-rata = 1.25 juta token ← di bawah cap
    ✅ Aman

  Skenario boros:
    Chat ke-400 sudah habiskan 2 juta token (karena chat sangat panjang)
    ⛔ Token cap tercapai duluan (sebelum 500 chat habis)
    → Blokir, meskipun masih ada sisa 100 chat
    → Anda tetap aman

  Skenario hemat:
    500 chat tapi rata-rata pendek, total hanya 800.000 token
    ⛔ Chat cap tercapai duluan (token masih sisa banyak)
    → Blokir di 500 chat
    → Anda bahkan lebih untung
```

---

## 9. Tabel Hitung Cepat: Pengeluaran vs Pendapatan

### 9.1 Per 1 Pelanggan — Semua Skenario

```
═══════════════════════════════════════════════════════════
  PAKET STARTER (Rp 299.000/bulan, 500 chat, 2 juta token)
═══════════════════════════════════════════════════════════

  ┌─────────────────────┬──────────────┬──────────────┬──────────────┐
  │ Skenario            │ Chat terpakai│ Biaya API    │ PROFIT Anda  │
  ├─────────────────────┼──────────────┼──────────────┼──────────────┤
  │ Jarang pakai        │ 50 chat      │ Rp 500       │ Rp 298.500   │
  │ Biasa               │ 200 chat     │ Rp 2.000     │ Rp 297.000   │
  │ Aktif               │ 400 chat     │ Rp 4.000     │ Rp 295.000   │
  │ MAX (semua terpakai)│ 500 chat     │ Rp 5.000     │ Rp 294.000   │
  │ WORST CASE (boros)  │ 350 chat*    │ Rp 7.000     │ Rp 292.000   │
  └─────────────────────┴──────────────┴──────────────┴──────────────┘
  * diblokir token cap sebelum 500 chat karena chat-nya sangat panjang

  MINIMUM PROFIT PER USER STARTER: Rp 292.000 (97.6%)


═══════════════════════════════════════════════════════════
  PAKET PROFESSIONAL (Rp 799.000/bulan, 3.000 chat, 15 juta token)
═══════════════════════════════════════════════════════════

  ┌─────────────────────┬──────────────┬──────────────┬──────────────┐
  │ Skenario            │ Chat terpakai│ Biaya API    │ PROFIT Anda  │
  ├─────────────────────┼──────────────┼──────────────┼──────────────┤
  │ Jarang pakai        │ 300 chat     │ Rp 3.000     │ Rp 796.000   │
  │ Biasa               │ 1.000 chat   │ Rp 10.000    │ Rp 789.000   │
  │ Aktif               │ 2.500 chat   │ Rp 25.000    │ Rp 774.000   │
  │ MAX (semua terpakai)│ 3.000 chat   │ Rp 30.000    │ Rp 769.000   │
  │ WORST CASE (boros)  │ 2.000 chat*  │ Rp 42.000    │ Rp 757.000   │
  └─────────────────────┴──────────────┴──────────────┴──────────────┘

  MINIMUM PROFIT PER USER PRO: Rp 757.000 (94.7%)


═══════════════════════════════════════════════════════════
  PAKET ENTERPRISE (Rp 2.499.000/bulan, 20.000 chat, 100 juta token)
═══════════════════════════════════════════════════════════

  ┌─────────────────────┬──────────────┬──────────────┬──────────────┐
  │ Skenario            │ Chat terpakai│ Biaya API    │ PROFIT Anda  │
  ├─────────────────────┼──────────────┼──────────────┼──────────────┤
  │ Jarang pakai        │ 2.000 chat   │ Rp 20.000    │ Rp 2.479.000 │
  │ Biasa               │ 8.000 chat   │ Rp 80.000    │ Rp 2.419.000 │
  │ Aktif               │ 15.000 chat  │ Rp 150.000   │ Rp 2.349.000 │
  │ MAX (semua terpakai)│ 20.000 chat  │ Rp 200.000   │ Rp 2.299.000 │
  │ WORST CASE (boros)  │ 15.000 chat* │ Rp 280.000   │ Rp 2.219.000 │
  └─────────────────────┴──────────────┴──────────────┴──────────────┘

  MINIMUM PROFIT PER USER ENTERPRISE: Rp 2.219.000 (88.8%)
```

### 9.2 Gabungan — Proyeksi Bulanan dengan Banyak Pelanggan

```
═══════════════════════════════════════════════════════════
  SKENARIO: 50 pelanggan (30 Starter + 15 Pro + 5 Enterprise)
═══════════════════════════════════════════════════════════

  Revenue:
  30 × Rp 299.000  = Rp  8.970.000
  15 × Rp 799.000  = Rp 11.985.000
   5 × Rp 2.499.000= Rp 12.495.000
                      ──────────────
  Total Revenue:      Rp 33.450.000/bulan

  Max Pengeluaran (jika SEMUA user pakai full kuota):
  30 × Rp 5.000   = Rp   150.000
  15 × Rp 30.000  = Rp   450.000
   5 × Rp 200.000 = Rp 1.000.000
  Server & infra   = Rp 1.525.000
                      ──────────────
  Total Max Cost:     Rp 3.125.000/bulan

  ┌─────────────────────────────────────────────┐
  │                                              │
  │  MINIMUM PROFIT (worst case, semua full):   │
  │  Rp 33.450.000 - Rp 3.125.000              │
  │  = Rp 30.325.000/bulan                      │
  │                                              │
  │  MARGIN: 90.7%                               │
  │                                              │
  │  Realita: kebanyakan user tidak pakai full,  │
  │  jadi profit sebenarnya lebih tinggi         │
  │  (~95% margin di kondisi normal).            │
  │                                              │
  └─────────────────────────────────────────────┘
```

### 9.3 Berapa Max Pengeluaran API Anda per Bulan?

```
┌──────────────────────────────────────────────────────────┐
│                                                           │
│  FORMULA MENGHITUNG MAX API COST:                        │
│                                                           │
│  Max API Cost =                                          │
│    (Jumlah user Starter × Rp 5.000)                      │
│  + (Jumlah user Pro × Rp 30.000)                         │
│  + (Jumlah user Enterprise × Rp 200.000)                 │
│                                                           │
│  Contoh:                                                  │
│  100 Starter + 50 Pro + 10 Enterprise                    │
│  = (100 × 5.000) + (50 × 30.000) + (10 × 200.000)       │
│  = 500.000 + 1.500.000 + 2.000.000                       │
│  = Rp 4.000.000 MAX API cost per bulan                   │
│                                                           │
│  Revenue: (100×299K) + (50×799K) + (10×2.499K)           │
│  = 29.9M + 39.95M + 24.99M = Rp 94.840.000              │
│                                                           │
│  PROFIT MINIMUM: Rp 94.840.000 - Rp 4.000.000           │
│                  - Rp 2.525.000 (server)                 │
│                  = Rp 88.315.000/bulan                    │
│                                                           │
│  Anda SELALU tahu persis berapa max pengeluaran.         │
│  Tidak ada kejutan. Tidak ada boncos.                    │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## 10. Skenario Terburuk & Cara Mengatasinya

### Skenario 1: User Buat Bot Otomatis

```
Masalah: User bikin script yang chat otomatis 1000x per jam

Proteksi:
  Layer 1 — Rate limit: max 30/menit → bot kena throttle
  Layer 2 — Chat cap: max 500/bulan → habis dalam 17 menit
  Layer 3 — Token cap: max 2 juta → habis bahkan lebih cepat

  Setelah itu: API TIDAK dipanggil. Anda TIDAK bayar.
  Max kerugian: Rp 5.000 (500 chat × Rp 10)
```

### Skenario 2: User Upload PDF 500 Halaman

```
Masalah: PDF raksasa = banyak chunk = banyak embedding token

Proteksi:
  Layer 6 — File size cap: max 10MB (Starter)
  Layer 4 — Document cap: max 5 dokumen per session

  Biaya embedding 1 dokumen besar (~100 chunk):
  100 × 300 token × $0.02/1M = $0.0006 = Rp 9.6

  Masih sangat murah. Tapi kita batasi agar tidak kebanyakan.
  Max biaya embedding: 5 dokumen × Rp 10 = Rp 50 per session.
  Jauh dari masalah.
```

### Skenario 3: User Pakai OCR Vision (Mahal!)

```
Masalah: OCR pakai model vision (Gemini Flash) = lebih mahal dari chat

Biaya OCR per dokumen (3 halaman):
  3 gambar × ~5.000 token input + ~2.000 token output
  = 15.000 input + 6.000 output
  = $0.00225 + $0.0036 = $0.00585
  = Rp 93.6 per dokumen

Proteksi:
  - OCR hanya tersedia di paket Professional & Enterprise
  - Starter TIDAK bisa pakai OCR (aman)
  - Document cap tetap berlaku
  - Max biaya OCR (Pro, 25 dokumen): 25 × Rp 94 = Rp 2.350
  Masih sangat terjangkau.
```

### Skenario 4: Kurs Dollar Naik Drastis

```
Masalah: Kurs naik dari Rp 16.000 ke Rp 20.000 per USD

Dampak:
  Biaya per chat naik dari Rp 10 ke Rp 12.5
  500 chat naik dari Rp 5.000 ke Rp 6.250

Solusi:
  Masih SANGAT jauh dari harga plan Rp 299.000
  Margin turun dari 98.3% ke 97.9% — nyaris tidak terasa
  Kurs harus Rp 500.000/USD agar Anda boncos (tidak mungkin)
```

### Skenario 5: OpenAI Naikkan Harga 10x

```
Masalah: GPT-4o Mini naik dari $0.15 ke $1.50 per 1M token

Dampak:
  Biaya per chat naik dari Rp 10 ke Rp 100
  500 chat naik dari Rp 5.000 ke Rp 50.000

Solusi:
  1. Masih untung! Rp 299.000 - Rp 50.000 = Rp 249.000 (83% margin)
  2. Pindah ke Gemini Flash atau model open-source yang lebih murah
  3. Sistem Anda sudah punya provider abstraction — tinggal ganti model
```

---

## 11. Ringkasan Akhir — Cheatsheet Bisnis AI

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║  CHEATSHEET EKONOMI AI UNTUK BISNIS ANDA                    ║
║                                                              ║
║  ① TOKEN = potongan kata. 1 kata ≈ 1.5 token (Indonesia)    ║
║                                                              ║
║  ② SETIAP CHAT = ~2.500 token (2.000 input + 500 output)    ║
║                                                              ║
║  ③ BIAYA PER CHAT (GPT-4o Mini) = Rp 10                     ║
║                                                              ║
║  ④ HARGA JUAL PER CHAT (Starter) = Rp 598                   ║
║                                                              ║
║  ⑤ MARKUP = 60x lipat. MARGIN = 98%                         ║
║                                                              ║
║  ⑥ QUOTA GUARD = penjaga agar user tidak pakai melebihi     ║
║    batas plan. Jika kuota habis → API tidak dipanggil →      ║
║    Anda tidak bayar apa-apa.                                 ║
║                                                              ║
║  ⑦ DOUBLE CAP = batas chat + batas token (safety net).      ║
║    Mana yang tercapai duluan, itu yang berlaku.              ║
║                                                              ║
║  ⑧ PRICING TIER = tangga pendapatan. User naik tier =       ║
║    revenue naik. Semua tier dijamin untung.                  ║
║                                                              ║
║  ⑨ MODEL MURAH = GPT-4o Mini atau Gemini Flash.             ║
║    JANGAN pakai model mahal untuk paket murah.               ║
║                                                              ║
║  ⑩ MAX PENGELUARAN Anda bisa dihitung PERSIS:               ║
║    (jumlah user × max API cost per tier) + biaya server      ║
║    Tidak ada kejutan. Tidak ada boncos.                       ║
║                                                              ║
║  ⑪ REALITA: kebanyakan user hanya pakai 30-50% kuota.       ║
║    Profit Anda sebenarnya LEBIH TINGGI dari worst case.      ║
║                                                              ║
║  ⑫ BAHKAN JIKA semua user pakai 100% kuota, Anda tetap      ║
║    untung minimal 88-98% tergantung tier.                    ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

  SATU KALIMAT:
  "Selama Quota Guard aktif dan Anda pakai model murah,
   bisnis ini PASTI untung. Titik."
```

---

## Lampiran: Tool Cek Token

Jika Anda ingin mengecek berapa token suatu teks, gunakan tool gratis ini:

- **OpenAI Tokenizer**: https://platform.openai.com/tokenizer
  Paste teks apa saja → langsung terlihat berapa tokennya.

- **Token Usage API Response**:
  Sistem Anda sudah mencatat token di setiap respons API.
  Cek di tabel `token_usage_logs` — kolom `input_tokens`, `output_tokens`, `total_tokens`.

- **Endpoint Usage Trends**:
  Anda sudah punya endpoint `GET /api/usage/tokens/trends` yang menampilkan
  tren pemakaian token per hari/bulan. Gunakan ini untuk monitor spending.
