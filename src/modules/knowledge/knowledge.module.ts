import { Module } from "@nestjs/common";

import { InfrastructureModule } from "../../infrastructure/infrastructure.module.js";
import { UsageModule } from "../usage/usage.module.js";
import { KnowledgeService } from "./knowledge.service.js";

@Module({
  imports: [InfrastructureModule, UsageModule],
  providers: [KnowledgeService],
  exports: [KnowledgeService],
})
export class KnowledgeModule {}
