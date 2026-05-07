import { Controller, Get, Query } from "@nestjs/common";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { tokenUsageTrendQuerySchema, type TokenUsageTrendQuery } from "./usage.schemas.js";
import { UsageService } from "./usage.service.js";

@Controller("api/usage/tokens")
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get("trends")
  getTrends(
    @Query(new ZodValidationPipe(tokenUsageTrendQuerySchema))
    query: TokenUsageTrendQuery,
  ) {
    return this.usageService.getTokenTrends(query);
  }
}
