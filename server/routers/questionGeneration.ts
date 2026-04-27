import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { questions, knowledgePoints } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Question Generation Router
 * 
 * Handles AI-powered question generation:
 * - Generate questions based on knowledge points
 * - Personalized question generation based on student learning
 * - Multiple question generation strategies
 * - Question recommendation engine
 */

export const questionGenerationRouter = router({
  /**
   * Generate questions using LLM
   */
  generateQuestions: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      knowledgePointId: z.number().optional(),
      count: z.number().min(1).max(10).default(5),
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]).optional(),
      topic: z.string(),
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
        const prompt = `请根据以下要求生成 ${input.count} 道${input.difficulty || ""}${input.type || ""}题目：

【课程主题】${input.topic}
${input.knowledgePointId ? `【知识点ID】${input.knowledgePointId}` : ""}
【难度】${input.difficulty || "中等"}
【题目类型】${input.type || "单选题"}

请返回一个 JSON 数组，每个对象包含以下字段：
- title: 题目标题
- content: 题目内容
- type: 题目类型 (single_choice/multiple_choice/short_answer/essay)
- difficulty: 难度 (easy/medium/hard)
- options: 选项数组（仅适用于选择题）
- answer: 标准答案
- explanation: 答案解释

确保返回有效的 JSON 数组格式。`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教育工作者，擅长根据知识点生成高质量的教学题目。请确保生成的题目符合教学要求。",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "generated_questions",
              strict: true,
              schema: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    content: { type: "string" },
                    type: { type: "string" },
                    difficulty: { type: "string" },
                    options: { type: "array", items: { type: "string" } },
                    answer: { type: "string" },
                    explanation: { type: "string" },
                  },
                  required: ["title", "content", "type", "difficulty", "answer"],
                  additionalProperties: false,
                },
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
          content = (textContent as any)?.text || "[]";
        }

        const generatedQuestions = JSON.parse(content);

        // Save generated questions to database
        let savedCount = 0;
        for (const q of generatedQuestions) {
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
              knowledgePointId: input.knowledgePointId,
              createdBy: ctx.user.id,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            savedCount++;
          } catch (error) {
            console.error(`Error saving generated question: ${q.title}`, error);
          }
        }

        return {
          success: true,
          generatedCount: generatedQuestions.length,
          savedCount,
          questions: generatedQuestions.slice(0, input.count),
        };
      } catch (error) {
        console.error("Error generating questions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate questions",
        });
      }
    }),

  /**
   * Generate personalized questions based on student learning
   */
  generatePersonalizedQuestions: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      studentId: z.number(),
      strategy: z.enum(["reinforce_weak", "random", "chapter_test"]).default("reinforce_weak"),
      count: z.number().min(1).max(10).default(5),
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
        let strategyDescription = "";
        switch (input.strategy) {
          case "reinforce_weak":
            strategyDescription = "根据学生的弱点知识点生成强化题目";
            break;
          case "random":
            strategyDescription = "随机生成综合题目";
            break;
          case "chapter_test":
            strategyDescription = "生成章节测试题目";
            break;
        }

        const prompt = `请根据以下要求为学生 ${input.studentId} 生成 ${input.count} 道个性化题目：

【生成策略】${strategyDescription}
【课程ID】${input.courseId}

请返回一个 JSON 数组，每个对象包含以下字段：
- title: 题目标题
- content: 题目内容
- type: 题目类型 (single_choice/multiple_choice/short_answer/essay)
- difficulty: 难度 (easy/medium/hard)
- options: 选项数组（仅适用于选择题）
- answer: 标准答案
- explanation: 答案解释
- reason: 推荐理由

确保返回有效的 JSON 数组格式。`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教育工作者，擅长根据学生学情生成个性化的学习题目。",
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
          content = (textContent as any)?.text || "[]";
        }

        const generatedQuestions = JSON.parse(content);

        return {
          success: true,
          strategy: input.strategy,
          generatedCount: generatedQuestions.length,
          questions: generatedQuestions.slice(0, input.count),
        };
      } catch (error) {
        console.error("Error generating personalized questions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate personalized questions",
        });
      }
    }),

  /**
   * Get question recommendations
   */
  getQuestionRecommendations: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      studentId: z.number().optional(),
      limit: z.number().default(5),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        // Get all questions for the course
        const allQuestions = await db
          .select()
          .from(questions)
          .where(eq(questions.courseId, input.courseId));

        // Simple recommendation: prioritize medium difficulty and diverse types
        const recommendations = allQuestions
          .filter((q: any) => q.difficulty === "medium")
          .slice(0, input.limit)
          .map((q: any) => ({
            id: q.id,
            title: q.title,
            type: q.type,
            difficulty: q.difficulty,
            reason: "推荐学习此题目以巩固知识点",
          }));

        return recommendations;
      } catch (error) {
        console.error("Error getting question recommendations:", error);
        return [];
      }
    }),

  /**
   * Generate questions by chapter
   */
  generateChapterQuestions: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      chapterName: z.string(),
      count: z.number().min(1).max(10).default(5),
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
        const prompt = `请根据以下要求生成 ${input.count} 道章节测试题目：

【课程】${input.courseId}
【章节】${input.chapterName}

请生成一套完整的章节测试题目，包括：
- 2-3道简单题（巩固基础概念）
- 2-3道中等难度题（应用知识）
- 1-2道难题（深度理解）

请返回一个 JSON 数组，每个对象包含以下字段：
- title: 题目标题
- content: 题目内容
- type: 题目类型 (single_choice/multiple_choice/short_answer/essay)
- difficulty: 难度 (easy/medium/hard)
- options: 选项数组（仅适用于选择题）
- answer: 标准答案
- explanation: 答案解释

确保返回有效的 JSON 数组格式。`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教学设计师，擅长为章节设计完整的测试题目。",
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
          content = (textContent as any)?.text || "[]";
        }

        const generatedQuestions = JSON.parse(content);

        // Save to database
        let savedCount = 0;
        for (const q of generatedQuestions) {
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
              createdBy: ctx.user.id,
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            savedCount++;
          } catch (error) {
            console.error(`Error saving chapter question: ${q.title}`, error);
          }
        }

        return {
          success: true,
          chapter: input.chapterName,
          generatedCount: generatedQuestions.length,
          savedCount,
          questions: generatedQuestions.slice(0, input.count),
        };
      } catch (error) {
        console.error("Error generating chapter questions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate chapter questions",
        });
      }
    }),
});
