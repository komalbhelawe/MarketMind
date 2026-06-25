import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  researchJobs,
  agentLogs,
  researchReports,
  documents,
  citations,
  alerts,
  watchlists,
  portfolios,
  portfolioHoldings,
  auditLogs,
  apiUsage,
  researchDiffs,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Research Job queries
 */
export async function createResearchJob(userId: number, symbol: string, topic?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(researchJobs).values({
    userId,
    symbol,
    topic,
    status: "pending",
  });
  
  return result;
}

export async function getResearchJob(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(researchJobs).where(eq(researchJobs.id, jobId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserResearchJobs(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const results = await db.select().from(researchJobs)
    .where(eq(researchJobs.userId, userId))
    .orderBy(desc(researchJobs.createdAt))
    .limit(limit);
  return results;
}

export async function updateResearchJobStatus(jobId: number, status: "pending" | "running" | "completed" | "failed") {
  const db = await getDb();
  if (!db) return;
  
  const updateData: Record<string, any> = { status };
  if (status === "running") {
    updateData.startedAt = new Date();
  } else if (status === "completed" || status === "failed") {
    updateData.completedAt = new Date();
  }
  
  return db.update(researchJobs)
    .set(updateData)
    .where(eq(researchJobs.id, jobId));
}

/**
 * Agent Log queries
 */
export async function createAgentLog(jobId: number, agentName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(agentLogs).values({
    jobId,
    agentName,
    status: "pending",
  });
}

export async function updateAgentLog(logId: number, updates: Partial<typeof agentLogs.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  
  return db.update(agentLogs)
    .set(updates)
    .where(eq(agentLogs.id, logId));
}

export async function getJobAgentLogs(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(agentLogs)
    .where(eq(agentLogs.jobId, jobId))
    .orderBy(agentLogs.id);
}

/**
 * Research Report queries
 */
export async function createResearchReport(jobId: number, userId: number, symbol: string, confidenceScore: "Strong" | "Moderate" | "Weak") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(researchReports).values({
    jobId,
    userId,
    symbol,
    confidenceScore,
  });
}

export async function getResearchReport(reportId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(researchReports).where(eq(researchReports.id, reportId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJobReport(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(researchReports).where(eq(researchReports.jobId, jobId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateResearchReport(reportId: number, updates: Partial<typeof researchReports.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  
  return db.update(researchReports)
    .set(updates)
    .where(eq(researchReports.id, reportId));
}

export async function getUserResearchReports(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(researchReports)
    .where(eq(researchReports.userId, userId))
    .orderBy(desc(researchReports.createdAt))
    .limit(limit);
}

/**
 * Document queries
 */
export async function createDocument(title: string, content: string, source: string, documentType: string, sourceUrl?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(documents).values({
    title,
    content,
    source,
    sourceUrl,
    documentType: documentType as any,
  });
}

export async function getDocument(documentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Citation queries
 */
export async function createCitation(reportId: number, documentId: number, claimText: string, sourceText: string, sourceUrl?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(citations).values({
    reportId,
    documentId,
    claimText,
    sourceText,
    sourceUrl,
  });
}

export async function getReportCitations(reportId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(citations).where(eq(citations.reportId, reportId));
}

/**
 * Watchlist queries
 */
export async function createWatchlist(userId: number, name: string, symbols: string[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(watchlists).values({
    userId,
    name,
    symbols: JSON.stringify(symbols),
  });
}

export async function getUserWatchlists(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(watchlists).where(eq(watchlists.userId, userId));
}

/**
 * Alert queries
 */
export async function createAlert(userId: number, symbol: string, alertType: string, condition?: string, threshold?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(alerts).values({
    userId,
    symbol,
    alertType: alertType as any,
    condition,
    threshold: threshold ? threshold.toString() : undefined,
  });
}

export async function getUserAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(alerts).where(eq(alerts.userId, userId));
}

/**
 * Portfolio queries
 */
export async function createPortfolio(userId: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(portfolios).values({
    userId,
    name,
    description,
  });
}

export async function getUserPortfolios(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(portfolios).where(eq(portfolios.userId, userId));
}

export async function createPortfolioHolding(portfolioId: number, symbol: string, quantity: number, entryPrice: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(portfolioHoldings).values({
    portfolioId,
    symbol,
    quantity: quantity.toString(),
    entryPrice: entryPrice.toString(),
  });
}

export async function getPortfolioHoldings(portfolioId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(portfolioHoldings).where(eq(portfolioHoldings.portfolioId, portfolioId));
}

/**
 * Audit log queries
 */
export async function createAuditLog(userId: number | null, action: string, resourceType?: string, resourceId?: number, details?: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(auditLogs).values({
    userId,
    action,
    resourceType,
    resourceId,
    details: details ? JSON.stringify(details) : undefined,
  });
}

/**
 * API usage queries
 */
export async function logApiUsage(userId: number | null, endpoint: string, method: string, tokensUsed?: number, costUsd?: number, statusCode?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(apiUsage).values({
    userId,
    endpoint,
    method,
    tokensUsed,
    costUsd: costUsd ? costUsd.toString() : undefined,
    statusCode,
  });
}

export async function getApiUsageStats(userId?: number, days = 30) {
  const db = await getDb();
  if (!db) return [];
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  if (userId) {
    return db.select().from(apiUsage)
      .where(eq(apiUsage.userId, userId))
      .orderBy(desc(apiUsage.createdAt));
  }
  
  return db.select().from(apiUsage).orderBy(desc(apiUsage.createdAt));
}
