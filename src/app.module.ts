import { Module } from "@nestjs/common";

import { AppController } from "./app.controller.js";
import { EnvModule } from "./config/env.module.js";
import { InfrastructureModule } from "./infrastructure/infrastructure.module.js";
import { ChatModule } from "./modules/chat/chat.module.js";
import { DocumentModule } from "./modules/document/document.module.js";
import { KnowledgeModule } from "./modules/knowledge/knowledge.module.js";
import { SessionModule } from "./modules/session/session.module.js";
import { UsageModule } from "./modules/usage/usage.module.js";

@Module({
  controllers: [AppController],
  imports: [
    EnvModule,
    InfrastructureModule,
    KnowledgeModule,
    UsageModule,
    ChatModule,
    DocumentModule,
    SessionModule,
  ],
})
export class AppModule {}
