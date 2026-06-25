import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Define admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  /**
   * Research module - handles job creation, status, and report retrieval
   */
  research: router({
    /**
     * Create a new research job
     */
    createJob: protectedProcedure
      .input(z.object({
        symbol: z.string().min(1).max(20),
        topic: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          await db.createResearchJob(ctx.user.id, input.symbol, input.topic);
          
          // Log the action
          await db.createAuditLog(
            ctx.user.id,
            "CREATE_RESEARCH_JOB",
            "research_job",
            undefined,
            { symbol: input.symbol }
          );
          
          return {
            success: true,
            message: "Research job created successfully",
          };
        } catch (error) {
          console.error("Error creating research job:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create research job",
          });
        }
      }),

    /**
     * Get job status and progress
     */
    getJobStatus: protectedProcedure
      .input(z.object({
        jobId: z.number().int().positive(),
      }))
      .query(async ({ ctx, input }) => {
        const job = await db.getResearchJob(input.jobId);
        
        if (!job || job.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }
        
        const agentLogs = await db.getJobAgentLogs(input.jobId);
        
        return {
          job,
          agents: agentLogs,
        };
      }),

    /**
     * Get completed research report
     */
    getReport: protectedProcedure
      .input(z.object({
        jobId: z.number().int().positive(),
      }))
      .query(async ({ ctx, input }) => {
        const job = await db.getResearchJob(input.jobId);
        
        if (!job || job.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        }
        
        const report = await db.getJobReport(input.jobId);
        
        if (!report) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Report not found" });
        }
        
        const citations = await db.getReportCitations(report.id);
        
        return {
          report,
          citations,
        };
      }),

    /**
     * Get user's research history
     */
    getHistory: protectedProcedure
      .input(z.object({
        limit: z.number().int().positive().default(50),
      }))
      .query(async ({ ctx, input }) => {
        const jobs = await db.getUserResearchJobs(ctx.user.id, input.limit);
        return jobs;
      }),

    /**
     * Get all reports for a user
     */
    getReports: protectedProcedure
      .input(z.object({
        limit: z.number().int().positive().default(50),
      }))
      .query(async ({ ctx, input }) => {
        const reports = await db.getUserResearchReports(ctx.user.id, input.limit);
        return reports;
      }),

    /**
     * Compare two research reports (Research Diff Engine)
     */
    compareReports: protectedProcedure
      .input(z.object({
        reportId1: z.number().int().positive(),
        reportId2: z.number().int().positive(),
      }))
      .query(async ({ ctx, input }) => {
        const report1 = await db.getResearchReport(input.reportId1);
        const report2 = await db.getResearchReport(input.reportId2);
        
        if (!report1 || !report2 || report1.userId !== ctx.user.id || report2.userId !== ctx.user.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "One or both reports not found" });
        }
        
        return {
          report1,
          report2,
          thesisChanged: report1.investmentThesis !== report2.investmentThesis,
          confidenceChanged: report1.confidenceScore !== report2.confidenceScore,
        };
      }),
  }),

  /**
   * Watchlist module
   */
  watchlist: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        symbols: z.array(z.string()).min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createWatchlist(ctx.user.id, input.name, input.symbols);
        return { success: true };
      }),

    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getUserWatchlists(ctx.user.id);
      }),
  }),

  /**
   * Alerts module
   */
  alerts: router({
    create: protectedProcedure
      .input(z.object({
        symbol: z.string().min(1).max(20),
        alertType: z.enum(["price", "earnings", "filing", "news", "sentiment"]),
        condition: z.string().optional(),
        threshold: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createAlert(
          ctx.user.id,
          input.symbol,
          input.alertType,
          input.condition,
          input.threshold
        );
        return { success: true };
      }),

    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getUserAlerts(ctx.user.id);
      }),
  }),

  /**
   * Portfolio module
   */
  portfolio: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.createPortfolio(ctx.user.id, input.name, input.description);
        return { success: true };
      }),

    getAll: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getUserPortfolios(ctx.user.id);
      }),

    addHolding: protectedProcedure
      .input(z.object({
        portfolioId: z.number().int().positive(),
        symbol: z.string().min(1).max(20),
        quantity: z.number().positive(),
        entryPrice: z.number().positive(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Verify portfolio ownership
        const portfolios = await db.getUserPortfolios(ctx.user.id);
        const portfolio = portfolios.find(p => p.id === input.portfolioId);
        
        if (!portfolio) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Portfolio not found" });
        }
        
        await db.createPortfolioHolding(
          input.portfolioId,
          input.symbol,
          input.quantity,
          input.entryPrice
        );
        return { success: true };
      }),

    getHoldings: protectedProcedure
      .input(z.object({
        portfolioId: z.number().int().positive(),
      }))
      .query(async ({ ctx, input }) => {
        // Verify portfolio ownership
        const portfolios = await db.getUserPortfolios(ctx.user.id);
        const portfolio = portfolios.find(p => p.id === input.portfolioId);
        
        if (!portfolio) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Portfolio not found" });
        }
        
        return db.getPortfolioHoldings(input.portfolioId);
      }),
  }),

  /**
   * Admin module - only accessible to admin users
   */
  admin: router({
    /**
     * Get all research jobs (admin only)
     */
    getAllJobs: adminProcedure
      .input(z.object({
        limit: z.number().int().positive().default(100),
      }))
      .query(async ({ input }) => {
        // In a real implementation, this would query all jobs across all users
        // For now, return empty array as placeholder
        return [];
      }),

    /**
     * Get API usage statistics
     */
    getApiUsageStats: adminProcedure
      .input(z.object({
        userId: z.number().int().optional(),
        days: z.number().int().positive().default(30),
      }))
      .query(async ({ input }) => {
        return db.getApiUsageStats(input.userId, input.days);
      }),

    /**
     * Get audit logs
     */
    getAuditLogs: adminProcedure
      .input(z.object({
        limit: z.number().int().positive().default(100),
      }))
      .query(async ({ input }) => {
        // In a real implementation, this would query audit logs
        return [];
      }),
  }),

  /**
   * Search module - hybrid search across reports and documents
   */
  search: router({
    searchReports: protectedProcedure
      .input(z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().default(20),
      }))
      .query(async ({ ctx, input }) => {
        // In a real implementation, this would perform semantic search
        // For now, return user's reports as placeholder
        const reports = await db.getUserResearchReports(ctx.user.id, input.limit);
        return reports;
      }),
  }),
});

export type AppRouter = typeof appRouter;
