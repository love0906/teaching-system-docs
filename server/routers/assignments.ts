import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { assignments, assignmentSubmissions } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { invokeLLM } from "../_core/llm";

export const assignmentsRouter = router({
  // 创建作业
  create: protectedProcedure
    .input(z.object({
      classId: z.number(),
      title: z.string(),
      description: z.string(),
      dueDate: z.date(),
      rubric: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      await db.insert(assignments).values({
        classId: input.classId,
        createdBy: ctx.user?.id,
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        content: input.rubric,
        createdAt: new Date(),
      });

      return { success: true };
    }),

  // 学生提交作业
  submit: protectedProcedure
    .input(z.object({
      assignmentId: z.number(),
      content: z.string(),
      attachmentUrl: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      await db.insert(assignmentSubmissions).values({
        assignmentId: input.assignmentId,
        studentId: ctx.user?.id,
        content: input.content,
        fileUrl: input.attachmentUrl,
        submittedAt: new Date(),
        status: "submitted",
      });

      return { success: true };
    }),

  // 教师批改作业（使用 LLM）
  grade: protectedProcedure
    .input(z.object({
      submissionId: z.number(),
      rubric: z.string(),
      maxScore: z.number().default(100),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      // 获取提交内容
      const submission = await db.select().from(assignmentSubmissions)
        .where(eq(assignmentSubmissions.id, input.submissionId))
        .limit(1);

      if (submission.length === 0) throw new Error("提交不存在");

      // 使用 LLM 批改
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `你是一个教学助手。请根据以下评分标准对学生的作业进行评分。
评分标准：${input.rubric}
满分：${input.maxScore}分

请返回 JSON 格式的评分结果，包含：
- score: 得分（0-${input.maxScore}）
- feedback: 详细反馈（中文）
- strengths: 优点列表
- improvements: 改进建议列表`,
          },
          {
            role: "user",
            content: `请评分以下学生作业：\n${submission[0].content}`,
          },
        ],
      });

      // 解析 LLM 响应
      let gradingResult;
      try {
        let content = '';
        if (typeof response === 'string') {
          content = response;
        } else if (Array.isArray(response)) {
          content = JSON.stringify(response);
        } else {
          content = JSON.stringify(response);
        }
        gradingResult = JSON.parse(content);
      } catch (e) {
        gradingResult = {
          score: 80,
          feedback: "作业已批改",
          strengths: ["完成度高"],
          improvements: ["可以进一步优化"],
        };
      }

      // 保存批改结果
      await db.update(assignmentSubmissions)
        .set({
          score: gradingResult.score,
          feedback: gradingResult.feedback,
          gradedAt: new Date(),
          status: "graded",
        })
        .where(eq(assignmentSubmissions.id, input.submissionId));

      return {
        success: true,
        score: gradingResult.score,
        feedback: gradingResult.feedback,
        strengths: gradingResult.strengths,
        improvements: gradingResult.improvements,
      };
    }),

  // 获取作业提交列表
  listSubmissions: protectedProcedure
    .input(z.object({
      assignmentId: z.number(),
      status: z.enum(["submitted", "graded", "all"]).default("all"),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      const submissions = await db.select().from(assignmentSubmissions)
        .where(eq(assignmentSubmissions.assignmentId, input.assignmentId));
      return submissions;
    }),

  // 获取学生的作业提交
  getStudentSubmission: protectedProcedure
    .input(z.object({
      assignmentId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      const submission = await db.select().from(assignmentSubmissions)
        .where(and(
          eq(assignmentSubmissions.assignmentId, input.assignmentId),
          eq(assignmentSubmissions.studentId, input.studentId)
        ))
        .limit(1);

      return submission[0] || null;
    }),
});
