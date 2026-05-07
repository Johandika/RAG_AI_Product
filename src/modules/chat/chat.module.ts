import { Module } from "@nestjs/common";

import { InfrastructureModule } from "../../infrastructure/infrastructure.module.js";
import { SessionModule } from "../session/session.module.js";
import { UsageModule } from "../usage/usage.module.js";
import { ChatController } from "./chat.controller.js";
import { ChatOrchestratorService } from "./chat-orchestrator.service.js";
import { ChatService } from "./chat.service.js";

@Module({
  imports: [InfrastructureModule, SessionModule, UsageModule],
  controllers: [ChatController],
  providers: [ChatService, ChatOrchestratorService],
  exports: [ChatService, ChatOrchestratorService],
})
export class ChatModule {}
