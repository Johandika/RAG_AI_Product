import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { AppController } from "./app.controller.js";
import { EnvModule } from "./config/env.module.js";
import { InfrastructureModule } from "./infrastructure/infrastructure.module.js";
import { BetterAuthGuard } from "./modules/auth/better-auth.guard.js";
import { ChatModule } from "./modules/chat/chat.module.js";
import { DocumentModule } from "./modules/document/document.module.js";
import { KnowledgeModule } from "./modules/knowledge/knowledge.module.js";
import { SettingsModule } from "./modules/settings/settings.module.js";
import { SessionModule } from "./modules/session/session.module.js";
import { UsageModule } from "./modules/usage/usage.module.js";

@Module({
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: BetterAuthGuard,
    },
  ],
  imports: [
    EnvModule,
    InfrastructureModule,
    KnowledgeModule,
    UsageModule,
    ChatModule,
    DocumentModule,
    SessionModule,
    SettingsModule,
  ],
})
export class AppModule {}
