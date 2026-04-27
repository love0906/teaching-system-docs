import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { assignmentSubmissions, studentFeedback } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Grading Router
 * 
 * Handles automatic grading and feedback:
 * - Auto-grade assignments using LLM
 * - Save grading results to database
 * - Get grading history
 * - Manage student feedback
 */

export const gradingRouter = router({
  /**
   * Auto-grade an assignment submission using LLM
   */
  autoGradeAssignment: protectedProcedure
    .input(z.object({
      assignmentId: z.number(),
      submissionId: z.number(),
      studentAnswer: z.string(),
      expectedAnswer: z.string(),
      rubric: z.string().optional(),
      totalPoints: z.number().default(100),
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
        const rubricText = input.rubric || "根据答案的准确性、完整性和清晰度进行评分";
        
        const prompt = `请根据以下标准对学生的答案进行批改和评分：

【评分标准】
${rubricText}

【满分】${input.totalPoints}分

【标准答案】
${input.expectedAnswer}

【学生答案】
${input.studentAnswer}

请返回一个 JSON 对象，包含以下字段：
- score: 得分（0-${input.totalPoints}）
- percentage: 百分比（0-100）
- strengths: 优点数组（每个优点用字符串表示）
- weaknesses: 缺点数组（每个缺点用字符串表示）
- suggestions: 改进建议数组（每个建议用字符串表示）
- feedback: 详细反馈说明`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教师，擅长根据标准答案和评分标准对学生答案进行公平、客观的评分。请确保返回有效的 JSON 格式。",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "grading_result",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  score: { type: "number" },
                  percentage: { type: "number" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  suggestions: { type: "array", items: { type: "string" } },
                  feedback: { type: "string" },
                },
                required: ["score", "percentage", "feedback"],
                additionalProperties: false,
              },
            },
          },
        });

        let content = "";
        const messageContent = response.choices[0]?.message?.content;
        if (typeof messageContent === "string") {
          content = messageContent;
        } else if (Array.isArray(messageContent)) {
          const textContent = messageContent.find((c: any) => c.type === "text");
          content = (textContent as any)?.text || "{}";
        } else {
          content = "{}";
        }

        const gradingResult = JSON.parse(content);

        // Save grading result to database
        await db
          .update(assignmentSubmissions)
          .set({
            score: gradingResult.score.toString(),
            feedback: gradingResult.feedback,
            status: "graded",
            gradedBy: ctx.user.id,
            gradedAt: new Date(),
          })
          .where(eq(assignmentSubmissions.id, input.submissionId));

        // Note: studentFeedback table has different schema for teaching feedback
        // Grading feedback is stored in assignmentSubmissions.feedback field

        return {
          success: true,
          assignmentId: input.assignmentId,
          submissionId: input.submissionId,
          score: gradingResult.score || 0,
          percentage: gradingResult.percentage || 0,
          strengths: gradingResult.strengths || [],
          weaknesses: gradingResult.weaknesses || [],
          suggestions: gradingResult.suggestions || [],
          feedback: gradingResult.feedback || "",
          gradedAt: new Date(),
        };
      } catch (error) {
        console.error("Error grading assignment:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to grade assignment",
        });
      }
    }),

  /**
   * Get grading history for a submission or assignment
   */
  getGradingHistory: protectedProcedure
    .input(z.object({
      submissionId: z.number().optional(),
      assignmentId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        let query = db.select().from(assignmentSubmissions) as any;

        if (input.submissionId) {
          query = query.where(eq(assignmentSubmissions.id, input.submissionId));
        } else if (input.assignmentId) {
          query = query.where(eq(assignmentSubmissions.assignmentId, input.assignmentId));
        }

        const submissions = await query
          .where(eq(assignmentSubmissions.status, "graded"))
          .limit(input.limit)
          .offset(input.offset);

        return submissions.map((sub: any) => ({
          id: sub.id,
          assignmentId: sub.assignmentId,
          submissionId: sub.id,
          studentId: sub.studentId,
          score: parseFloat(sub.score || "0"),
          feedback: sub.feedback,
          gradedAt: sub.gradedAt,
        }));
      } catch (error) {
        console.error("Error getting grading history:", error);
        return [];
      }
    }),

  /**
   * Get detailed feedback for a submission
   */
  getSubmissionFeedback: protectedProcedure
    .input(z.object({
      submissionId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const submission = await db
          .select()
          .from(assignmentSubmissions)
          .where(eq(assignmentSubmissions.id, input.submissionId))
          .limit(1);

        if (submission.length === 0) {
          return null;
        }

        const sub = submission[0];
        return {
          submissionId: sub.id,
          studentId: sub.studentId,
          assignmentId: sub.assignmentId,
          score: parseFloat(sub.score || "0"),
          feedback: sub.feedback,
          status: sub.status,
          gradedAt: sub.gradedAt,
        };
      } catch (error) {
        console.error("Error getting feedback:", error);
        return null;
      }
    }),

  /**
   * Batch grade multiple submissions
   */
  batchGradeSubmissions: protectedProcedure
    .input(z.object({
      submissions: z.array(
        z.object({
          submissionId: z.number(),
          assignmentId: z.number(),
          studentAnswer: z.string(),
          expectedAnswer: z.string(),
          rubric: z.string().optional(),
          totalPoints: z.number().default(100),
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
        const results = [];

        for (const sub of input.submissions) {
          try {
            const rubricText = sub.rubric || "根据答案的准确性、完整性和清晰度进行评分";

            const prompt = `请根据以下标准对学生的答案进行批改和评分：

【评分标准】
${rubricText}

【满分】${sub.totalPoints}分

【标准答案】
${sub.expectedAnswer}

【学生答案】
${sub.studentAnswer}

请返回一个 JSON 对象，包含以下字段：
- score: 得分（0-${sub.totalPoints}）
- percentage: 百分比（0-100）
- feedback: 详细反馈说明`;

            const response = await invokeLLM({
              messages: [
                {
                  role: "system",
                  content: "你是一个专业的教师，擅长对学生答案进行公平、客观的评分。",
                },
                {
                  role: "user",
                  content: prompt,
                },
              ],
            });

            let content = "";
            const messageContent = response.choices[0]?.message?.content;
            if (typeof messageContent === "string") {
              content = messageContent;
            } else if (Array.isArray(messageContent)) {
              const textContent = messageContent.find((c: any) => c.type === "text");
              content = (textContent as any)?.text || "{}";
            }

            const gradingResult = JSON.parse(content);

            // Save to database
            await db
              .update(assignmentSubmissions)
              .set({
                score: gradingResult.score.toString(),
                feedback: gradingResult.feedback || "",
                status: "graded",
                gradedBy: ctx.user.id,
                gradedAt: new Date(),
              })
              .where(eq(assignmentSubmissions.id, sub.submissionId));

            results.push({
              submissionId: sub.submissionId,
              success: true,
              score: gradingResult.score,
            });
            successCount++;
          } catch (error) {
            console.error(`Error grading submission ${sub.submissionId}:`, error);
            results.push({
              submissionId: sub.submissionId,
              success: false,
              error: "Grading failed",
            });
            errorCount++;
          }
        }

        return {
          success: true,
          successCount,
          errorCount,
          total: input.submissions.length,
          results,
        };
      } catch (error) {
        console.error("Error in batch grading:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to batch grade submissions",
        });
      }
    }),

  /**
   * Get grading statistics for an assignment
   */
  getAssignmentStats: protectedProcedure
    .input(z.object({
      assignmentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const submissions = await db
          .select()
          .from(assignmentSubmissions)
          .where(eq(assignmentSubmissions.assignmentId, input.assignmentId));

        if (submissions.length === 0) {
          return {
            totalSubmissions: 0,
            gradedCount: 0,
            avgScore: 0,
            maxScore: 0,
            minScore: 0,
          };
        }

        const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
        const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

        return {
          totalSubmissions: submissions.length,
          gradedCount: gradedSubmissions.length,
          avgScore: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
          maxScore: scores.length > 0 ? Math.max(...scores) : 0,
          minScore: scores.length > 0 ? Math.min(...scores) : 0,
        };
      } catch (error) {
        console.error("Error getting assignment stats:", error);
        return null;
      }
    }),
});
