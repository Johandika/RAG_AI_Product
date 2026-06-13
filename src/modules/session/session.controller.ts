import { Body, Controller, Delete, Get, Inject, NotFoundException, Param, ParseUUIDPipe, Patch, Post } from "@nestjs/common";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { createSessionSchema, updateSessionSchema, type CreateSessionInput, type UpdateSessionInput } from "./session.schemas.js";
import { SessionService } from "./session.service.js";

@Controller("api/sessions")
export class SessionController {
  constructor(
    @Inject(SessionService) private readonly sessionService: SessionService,
  ) {}

  @Post()
  create(
    @Body(new ZodValidationPipe(createSessionSchema))
    body: CreateSessionInput,
  ) {
    return this.sessionService.create(body);
  }

  @Get()
  list() {
    return this.sessionService.list();
  }

  @Get(":sessionId")
  async getById(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
  ) {
    const session = await this.sessionService.getById(sessionId);

    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return session;
  }

  @Patch(":sessionId")
  async update(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Body(new ZodValidationPipe(updateSessionSchema))
    body: UpdateSessionInput,
  ) {
    const session = await this.sessionService.update(sessionId, body);

    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return session;
  }

  @Delete(":sessionId")
  async delete(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
  ) {
    const deletedSession = await this.sessionService.delete(sessionId);

    if (!deletedSession) {
      throw new NotFoundException("Session not found");
    }

    return {
      message: "Session deleted successfully",
      deletedSession,
    };
  }
}
