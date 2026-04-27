import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { studentFeedback, feedbackStats, questions, classes } from "../../drizzle/schema";
import { eq, and, desc, count } from "drizzle-orm";

/**
 * Question Feedback Router
 * 
 * Provides feedback functionality for questions:
 * - Submit feedback on question quality and explanation
 * - View feedback history
 * - Get feedback statistics
 * - Manage feedback status
 */

export const questionFeedbackRouter = router({
  /**
   * Submit feedback for a question
   */
  submitFeedback: protectedProcedure
    .input(z.object({
      questionId: z.number(),
      classId: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().max(1000).optional(),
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
        // Verify question exists
        const question = await db
          .select()
          .from(questions)
          .where(eq(questions.id, input.questionId));

        if (!question || question.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Question not found",
          });
        }

        // Insert feedback
        await db.insert(studentFeedback).values({
          studentId: ctx.user.id,
          classId: input.classId,
          type: "question",
          targetId: input.questionId,
          rating: input.rating,
          comment: input.comment || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        // Update feedback stats
        await updateFeedbackStats(db, input.classId, input.questionId);

        return {
          success: true,
          message: "Feedback submitted successfully",
        };
      } catch (error) {
        console.error("Submit feedback error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to submit feedback",
        });
      }
    }),

  /**
   * Get feedback for a specific question
   */
  getQuestionFeedback: protectedProcedure
    .input(z.object({
      questionId: z.number(),
      classId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(10),
      sortBy: z.enum(["newest", "rating"]).default("newest"),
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
        const offset = (input.page - 1) * input.limit;

        // Get feedback
        const feedbacks = await db
          .select()
          .from(studentFeedback)
          .where(
            and(
              eq(studentFeedback.classId, input.classId),
              eq(studentFeedback.type, "question"),
              eq(studentFeedback.targetId, input.questionId)
            )
          )
          .orderBy(
            input.sortBy === "rating"
              ? desc(studentFeedback.rating)
              : desc(studentFeedback.createdAt)
          )
          .limit(input.limit)
          .offset(offset);

        // Get total count
        const countResult = await db
          .select({ count: count() })
          .from(studentFeedback)
          .where(
            and(
              eq(studentFeedback.classId, input.classId),
              eq(studentFeedback.type, "question"),
              eq(studentFeedback.targetId, input.questionId)
            )
          );

        const total = countResult[0]?.count || 0;
        const totalPages = Math.ceil(total / input.limit);

        return {
          data: feedbacks.map(f => ({
            id: f.id,
            rating: f.rating,
            comment: f.comment,
            createdAt: f.createdAt,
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
        console.error("Get feedback error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get feedback",
        });
      }
    }),

  /**
   * Get feedback statistics for a question
   */
  getFeedbackStats: protectedProcedure
    .input(z.object({
      questionId: z.number(),
      classId: z.number(),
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
        // Get stats
        const stats = await db
          .select()
          .from(feedbackStats)
          .where(
            and(
              eq(feedbackStats.classId, input.classId),
              eq(feedbackStats.type, "question"),
              eq(feedbackStats.targetId, input.questionId)
            )
          );

        if (!stats || stats.length === 0) {
          return {
            questionId: input.questionId,
            totalFeedback: 0,
            averageRating: 0,
            ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          };
        }

        const stat = stats[0];
        return {
          questionId: input.questionId,
          totalFeedback: stat.totalFeedback || 0,
          averageRating: parseFloat(stat.avgRating?.toString() || "0"),
          ratingDistribution: stat.ratingDistribution || {},
        };
      } catch (error) {
        console.error("Get feedback stats error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get feedback statistics",
        });
      }
    }),

  /**
   * Get user's feedback history
   */
  getUserFeedbackHistory: protectedProcedure
    .input(z.object({
      classId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(10),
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
        const offset = (input.page - 1) * input.limit;

        // Get user's feedback
        const feedbacks = await db
          .select()
          .from(studentFeedback)
          .where(
            and(
              eq(studentFeedback.studentId, ctx.user.id),
              eq(studentFeedback.classId, input.classId),
              eq(studentFeedback.type, "question")
            )
          )
          .orderBy(desc(studentFeedback.createdAt))
          .limit(input.limit)
          .offset(offset);

        // Get total count
        const countResult = await db
          .select({ count: count() })
          .from(studentFeedback)
          .where(
            and(
              eq(studentFeedback.studentId, ctx.user.id),
              eq(studentFeedback.classId, input.classId),
              eq(studentFeedback.type, "question")
            )
          );

        const total = countResult[0]?.count || 0;
        const totalPages = Math.ceil(total / input.limit);

        return {
          data: feedbacks.map(f => ({
            id: f.id,
            questionId: f.targetId,
            rating: f.rating,
            comment: f.comment,
            createdAt: f.createdAt,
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
        console.error("Get feedback history error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get feedback history",
        });
      }
    }),

  /**
   * Get feedback summary for a class
   */
  getClassFeedbackSummary: protectedProcedure
    .input(z.object({
      classId: z.number(),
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
        // Get all question feedback for the class
        const allFeedback = await db
          .select()
          .from(studentFeedback)
          .where(
            and(
              eq(studentFeedback.classId, input.classId),
              eq(studentFeedback.type, "question")
            )
          );

        if (allFeedback.length === 0) {
          return {
            totalFeedback: 0,
            averageRating: 0,
            ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
            topQuestions: [],
            lowRatedQuestions: [],
          };
        }

        // Calculate statistics
        const totalFeedback = allFeedback.length;
        const averageRating =
          allFeedback.reduce((sum, f) => sum + (f.rating || 0), 0) /
          totalFeedback;

        // Calculate rating distribution
        const ratingDistribution: Record<number, number> = {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0,
        };
        allFeedback.forEach(f => {
          if (f.rating && f.rating >= 1 && f.rating <= 5) {
            ratingDistribution[f.rating]++;
          }
        });

        // Get top rated questions
        const questionRatings: Record<number, { total: number; count: number }> =
          {};
        allFeedback.forEach(f => {
          if (f.targetId) {
            if (!questionRatings[f.targetId]) {
              questionRatings[f.targetId] = { total: 0, count: 0 };
            }
            questionRatings[f.targetId].total += f.rating || 0;
            questionRatings[f.targetId].count++;
          }
        });

        const questionAvgRatings = Object.entries(questionRatings)
          .map(([qId, data]) => ({
            questionId: parseInt(qId),
            averageRating: data.total / data.count,
            feedbackCount: data.count,
          }))
          .sort((a, b) => b.averageRating - a.averageRating);

        return {
          totalFeedback,
          averageRating,
          ratingDistribution,
          topQuestions: questionAvgRatings.slice(0, 5),
          lowRatedQuestions: questionAvgRatings
            .filter(q => q.averageRating < 3)
            .slice(0, 5),
        };
      } catch (error) {
        console.error("Get class feedback summary error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get feedback summary",
        });
      }
    }),
});

/**
 * Helper function to update feedback statistics
 */
async function updateFeedbackStats(
  db: any,
  classId: number,
  questionId: number
) {
  try {
    // Get all feedback for this question
    const allFeedback = await db
      .select()
      .from(studentFeedback)
      .where(
        and(
          eq(studentFeedback.classId, classId),
          eq(studentFeedback.type, "question"),
          eq(studentFeedback.targetId, questionId)
        )
      );

    if (allFeedback.length === 0) return;

    // Calculate statistics
    const totalFeedback = allFeedback.length;
    const averageRating =
      allFeedback.reduce((sum: number, f: any) => sum + (f.rating || 0), 0) /
      totalFeedback;

    // Calculate rating distribution
    const ratingDistribution: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    allFeedback.forEach((f: any) => {
      if (f.rating && f.rating >= 1 && f.rating <= 5) {
        ratingDistribution[f.rating]++;
      }
    });

    // Update or insert stats
    const existingStats = await db
      .select()
      .from(feedbackStats)
      .where(
        and(
          eq(feedbackStats.classId, classId),
          eq(feedbackStats.type, "question"),
          eq(feedbackStats.targetId, questionId)
        )
      );

    if (existingStats.length > 0) {
      await db
        .update(feedbackStats)
        .set({
          totalFeedback,
          avgRating: averageRating.toFixed(2),
          ratingDistribution,
          lastUpdated: new Date(),
        })
        .where(
          and(
            eq(feedbackStats.classId, classId),
            eq(feedbackStats.type, "question"),
            eq(feedbackStats.targetId, questionId)
          )
        );
    } else {
      await db.insert(feedbackStats).values({
        classId,
        type: "question",
        targetId: questionId,
        totalFeedback,
        avgRating: averageRating.toFixed(2),
        ratingDistribution,
        lastUpdated: new Date(),
      });
    }
  } catch (error) {
    console.error("Update feedback stats error:", error);
  }
}
