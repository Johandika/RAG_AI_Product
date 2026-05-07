import { Module } from "@nestjs/common";

import { InfrastructureModule } from "../../infrastructure/infrastructure.module.js";
import { KnowledgeModule } from "../knowledge/knowledge.module.js";
import { SessionModule } from "../session/session.module.js";
import { DocumentController } from "./document.controller.js";
import { DocumentService } from "./document.service.js";

@Module({
  imports: [InfrastructureModule, KnowledgeModule, SessionModule],
  controllers: [DocumentController],
  providers: [DocumentService],
  exports: [DocumentService],
})
export class DocumentModule {}
