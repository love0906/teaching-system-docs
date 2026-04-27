import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";

export const gradingRouter = router({
  autoGradeAssignment: publicProcedure
    .input(z.object({
      assignmentId: z.number(),
      submissionId: z.number(),
      studentAnswer: z.string(),
      expectedAnswer: z.string(),
      rubric: z.string().optional(),
      totalPoints: z.number().default(100),
    }))
    .mutation(async ({ input }) => {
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
- strengths: 优点数组
- weaknesses: 缺点数组
- suggestions: 改进建议数组
- feedback: 详细反馈说明`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教师，擅长根据标准答案和评分标准对学生答案进行公平、客观的评分。"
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
          content = (textContent as any)?.text || "{}";
        } else {
          content = "{}";
        }
        
        const gradingResult = JSON.parse(content);
        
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

  getGradingHistory: publicProcedure
    .input(z.object({
      submissionId: z.number().optional(),
      assignmentId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        {
          id: 1,
          assignmentId: 1,
          submissionId: 1,
          score: 85,
          percentage: 85,
          feedback: "很好的答案",
          gradedAt: new Date(),
        },
      ];
    }),
});
