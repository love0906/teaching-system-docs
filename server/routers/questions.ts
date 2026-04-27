import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";

export const questionRouter = router({
  // 生成题库
  generateQuestions: publicProcedure
    .input(z.object({
      knowledgePoints: z.array(z.string()),
      difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
      questionType: z.enum(["multiple_choice", "short_answer", "essay"]).default("multiple_choice"),
      count: z.number().min(1).max(50).default(10),
      classId: z.number(),
    }))
    .mutation(async ({ input }) => {
      try {
        const prompt = `请生成${input.count}道${input.difficulty === "easy" ? "简单" : input.difficulty === "medium" ? "中等" : "困难"}的${
          input.questionType === "multiple_choice" ? "选择题" : input.questionType === "short_answer" ? "简答题" : "论述题"
        }，涵盖以下知识点：${input.knowledgePoints.join("、")}

请返回一个 JSON 数组，每个题目包含以下字段：
- id: 题目ID（1-${input.count}）
- title: 题目内容
- type: 题型（multiple_choice/short_answer/essay）
- difficulty: 难度（easy/medium/hard）
- options: 选项数组（仅选择题）
- answer: 标准答案
- explanation: 解析说明
- knowledgePoints: 涉及的知识点数组`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "你是一个专业的教师，擅长根据知识点生成高质量的教学题目。"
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
          classId: input.classId,
          questionsGenerated: questions.length,
          questions: questions,
          generatedAt: new Date(),
        };
      } catch (error) {
        console.error("Error generating questions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate questions",
        });
      }
    }),

  // 保存生成的题库
  saveQuestionBank: publicProcedure
    .input(z.object({
      classId: z.number(),
      name: z.string(),
      description: z.string().optional(),
      questions: z.array(z.object({
        title: z.string(),
        type: z.string(),
        difficulty: z.string(),
        options: z.array(z.string()).optional(),
        answer: z.string(),
        explanation: z.string(),
        knowledgePoints: z.array(z.string()),
      })),
    }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        bankId: Math.floor(Math.random() * 10000),
        classId: input.classId,
        name: input.name,
        questionCount: input.questions.length,
        createdAt: new Date(),
      };
    }),

  // 发布题库给学生
  publishQuestionBank: publicProcedure
    .input(z.object({
      bankId: z.number(),
      classId: z.number(),
      studentIds: z.array(z.number()).optional(),
      dueDate: z.date().optional(),
      allowReview: z.boolean().default(true),
    }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        bankId: input.bankId,
        classId: input.classId,
        publishedTo: input.studentIds?.length || 0,
        dueDate: input.dueDate,
        publishedAt: new Date(),
      };
    }),

  // 获取已发布的题库列表
  getPublishedBanks: publicProcedure
    .input(z.object({
      classId: z.number().optional(),
      studentId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        {
          id: 1,
          name: "Python 基础练习题库",
          description: "涵盖变量、数据类型、控制流等基础概念",
          questionCount: 20,
          difficulty: "easy",
          publishedAt: new Date(),
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: "active",
        },
        {
          id: 2,
          name: "函数和模块进阶题库",
          description: "深入学习函数定义、参数、返回值等",
          questionCount: 15,
          difficulty: "medium",
          publishedAt: new Date(),
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          status: "active",
        },
      ];
    }),

  // 学生获取题库详情
  getQuestionBankDetails: publicProcedure
    .input(z.object({
      bankId: z.number(),
      studentId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      return {
        id: input.bankId,
        name: "Python 基础练习题库",
        description: "涵盖变量、数据类型、控制流等基础概念",
        questions: [
          {
            id: 1,
            title: "以下哪个是 Python 中的有效变量名？",
            type: "multiple_choice",
            difficulty: "easy",
            options: ["2var", "_var", "var-name", "var name"],
            knowledgePoints: ["变量命名规则"],
          },
          {
            id: 2,
            title: "请解释 Python 中列表和元组的区别。",
            type: "short_answer",
            difficulty: "medium",
            knowledgePoints: ["数据结构"],
          },
        ],
        totalQuestions: 20,
        submissionStatus: "pending",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      };
    }),

  // 学生提交答题
  submitAnswers: publicProcedure
    .input(z.object({
      bankId: z.number(),
      studentId: z.number(),
      answers: z.array(z.object({
        questionId: z.number(),
        answer: z.string(),
      })),
    }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        submissionId: Math.floor(Math.random() * 100000),
        bankId: input.bankId,
        studentId: input.studentId,
        submittedAt: new Date(),
        answersCount: input.answers.length,
      };
    }),

  // 获取学生的答题记录
  getStudentAnswers: publicProcedure
    .input(z.object({
      bankId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      return {
        bankId: input.bankId,
        studentId: input.studentId,
        submissionId: 1,
        submittedAt: new Date(),
        answers: [
          { questionId: 1, answer: "B", correct: true },
          { questionId: 2, answer: "列表可变，元组不可变", correct: true },
        ],
        score: 95,
        totalQuestions: 20,
      };
    }),
});
