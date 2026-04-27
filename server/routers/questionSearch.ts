import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { questions, knowledgePoints, courses } from "../../drizzle/schema";
import { eq, and, inArray, like, or, desc, asc } from "drizzle-orm";

/**
 * Question Search Router
 * 
 * Provides real-time search functionality for the question bank:
 * - Keyword-based search
 * - Multi-dimensional filtering (category, difficulty, type)
 * - Search suggestions (autocomplete)
 * - Paginated results
 * - Result sorting (relevance, popularity, newest)
 */

export const questionSearchRouter = router({
  /**
   * Real-time search questions by keyword
   * Supports filtering by difficulty, type, knowledge point
   */
  searchQuestions: protectedProcedure
    .input(z.object({
      keyword: z.string().min(1).max(100),
      courseId: z.number().optional(),
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]).optional(),
      knowledgePointId: z.number().optional(),
      page: z.number().default(1),
      limit: z.number().default(10),
      sortBy: z.enum(["relevance", "popularity", "newest"]).default("relevance"),
    }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database connection failed",
        });
      }

      try {
        // Build where conditions
        const whereConditions = [
          or(
            like(questions.title, `%${input.keyword}%`),
            like(questions.content, `%${input.keyword}%`),
            like(questions.explanation, `%${input.keyword}%`)
          )
        ];

        if (input.courseId) {
          whereConditions.push(eq(questions.courseId, input.courseId));
        }

        if (input.difficulty) {
          whereConditions.push(eq(questions.difficulty, input.difficulty));
        }

        if (input.type) {
          whereConditions.push(eq(questions.type, input.type));
        }

        if (input.knowledgePointId) {
          whereConditions.push(eq(questions.knowledgePointId, input.knowledgePointId));
        }

        // Determine sort order
        let orderBy: any = desc(questions.createdAt);
        if (input.sortBy === "newest") {
          orderBy = desc(questions.createdAt);
        } else if (input.sortBy === "popularity") {
          // Sort by creation date as popularity proxy
          orderBy = desc(questions.createdAt);
        }
        // For relevance, we would need full-text search or scoring logic
        // For now, we'll use creation date as default

        // Calculate offset
        const offset = (input.page - 1) * input.limit;

        // Execute search query
        const results = await db
          .select()
          .from(questions)
          .where(and(...whereConditions))
          .orderBy(orderBy)
          .limit(input.limit)
          .offset(offset);

        // Get total count for pagination
        const countResult = await db
          .select({ count: questions.id })
          .from(questions)
          .where(and(...whereConditions));

        const total = countResult.length;
        const totalPages = Math.ceil(total / input.limit);

        return {
          data: results.map(q => ({
            id: q.id,
            title: q.title,
            content: q.content,
            type: q.type,
            difficulty: q.difficulty,
            courseId: q.courseId,
            knowledgePointId: q.knowledgePointId,
            createdAt: q.createdAt,
          })),
          pagination: {
            page: input.page,
            limit: input.limit,
            total,
            totalPages,
            hasMore: input.page < totalPages,
          },
        };
      } catch (error) {
        console.error("Search questions error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to search questions",
        });
      }
    }),

  /**
   * Get search suggestions based on partial keyword
   * Returns top matching question titles and knowledge points
   */
  getSearchSuggestions: protectedProcedure
    .input(z.object({
      keyword: z.string().min(1).max(50),
      courseId: z.number().optional(),
      limit: z.number().default(5),
    }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database connection failed",
        });
      }

      try {
        // Search for matching question titles
        const whereConditions = [
          like(questions.title, `%${input.keyword}%`)
        ];

        if (input.courseId) {
          whereConditions.push(eq(questions.courseId, input.courseId));
        }

        const titleSuggestions = await db
          .select({ title: questions.title, id: questions.id })
          .from(questions)
          .where(and(...whereConditions))
          .limit(input.limit);

        // Search for matching knowledge points
        const kpSuggestions = await db
          .select({ name: knowledgePoints.name, id: knowledgePoints.id })
          .from(knowledgePoints)
          .where(like(knowledgePoints.name, `%${input.keyword}%`))
          .limit(input.limit);

        return {
          questions: titleSuggestions.map(q => ({
            type: "question",
            text: q.title,
            id: q.id,
          })),
          knowledgePoints: kpSuggestions.map(kp => ({
            type: "knowledgePoint",
            text: kp.name,
            id: kp.id,
          })),
        };
      } catch (error) {
        console.error("Get search suggestions error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get search suggestions",
        });
      }
    }),

  /**
   * Get search filters (available difficulties, types, knowledge points)
   */
  getSearchFilters: protectedProcedure
    .input(z.object({
      courseId: z.number().optional(),
    }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database connection failed",
        });
      }

      try {
        // Get available difficulties
        const difficulties = ["easy", "medium", "hard"];

        // Get available question types
        const types = ["single_choice", "multiple_choice", "short_answer", "essay"];

        // Get available knowledge points for this course
        const whereConditions = [];
        if (input.courseId) {
          whereConditions.push(eq(knowledgePoints.courseId, input.courseId));
        }

        const kpList = await db
          .select({ id: knowledgePoints.id, name: knowledgePoints.name })
          .from(knowledgePoints)
          .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

        return {
          difficulties: difficulties.map(d => ({
            value: d,
            label: d === "easy" ? "简单" : d === "medium" ? "中等" : "困难",
          })),
          types: types.map(t => ({
            value: t,
            label: t === "single_choice" ? "单选题" : 
                   t === "multiple_choice" ? "多选题" : 
                   t === "short_answer" ? "简答题" : "论述题",
          })),
          knowledgePoints: kpList.map(kp => ({
            id: kp.id,
            name: kp.name,
          })),
        };
      } catch (error) {
        console.error("Get search filters error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get search filters",
        });
      }
    }),

  /**
   * Get popular search keywords
   */
  getPopularSearchKeywords: protectedProcedure
    .input(z.object({
      courseId: z.number().optional(),
      limit: z.number().default(10),
    }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      // For now, return mock popular keywords
      // In production, you would track search queries and their frequency
      const popularKeywords = [
        { keyword: "函数", count: 156 },
        { keyword: "循环", count: 142 },
        { keyword: "数组", count: 128 },
        { keyword: "字符串", count: 115 },
        { keyword: "递归", count: 98 },
        { keyword: "排序", count: 87 },
        { keyword: "查找", count: 76 },
        { keyword: "动态规划", count: 65 },
        { keyword: "图论", count: 54 },
        { keyword: "树", count: 48 },
      ];

      return popularKeywords.slice(0, input.limit);
    }),

  /**
   * Record search query for analytics
   */
  recordSearchQuery: protectedProcedure
    .input(z.object({
      keyword: z.string().min(1).max(100),
      resultCount: z.number().min(0),
      courseId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      // In production, save this to a search_queries table for analytics
      console.log(`Search recorded: "${input.keyword}" (${input.resultCount} results)`);

      return {
        success: true,
        message: "Search query recorded",
      };
    }),
});
