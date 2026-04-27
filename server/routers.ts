import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import * as db from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "./_core/llm";

// 班级管理 Router
const classRouter = router({
  getTeacherClasses: protectedProcedure.query(async ({ ctx }) => {
    return db.getClassesByTeacher(ctx.user.id);
  }),

  getClass: protectedProcedure
    .input(z.object({ classId: z.number() }))
    .query(async ({ input }) => db.getClassById(input.classId)),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        courseId: z.number().optional(),
        classSize: z.number().default(0),
        startDate: z.date().optional(),
        expectedEndDate: z.date().optional(),
        currentStage: z.enum(["预科", "学习", "项目", "结业"]).default("学习"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.createClass({ ...input, teacherId: ctx.user.id });
    }),

  update: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        name: z.string().optional(),
        classSize: z.number().optional(),
        currentStage: z.enum(["预科", "学习", "项目", "结业"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.updateClass(input.classId, input);
    }),
});

// 学生档案 Router
const studentProfileRouter = router({
  getProfile: protectedProcedure
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => db.getStudentProfile(input.studentId)),

  update: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        learningAbilityScore: z.number().optional(),
        employmentCity: z.string().optional(),
        employmentCompany: z.string().optional(),
        employmentSalary: z.string().optional(),
        employmentIndustry: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});

// 作业管理 Router
const assignmentRouter = router({
  getClassAssignments: protectedProcedure
    .input(z.object({ classId: z.number() }))
    .query(async ({ input }) => db.getAssignmentsByClass(input.classId)),

  create: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        title: z.string().min(1),
        description: z.string(),
        dueDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.createAssignment({ ...input, createdBy: ctx.user.id });
    }),

  submitAssignment: protectedProcedure
    .input(
      z.object({
        assignmentId: z.number(),
        content: z.string(),
        fileUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.submitAssignment({
        assignmentId: input.assignmentId,
        studentId: ctx.user.id,
        content: input.content,
        fileUrl: input.fileUrl,
      });
    }),

  gradeSubmission: protectedProcedure
    .input(
      z.object({
        submissionId: z.number(),
        score: z.number().min(0).max(100),
        feedback: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return { success: true };
    }),
});

// 题库管理 Router
const questionRouter = router({
  getQuestionsByCourse: publicProcedure
    .input(z.object({ courseId: z.number() }))
    .query(async ({ input }) => db.getQuestionsByCourse(input.courseId)),

  create: protectedProcedure
    .input(
      z.object({
        courseId: z.number(),
        title: z.string().min(1),
        content: z.string(),
        type: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]),
        difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
        answer: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return db.createQuestion({ ...input, createdBy: ctx.user.id });
    }),

  // AI 自动生成题库
  generateByKnowledge: protectedProcedure
    .input(z.object({
      knowledgePointId: z.number(),
      knowledgeTitle: z.string(),
      knowledgeDescription: z.string(),
      questionCount: z.number().min(1).max(10),
      difficulty: z.enum(["easy", "medium", "hard"]),
      questionType: z.enum(["single_choice", "multiple_choice", "short_answer", "essay"]),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        const prompt = `根据以下知识点，生成${input.questionCount}道${
          input.difficulty === "easy" ? "简单" : input.difficulty === "medium" ? "中等" : "困难"
        }的${
          input.questionType === "single_choice" ? "单选题" :
          input.questionType === "multiple_choice" ? "多选题" :
          input.questionType === "short_answer" ? "简答题" : "论述题"
        }。

知识点标题: ${input.knowledgeTitle}
知识点描述: ${input.knowledgeDescription}

请按照以下 JSON 格式返回题目列表：
[
  {
    "title": "题目标题",
    "content": "题目内容",
    "options": ["选项1", "选项2", "选项3", "选项4"],
    "answer": "标准答案",
    "explanation": "答案解释"
  }
]

只返回 JSON 数组，不要其他文字。`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "你是一个专业的教学题库生成助手。根据知识点生成高质量的教学题目。" },
            { role: "user", content: prompt },
          ],
        });

        const contentValue = response.choices[0]?.message?.content;
        const content = typeof contentValue === 'string' ? contentValue : "[]";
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

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  classes: classRouter,
  studentProfile: studentProfileRouter,
  assignments: assignmentRouter,
  questions: questionRouter,
});

export type AppRouter = typeof appRouter;
