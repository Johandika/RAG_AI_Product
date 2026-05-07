import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";

import { db } from "../../infrastructure/database/client.js";
import { chatMessages, sessions } from "../../infrastructure/database/schema.js";
import { LocalFileStorage } from "../../infrastructure/files/local-file-storage.js";
import type { CreateSessionInput } from "./session.schemas.js";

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
