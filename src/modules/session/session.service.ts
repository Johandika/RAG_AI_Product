import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { and, desc, eq, lt, or } from "drizzle-orm";

import { db } from "../../infrastructure/database/client.js";
import { chatMessages, sessions } from "../../infrastructure/database/schema.js";
import { LocalFileStorage } from "../../infrastructure/files/local-file-storage.js";
import type { ChatMemoryMessage } from "../../domain/types.js";
import type { CreateSessionInput, ListChatMessagesQuery, UpdateSessionInput } from "./session.schemas.js";

@Injectable()
export class SessionService {
  constructor(
    @Inject(LocalFileStorage) private readonly fileStorage: LocalFileStorage,
  ) {}

  async create(input: CreateSessionInput) {
    const [session] = await db
      .insert(sessions)
      .values({
        name: input.name,
        description: input.description ?? null,
      })
      .returning();

    return session;
  }

  async list() {
    return db.select().from(sessions).orderBy(desc(sessions.createdAt));
  }

  async getById(sessionId: string) {
    const [session] = await db.select().from(sessions).where(eq(sessions.id, sessionId)).limit(1);
    return session ?? null;
  }

  async update(sessionId: string, input: UpdateSessionInput) {
    const [session] = await db
      .update(sessions)
      .set({
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description ?? null } : {}),
      })
      .where(eq(sessions.id, sessionId))
      .returning();

    return session ?? null;
  }

  async addChatMessage(input: {
    sessionId: string;
    role: "user" | "assistant";
    content: string;
    citations?: Array<Record<string, unknown>>;
    outOfContext?: boolean;
  }) {
    const [message] = await db
      .insert(chatMessages)
      .values({
        sessionId: input.sessionId,
        role: input.role,
        content: input.content,
        citations: input.citations ?? [],
        outOfContext: input.outOfContext ?? false,
      })
      .returning();

    return message;
  }

  async listChatMessages(sessionId: string, query: ListChatMessagesQuery) {
    const whereClauses = [eq(chatMessages.sessionId, sessionId)];

    if (query.before) {
      const [cursor] = await db
        .select({
          id: chatMessages.id,
          createdAt: chatMessages.createdAt,
        })
        .from(chatMessages)
        .where(and(eq(chatMessages.sessionId, sessionId), eq(chatMessages.id, query.before)))
        .limit(1);

      if (!cursor) {
        return {
          items: [],
          pageInfo: {
            limit: query.limit,
            nextCursor: null,
            hasMore: false,
          },
        };
      }

      whereClauses.push(
        or(
          lt(chatMessages.createdAt, cursor.createdAt),
          and(eq(chatMessages.createdAt, cursor.createdAt), lt(chatMessages.id, cursor.id)),
        )!,
      );
    }

    const rows = await db
      .select()
      .from(chatMessages)
      .where(and(...whereClauses))
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(query.limit + 1);

    const hasMore = rows.length > query.limit;
    const items = rows.slice(0, query.limit).reverse();
    const nextCursor = hasMore ? items[0]?.id ?? null : null;

    return {
      items,
      pageInfo: {
        limit: query.limit,
        nextCursor,
        hasMore,
      },
    };
  }

  async listRecentChatMessages(
    sessionId: string,
    limit: number,
  ): Promise<ChatMemoryMessage[]> {
    if (limit <= 0) {
      return [];
    }

    const rows = await db
      .select({
        role: chatMessages.role,
        content: chatMessages.content,
      })
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(limit);

    return rows.reverse().map((row) => ({
      role: row.role as "user" | "assistant",
      content: row.content,
    }));
  }

  async deleteChatMessages(sessionId: string) {
    const deletedMessages = await db
      .delete(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .returning({ id: chatMessages.id });

    return {
      deletedCount: deletedMessages.length,
    };
  }

  async delete(sessionId: string) {
    const session = await this.getById(sessionId);
    if (!session) {
      return null;
    }

    const [deletedSession] = await db
      .delete(sessions)
      .where(eq(sessions.id, sessionId))
      .returning();

    if (!deletedSession) {
      throw new InternalServerErrorException("Failed to delete session");
    }

    await this.fileStorage.deleteSessionDirectory(sessionId);

    return deletedSession;
  }
}
