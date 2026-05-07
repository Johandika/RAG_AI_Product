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
- `DELETE /api/sessions/:sessionId`
- `GET /api/sessions/:sessionId/documents`
- `POST /api/sessions/:sessionId/documents`
- `DELETE /api/sessions/:sessionId/documents/:documentId`
- `DELETE /api/sessions/:sessionId/documents`
- `POST /api/sessions/:sessionId/chat`
- `GET /api/usage/tokens/trends`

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
