import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { studentFeedback, teacherEvaluations, feedbackStats } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const feedbackRouter = router({
  /**
   * 提交学生反馈
   */
  submitStudentFeedback: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        type: z.enum(["knowledge_point", "teaching", "question", "llm_explanation"]),
        targetId: z.number().optional(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const feedback = await db.insert(studentFeedback).values({
        studentId: ctx.user.id,
        classId: input.classId,
        type: input.type,
        targetId: input.targetId,
        rating: input.rating,
        comment: input.comment,
      });

      // 更新反馈统计
      await updateFeedbackStats(input.classId, input.type, input.targetId);

      return {
        success: true,
        message: "反馈已提交",
      };
    }),

  /**
   * 获取班级反馈列表
   */
  getClassFeedback: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        type: z.enum(["knowledge_point", "teaching", "question", "llm_explanation"]).optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const query = db.select().from(studentFeedback).where(eq(studentFeedback.classId, input.classId));

      if (input.type) {
        const filtered = (query as any).where(eq(studentFeedback.type, input.type as any));
        return await filtered
          .orderBy(desc(studentFeedback.createdAt))
          .limit(input.limit)
          .offset(input.offset);
      }

      return await (query as any)
        .orderBy(desc(studentFeedback.createdAt))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /**
   * 获取反馈统计
   */
  getFeedbackStats: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        type: z.enum(["knowledge_point", "teaching", "question", "overall"]).optional(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      if (input.type) {
        return await db
          .select()
          .from(feedbackStats)
          .where(and(eq(feedbackStats.classId, input.classId), eq(feedbackStats.type, input.type as any)));
      }

      return await db
        .select()
        .from(feedbackStats)
        .where(eq(feedbackStats.classId, input.classId));
    }),

  /**
   * 提交教师评价
   */
  submitTeacherEvaluation: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        classId: z.number(),
        participationScore: z.number().min(1).max(5).optional(),
        understandingScore: z.number().min(1).max(5).optional(),
        progressScore: z.number().min(1).max(5).optional(),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      // 检查是否已有评价，有则更新，无则创建
      const existing = await db
        .select()
        .from(teacherEvaluations)
        .where(
          and(
            eq(teacherEvaluations.studentId, input.studentId),
            eq(teacherEvaluations.classId, input.classId),
            eq(teacherEvaluations.teacherId, ctx.user.id)
          )
        );

      if (existing.length > 0) {
        await db
          .update(teacherEvaluations)
          .set({
            participationScore: input.participationScore,
            understandingScore: input.understandingScore,
            progressScore: input.progressScore,
            comment: input.comment,
            updatedAt: new Date(),
          })
          .where(eq(teacherEvaluations.id, existing[0].id));

        return {
          success: true,
          message: "评价已更新",
        };
      }

      await db.insert(teacherEvaluations).values({
        teacherId: ctx.user.id,
        studentId: input.studentId,
        classId: input.classId,
        participationScore: input.participationScore,
        understandingScore: input.understandingScore,
        progressScore: input.progressScore,
        comment: input.comment,
      });

      return {
        success: true,
        message: "评价已提交",
      };
    }),

  /**
   * 获取学生的教师评价
   */
  getStudentEvaluations: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        classId: z.number(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      return await db
        .select()
        .from(teacherEvaluations)
        .where(
          and(
            eq(teacherEvaluations.studentId, input.studentId),
            eq(teacherEvaluations.classId, input.classId)
          )
        );
    }),

  /**
   * 获取班级所有学生的评价统计
   */
  getClassEvaluationStats: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { totalStudents: 0, avgParticipation: 0, avgUnderstanding: 0, avgProgress: 0 };
      
      const evals = await db
        .select()
        .from(teacherEvaluations)
        .where(eq(teacherEvaluations.classId, input.classId));

      // 计算平均分
      const stats = {
        totalStudents: new Set((evals as any[]).map((e: any) => e.studentId)).size,
        avgParticipation:
          (evals as any[]).filter((e: any) => e.participationScore).length > 0
            ? ((evals as any[]).reduce((sum: number, e: any) => sum + (e.participationScore || 0), 0) /
                (evals as any[]).filter((e: any) => e.participationScore).length)
            : 0,
        avgUnderstanding:
          (evals as any[]).filter((e: any) => e.understandingScore).length > 0
            ? ((evals as any[]).reduce((sum: number, e: any) => sum + (e.understandingScore || 0), 0) /
                (evals as any[]).filter((e: any) => e.understandingScore).length)
            : 0,
        avgProgress:
          (evals as any[]).filter((e: any) => e.progressScore).length > 0
            ? ((evals as any[]).reduce((sum: number, e: any) => sum + (e.progressScore || 0), 0) /
                (evals as any[]).filter((e: any) => e.progressScore).length)
            : 0,
      };

      return stats;
    }),

  /**
   * 获取学生的反馈历史
   */
  getStudentFeedbackHistory: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        classId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];
      
      return await (db
        .select()
        .from(studentFeedback)
        .where(
          and(
            eq(studentFeedback.studentId, input.studentId),
            eq(studentFeedback.classId, input.classId)
          )
        ) as any)
        .orderBy(desc(studentFeedback.createdAt))
        .limit(input.limit)
        .offset(input.offset);
    }),
});

/**
 * 更新反馈统计
 */
async function updateFeedbackStats(classId: number, type: string, targetId?: number) {
  const db = await getDb();
  if (!db) return;
  
  const feedbacks = await db
    .select()
    .from(studentFeedback)
    .where(
      and(
        eq(studentFeedback.classId, classId),
        eq(studentFeedback.type, type as any)
      )
    );

  if (feedbacks.length === 0) return;

  const ratings = feedbacks.filter((f: any) => f.rating).map((f: any) => f.rating!);
  const avgRating = ratings.length > 0 ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length : 0;

  // 计算评分分布
  const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  ratings.forEach((rating: number) => {
    ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
  });

  // 查找或创建统计记录
  const existing = await (db as any)
    .select()
    .from(feedbackStats)
    .where(
      and(
        eq(feedbackStats.classId, classId),
        eq(feedbackStats.type, type as any)
      )
    );

  if (existing.length > 0) {
    await (db as any)
      .update(feedbackStats)
      .set({
        totalFeedback: feedbacks.length,
        avgRating: parseFloat(avgRating.toFixed(2)),
        ratingDistribution,
        lastUpdated: new Date(),
      })
      .where(eq(feedbackStats.id, existing[0].id));
  } else {
    await (db as any).insert(feedbackStats).values({
      classId,
      type: type as any,
      totalFeedback: feedbacks.length,
      avgRating: parseFloat(avgRating.toFixed(2)),
      ratingDistribution,
    });
  }
}
