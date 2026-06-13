import {
  customType,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { env } from "../../config/env.js";

const vector = customType<{ data: string; driverData: string }>({
  dataType() {
    return `vector(${env.EMBEDDING_DIMENSIONS})`;
  },
});

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 160 }).notNull(),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    sessionNameIdx: index("sessions_name_idx").on(table.name),
  }),
);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    productCode: varchar("product_code", { length: 120 }),
    originalName: varchar("original_name", { length: 255 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    storagePath: text("storage_path").notNull(),
    byteSize: integer("byte_size").notNull(),
    status: varchar("status", { length: 32 }).notNull().default("processing"),
    extractionMetadata: jsonb("extraction_metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    sessionDocIdx: index("documents_session_idx").on(table.sessionId),
  }),
);

export const documentChunks = pgTable(
  "document_chunks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    sourceLabel: varchar("source_label", { length: 255 }).notNull(),
    pageNumber: integer("page_number"),
    embedding: vector("embedding").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    documentChunkUnique: uniqueIndex("document_chunks_document_chunk_idx").on(
      table.documentId,
      table.chunkIndex,
    ),
    sessionChunkIdx: index("document_chunks_session_idx").on(table.sessionId),
    embeddingIvfflatIdx: index("document_chunks_embedding_idx")
      .using("ivfflat", sql`${table.embedding} vector_cosine_ops`)
      .with({ lists: 100 }),
  }),
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 24 }).notNull(),
    content: text("content").notNull(),
    citations: jsonb("citations").$type<Array<Record<string, unknown>>>().default(sql`'[]'::jsonb`),
    outOfContext: boolean("out_of_context").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    sessionMessageIdx: index("chat_messages_session_idx").on(table.sessionId, table.createdAt),
  }),
);

export const tokenUsageLogs = pgTable(
  "token_usage_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: uuid("session_id").references(() => sessions.id, { onDelete: "set null" }),
    documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
    providerType: varchar("provider_type", { length: 24 }).notNull(),
    operation: varchar("operation", { length: 64 }).notNull(),
    model: varchar("model", { length: 160 }).notNull(),
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull().default(0),
    totalTokens: integer("total_tokens").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    usageCreatedAtIdx: index("token_usage_logs_created_at_idx").on(table.createdAt),
    usageSessionIdx: index("token_usage_logs_session_idx").on(table.sessionId, table.createdAt),
    usageProviderIdx: index("token_usage_logs_provider_idx").on(table.providerType, table.createdAt),
  }),
);

export const vectorExtensionSql = sql`CREATE EXTENSION IF NOT EXISTS vector;`;
export const sessionsUpdateTriggerSql = sql`
  CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;
`;
export const sessionsTriggerSql = sql`
  DROP TRIGGER IF EXISTS sessions_set_updated_at ON sessions;
  CREATE TRIGGER sessions_set_updated_at
  BEFORE UPDATE ON sessions
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
`;
export const documentsTriggerSql = sql`
  DROP TRIGGER IF EXISTS documents_set_updated_at ON documents;
  CREATE TRIGGER documents_set_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
`;
