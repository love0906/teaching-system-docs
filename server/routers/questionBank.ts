import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { questions, knowledgePoints, courses } from "../../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";

/**
 * Question Bank Router
 * 
 * Handles question bank management:
 * - Create, update, delete questions
 * - Categorize questions by knowledge points
 * - Set difficulty levels
 * - Search and filter questions
 */

export const questionBankRouter = router({
  /**
   * Create a new question
   */
  createQuestion: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      title: z.string().min(1).max(255),
      content: z.string(),
      type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]),
      difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
      options: z.array(z.string()).optional(),
      answer: z.string(),
      explanation: z.string().optional(),
      knowledgePointId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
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
        const result = await db.insert(questions).values({
          courseId: input.courseId,
          title: input.title,
          content: input.content,
          type: input.type,
          difficulty: input.difficulty,
          options: input.options ? JSON.stringify(input.options) : null,
          answer: input.answer,
          explanation: input.explanation,
          knowledgePointId: input.knowledgePointId,
          createdBy: ctx.user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return {
          success: true,
          questionId: (result as any).insertId,
        };
      } catch (error) {
        console.error("Error creating question:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create question",
        });
      }
    }),

  /**
   * Update a question
   */
  updateQuestion: protectedProcedure
    .input(z.object({
      questionId: z.number(),
      title: z.string().optional(),
      content: z.string().optional(),
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      options: z.array(z.string()).optional(),
      answer: z.string().optional(),
      explanation: z.string().optional(),
      knowledgePointId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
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
        const updateData: any = {};
        if (input.title) updateData.title = input.title;
        if (input.content) updateData.content = input.content;
        if (input.difficulty) updateData.difficulty = input.difficulty;
        if (input.options) updateData.options = JSON.stringify(input.options);
        if (input.answer) updateData.answer = input.answer;
        if (input.explanation) updateData.explanation = input.explanation;
        if (input.knowledgePointId) updateData.knowledgePointId = input.knowledgePointId;
        updateData.updatedAt = new Date();

        await db
          .update(questions)
          .set(updateData)
          .where(eq(questions.id, input.questionId));

        return { success: true };
      } catch (error) {
        console.error("Error updating question:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update question",
        });
      }
    }),

  /**
   * Delete a question
   */
  deleteQuestion: protectedProcedure
    .input(z.object({
      questionId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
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
        await db.delete(questions).where(eq(questions.id, input.questionId));

        return { success: true };
      } catch (error) {
        console.error("Error deleting question:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete question",
        });
      }
    }),

  /**
   * Get a single question
   */
  getQuestion: protectedProcedure
    .input(z.object({
      questionId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const question = await db
          .select()
          .from(questions)
          .where(eq(questions.id, input.questionId))
          .limit(1);

        if (question.length === 0) {
          return null;
        }

        const q = question[0] as any;
        return {
          id: q.id,
          courseId: q.courseId,
          title: q.title,
          content: q.content,
          type: q.type,
          difficulty: q.difficulty,
          options: q.options ? JSON.parse(q.options as string) : [],
          answer: q.answer,
          explanation: q.explanation,
          knowledgePointId: q.knowledgePointId,
          createdAt: q.createdAt,
          updatedAt: q.updatedAt,
        };
      } catch (error) {
        console.error("Error getting question:", error);
        return null;
      }
    }),

  /**
   * List questions with filters
   */
  listQuestions: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]).optional(),
      knowledgePointId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        let query = db
          .select()
          .from(questions)
          .where(eq(questions.courseId, input.courseId)) as any;

        if (input.difficulty) {
          const filtered = await query;
          query = filtered.filter((q: any) => q.difficulty === input.difficulty);
        }

        if (input.type) {
          const filtered = Array.isArray(query) ? query : await query;
          query = filtered.filter((q: any) => q.type === input.type);
        }

        if (input.knowledgePointId) {
          const filtered = Array.isArray(query) ? query : await query;
          query = filtered.filter((q: any) => q.knowledgePointId === input.knowledgePointId);
        }

        const allQuestions = Array.isArray(query) ? query : await query;
        const paginatedQuestions = allQuestions.slice(input.offset, input.offset + input.limit);

        return paginatedQuestions.map((q: any) => ({
          id: q.id,
          courseId: q.courseId,
          title: q.title,
          type: q.type,
          difficulty: q.difficulty,
          knowledgePointId: q.knowledgePointId,
          createdAt: q.createdAt,
        }));
      } catch (error) {
        console.error("Error listing questions:", error);
        return [];
      }
    }),

  /**
   * Get questions by knowledge point
   */
  getQuestionsByKnowledgePoint: protectedProcedure
    .input(z.object({
      knowledgePointId: z.number(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const allQuestions = await db
          .select()
          .from(questions)
          .where(eq(questions.knowledgePointId, input.knowledgePointId));

        const paginatedQuestions = allQuestions.slice(input.offset, input.offset + input.limit);

        return paginatedQuestions.map((q: any) => ({
          id: q.id,
          title: q.title,
          type: q.type,
          difficulty: q.difficulty,
          createdAt: q.createdAt,
        }));
      } catch (error) {
        console.error("Error getting questions by knowledge point:", error);
        return [];
      }
    }),

  /**
   * Get question statistics
   */
  getQuestionStats: protectedProcedure
    .input(z.object({
      courseId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const allQuestions = await db
          .select()
          .from(questions)
          .where(eq(questions.courseId, input.courseId));

        const easyCount = allQuestions.filter((q: any) => q.difficulty === "easy").length;
        const mediumCount = allQuestions.filter((q: any) => q.difficulty === "medium").length;
        const hardCount = allQuestions.filter((q: any) => q.difficulty === "hard").length;

        const typeStats = {
          singleChoice: allQuestions.filter((q: any) => q.type === "single_choice").length,
          multipleChoice: allQuestions.filter((q: any) => q.type === "multiple_choice").length,
          shortAnswer: allQuestions.filter((q: any) => q.type === "short_answer").length,
          essay: allQuestions.filter((q: any) => q.type === "essay").length,
        };

        return {
          totalQuestions: allQuestions.length,
          byDifficulty: {
            easy: easyCount,
            medium: mediumCount,
            hard: hardCount,
          },
          byType: typeStats,
        };
      } catch (error) {
        console.error("Error getting question stats:", error);
        return null;
      }
    }),

  /**
   * Bulk import questions
   */
  bulkImportQuestions: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      questions: z.array(
        z.object({
          title: z.string(),
          content: z.string(),
          type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]),
          difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
          options: z.array(z.string()).optional(),
          answer: z.string(),
          explanation: z.string().optional(),
          knowledgePointId: z.number().optional(),
        })
      ),
    }))
    .mutation(async ({ input, ctx }) => {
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
        let successCount = 0;
        let errorCount = 0;

        for (const q of input.questions) {
          try {
            await db.insert(questions).values({
              courseId: input.courseId,
              title: q.title,
              content: q.content,
              type: q.type,
              difficulty: q.difficulty,
              options: q.options ? JSON.stringify(q.options) : null,
              answer: q.answer,
              explanation: q.explanation,
              knowledgePointId: q.knowledgePointId,
              createdBy: ctx.user.id,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            successCount++;
          } catch (error) {
            console.error(`Error importing question: ${q.title}`, error);
            errorCount++;
          }
        }

        return {
          success: true,
          successCount,
          errorCount,
          total: input.questions.length,
        };
      } catch (error) {
        console.error("Error in bulk import:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to bulk import questions",
        });
      }
    }),
});
