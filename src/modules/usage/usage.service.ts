import { Injectable } from "@nestjs/common";
import { and, eq, sql } from "drizzle-orm";

import { db } from "../../infrastructure/database/client.js";
import { tokenUsageLogs } from "../../infrastructure/database/schema.js";
import type { TokenUsageMetrics } from "../../domain/types.js";
import type { TokenUsageTrendQuery } from "./usage.schemas.js";

@Injectable()
export class UsageService {
  async logUsage(input: {
    sessionId?: string | null;
    documentId?: string | null;
    operation: string;
    usage: TokenUsageMetrics;
    metadata?: Record<string, unknown>;
  }) {
    await db.insert(tokenUsageLogs).values({
      sessionId: input.sessionId ?? null,
      documentId: input.documentId ?? null,
      providerType: input.usage.providerType,
      operation: input.operation,
      model: input.usage.model,
      inputTokens: input.usage.inputTokens,
      outputTokens: input.usage.outputTokens,
      totalTokens: input.usage.totalTokens,
      metadata: input.metadata ?? {},
    });
  }

  async getTokenTrends(query: TokenUsageTrendQuery) {
    const whereClauses = [];

    if (query.sessionId) {
      whereClauses.push(eq(tokenUsageLogs.sessionId, query.sessionId));
    }

    if (query.providerType) {
      whereClauses.push(eq(tokenUsageLogs.providerType, query.providerType));
    }

    if (query.operation) {
      whereClauses.push(eq(tokenUsageLogs.operation, query.operation));
    }

    if (query.model) {
      whereClauses.push(eq(tokenUsageLogs.model, query.model));
    }

    if (query.year) {
      whereClauses.push(sql`EXTRACT(YEAR FROM ${tokenUsageLogs.createdAt}) = ${query.year}`);
    }

    if (query.month) {
      whereClauses.push(sql`EXTRACT(MONTH FROM ${tokenUsageLogs.createdAt}) = ${query.month}`);
    }

    if (query.day) {
      whereClauses.push(sql`EXTRACT(DAY FROM ${tokenUsageLogs.createdAt}) = ${query.day}`);
    }

    const periodSql =
      query.granularity === "monthly"
        ? sql<string>`TO_CHAR(DATE_TRUNC('month', ${tokenUsageLogs.createdAt}), 'YYYY-MM')`
        : sql<string>`TO_CHAR(DATE_TRUNC('day', ${tokenUsageLogs.createdAt}), 'YYYY-MM-DD')`;

    const whereSql =
      whereClauses.length > 0 ? and(...whereClauses) : sql`TRUE`;

    const trendRows = await db
      .select({
        period: periodSql,
        inputTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.inputTokens}), 0)`,
        outputTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.outputTokens}), 0)`,
        totalTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.totalTokens}), 0)`,
        requestCount: sql<number>`COUNT(*)`,
      })
      .from(tokenUsageLogs)
      .where(whereSql)
      .groupBy(periodSql)
      .orderBy(periodSql);

    const summaryRows = await db
      .select({
        inputTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.inputTokens}), 0)`,
        outputTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.outputTokens}), 0)`,
        totalTokens: sql<number>`COALESCE(SUM(${tokenUsageLogs.totalTokens}), 0)`,
        requestCount: sql<number>`COUNT(*)`,
      })
      .from(tokenUsageLogs)
      .where(whereSql);

    const [summary] = summaryRows;

    return {
      filters: query,
      summary: {
        inputTokens: Number(summary?.inputTokens ?? 0),
        outputTokens: Number(summary?.outputTokens ?? 0),
        totalTokens: Number(summary?.totalTokens ?? 0),
        requestCount: Number(summary?.requestCount ?? 0),
      },
      items: trendRows.map((row) => ({
        period: row.period,
        inputTokens: Number(row.inputTokens),
        outputTokens: Number(row.outputTokens),
        totalTokens: Number(row.totalTokens),
        requestCount: Number(row.requestCount),
      })),
    };
  }
}
