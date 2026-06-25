import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  json,
  boolean,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with fields for research platform features.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Research jobs table - tracks all research requests and their execution status
 */
export const researchJobs = mysqlTable("research_jobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  topic: text("topic"),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending").notNull(),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ResearchJob = typeof researchJobs.$inferSelect;
export type InsertResearchJob = typeof researchJobs.$inferInsert;

/**
 * Agent logs table - tracks execution of individual agents in the pipeline
 */
export const agentLogs = mysqlTable("agent_logs", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  agentName: varchar("agentName", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["pending", "running", "success", "retry", "failed"]).default("pending").notNull(),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  tokensUsed: int("tokensUsed").default(0),
  sourcesFound: int("sourcesFound").default(0),
  confidenceScore: decimal("confidenceScore", { precision: 3, scale: 2 }),
  output: longtext("output"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AgentLog = typeof agentLogs.$inferSelect;
export type InsertAgentLog = typeof agentLogs.$inferInsert;

/**
 * Research reports table - stores final generated reports
 */
export const researchReports = mysqlTable("research_reports", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  userId: int("userId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  executiveSummary: longtext("executiveSummary"),
  investmentThesis: longtext("investmentThesis"),
  keyCatalysts: longtext("keyCatalysts"),
  risks: longtext("risks"),
  financialHealth: longtext("financialHealth"),
  valuationSnapshot: longtext("valuationSnapshot"),
  technicalAnalysis: longtext("technicalAnalysis"),
  sentimentAnalysis: longtext("sentimentAnalysis"),
  industryAnalysis: longtext("industryAnalysis"),
  competitivePosition: longtext("competitivePosition"),
  regulatoryConcerns: longtext("regulatoryConcerns"),
  earningsOverview: longtext("earningsOverview"),
  bullCase: longtext("bullCase"),
  bearCase: longtext("bearCase"),
  confidenceScore: mysqlEnum("confidenceScore", ["Strong", "Moderate", "Weak"]).notNull(),
  reportMarkdown: longtext("reportMarkdown"),
  reportPdf: text("reportPdf"),
  shareableLink: varchar("shareableLink", { length: 255 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ResearchReport = typeof researchReports.$inferSelect;
export type InsertResearchReport = typeof researchReports.$inferInsert;

/**
 * Documents table - stores source documents (news, filings, etc.)
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId"),
  title: text("title").notNull(),
  content: longtext("content").notNull(),
  source: varchar("source", { length: 255 }).notNull(),
  sourceUrl: text("sourceUrl"),
  documentType: mysqlEnum("documentType", ["news", "filing", "earnings_call", "press_release", "research"]).notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Embeddings table - stores vector embeddings for semantic search
 */
export const embeddings = mysqlTable("embeddings", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId"),
  reportId: int("reportId"),
  chunkText: longtext("chunkText").notNull(),
  embeddingVector: json("embeddingVector").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Embedding = typeof embeddings.$inferSelect;
export type InsertEmbedding = typeof embeddings.$inferInsert;

/**
 * Citations table - tracks source citations in reports
 */
export const citations = mysqlTable("citations", {
  id: int("id").autoincrement().primaryKey(),
  reportId: int("reportId").notNull(),
  documentId: int("documentId").notNull(),
  claimText: text("claimText").notNull(),
  sourceText: longtext("sourceText").notNull(),
  sourceUrl: text("sourceUrl"),
  paragraph: int("paragraph"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Citation = typeof citations.$inferSelect;
export type InsertCitation = typeof citations.$inferInsert;

/**
 * Alerts table - user-configured alerts for price, events, etc.
 */
export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  alertType: mysqlEnum("alertType", ["price", "earnings", "filing", "news", "sentiment"]).notNull(),
  condition: varchar("condition", { length: 100 }),
  threshold: decimal("threshold", { precision: 10, scale: 2 }),
  notificationChannels: json("notificationChannels"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

/**
 * Watchlist table - user watchlists for tracking symbols
 */
export const watchlists = mysqlTable("watchlists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  symbols: json("symbols").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Watchlist = typeof watchlists.$inferSelect;
export type InsertWatchlist = typeof watchlists.$inferInsert;

/**
 * Portfolios table - user portfolio holdings
 */
export const portfolios = mysqlTable("portfolios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Portfolio = typeof portfolios.$inferSelect;
export type InsertPortfolio = typeof portfolios.$inferInsert;

/**
 * Portfolio holdings table - individual holdings in a portfolio
 */
export const portfolioHoldings = mysqlTable("portfolio_holdings", {
  id: int("id").autoincrement().primaryKey(),
  portfolioId: int("portfolioId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  entryPrice: decimal("entryPrice", { precision: 10, scale: 2 }).notNull(),
  currentPrice: decimal("currentPrice", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortfolioHolding = typeof portfolioHoldings.$inferSelect;
export type InsertPortfolioHolding = typeof portfolioHoldings.$inferInsert;

/**
 * Audit logs table - tracks user actions and system events
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  action: varchar("action", { length: 255 }).notNull(),
  resourceType: varchar("resourceType", { length: 100 }),
  resourceId: int("resourceId"),
  details: json("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * API usage table - tracks API calls and costs
 */
export const apiUsage = mysqlTable("api_usage", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  method: varchar("method", { length: 10 }).notNull(),
  tokensUsed: int("tokensUsed").default(0),
  costUsd: decimal("costUsd", { precision: 8, scale: 4 }).default("0"),
  statusCode: int("statusCode"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ApiUsage = typeof apiUsage.$inferSelect;
export type InsertApiUsage = typeof apiUsage.$inferInsert;

/**
 * Research diff table - stores comparisons between reports
 */
export const researchDiffs = mysqlTable("research_diffs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  reportId1: int("reportId1").notNull(),
  reportId2: int("reportId2").notNull(),
  thesisChange: text("thesisChange"),
  confidenceChange: varchar("confidenceChange", { length: 50 }),
  keyDifferences: longtext("keyDifferences"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ResearchDiff = typeof researchDiffs.$inferSelect;
export type InsertResearchDiff = typeof researchDiffs.$inferInsert;
