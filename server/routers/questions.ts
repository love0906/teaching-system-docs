import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";

export const questionRouter = router({
  generateByKnowledge: publicProcedure
    .input(z.object({
      knowledgePoint: z.string(),
      difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
      questionType: z.enum(["single_choice", "multiple_choice", "essay"]).default("single_choice"),
      count: z.number().default(5),
    }))
    .mutation(async ({ input }) => {
      try {
        const prompt = `根据以下要求生成${input.count}道${input.difficulty}难度的${input.questionType}题目：

知识点：${input.knowledgePoint}
难度：${input.difficulty}
题型：${input.questionType}

请返回一个 JSON 数组，每个题目包含以下字段：
- title: 题目标题
- type: 题型（single_choice/multiple_choice/essay）
- difficulty: 难度（easy/medium/hard）
- options: 选项数组（仅对选择题）
- answer: 答案
- explanation: 解释`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教育工作者，擅长根据知识点生成高质量的考试题目。"
            },
            {
              role: "user",
              content: prompt
            }
          ]
        });

        let content = "";
        const messageContent = response.choices[0]?.message?.content;
        if (typeof messageContent === 'string') {
          content = messageContent;
        } else if (Array.isArray(messageContent)) {
          const textContent = messageContent.find((c: any) => c.type === 'text');
          content = (textContent as any)?.text || "[]";
        } else {
          content = "[]";
        }
        
        const questions = JSON.parse(content);
        
        return {
          success: true,
          count: questions.length,
          questions: questions,
        };
      } catch (error) {
        console.error("Error generating questions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate questions",
        });
      }
    }),

  list: publicProcedure
    .input(z.object({
      knowledgePointId: z.number().optional(),
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        { id: 1, title: "Python 基础题 1", difficulty: "easy", type: "single_choice" },
        { id: 2, title: "Python 基础题 2", difficulty: "medium", type: "multiple_choice" },
        { id: 3, title: "Python 基础题 3", difficulty: "hard", type: "essay" },
      ];
    }),
});
