# Sales AI PMI

Backend NestJS untuk product sales assistant berbasis RAG dengan knowledge per session.

## Stack

- NestJS
- TypeScript
- Drizzle ORM
- PostgreSQL + pgvector
- Zod
- Local file storage
- OpenAI-compatible API provider

## Fitur Fondasi

- Multi-session knowledge base
- Upload PDF dan DOCX per session
- Parsing dokumen, chunking, embedding, dan simpan ke pgvector
- Chat hanya memakai konteks dari session aktif
- Fallback saat konteks tidak ditemukan
- Citation metadata pada jawaban

## Endpoint

- `POST /api/sessions`
- `GET /api/sessions`
- `GET /api/sessions/:sessionId`
- `PATCH /api/sessions/:sessionId`
- `DELETE /api/sessions/:sessionId`
- `GET /api/sessions/:sessionId/documents`
- `GET /api/sessions/:sessionId/documents/:documentId`
- `POST /api/sessions/:sessionId/documents`
- `DELETE /api/sessions/:sessionId/documents/:documentId`
- `DELETE /api/sessions/:sessionId/documents`
- `POST /api/sessions/:sessionId/chat`
- `GET /api/sessions/:sessionId/chat/messages?limit=50&before=:messageId`
- `DELETE /api/sessions/:sessionId/chat/messages`
- `GET /api/usage/tokens/trends`
- `GET|POST /api/auth/*`

## Login Google

Backend memakai Better Auth self-hosted dengan PostgreSQL.

1. Buat OAuth Client ID tipe Web di Google Cloud Console.
2. Tambahkan authorized JavaScript origin: `http://localhost:5173`.
3. Tambahkan authorized redirect URI: `http://localhost:3001/api/auth/callback/google`.
4. Isi `BETTER_AUTH_SECRET` dengan random secret panjang minimal 32 karakter.
5. Isi `BETTER_AUTH_URL`, `APP_ORIGIN`, `GOOGLE_CLIENT_ID`, dan `GOOGLE_CLIENT_SECRET`.
6. Jalankan migration `drizzle/0003_better_auth.sql`.

Better Auth akan menyimpan user, account OAuth, session, dan verification token di database aplikasi.

## Setup Singkat

1. Salin `.env.example` menjadi `.env`
2. Isi `DATABASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, dan `EMBEDDING_MODEL`
3. Jalankan database pgvector dengan `docker compose -f docker-compose.pgvector.yml up -d`
4. Install dependency dengan `npm install`
5. Apply schema awal dari `drizzle/0000_initial.sql`
6. Jalankan server dengan `npm run dev`

## Catatan

- Saat ini file disimpan di local storage pada folder `storage/`
- Embedding provider dan chat provider dibuat abstrak supaya nanti mudah diganti ke OpenRouter, DeepSeek, atau provider kompatibel lain
- Container PostgreSQL lama kamu di port `5432` tidak memiliki extension `pgvector`, jadi project ini disiapkan memakai container khusus di port `5433`
