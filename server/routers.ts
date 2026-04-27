import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { TRPCError } from "@trpc/server";
import { questionRouter } from "./routers/questions";
import { gradingRouter } from "./routers/grading";
import { profileRouter } from "./routers/profiles";
import { assignmentsRouter } from "./routers/assignments";
import { classMembersRouter } from "./routers/classMembers";
import { analyticsRouter } from "./routers/analytics";
import { questionBankRouter } from "./routers/questionBank";
import { questionGenerationRouter } from "./routers/questionGeneration";
import { knowledgeGraphRouter } from "./routers/knowledgeGraph";
import { feedbackRouter } from "./routers/feedback";
import { todoItemsRouter } from "./routers/todoItems";
import { aiTutorRouter } from "./routers/aiTutor";
import { aiRecommendationsRouter } from "./routers/aiRecommendations";
import { questionSearchRouter } from "./routers/questionSearch";
import { questionFeedbackRouter } from "./routers/questionFeedback";
// import { studentProfileManagementRouter } from "./routers/studentProfileManagement";

// Classes Router
const classRouter = router({
  create: protectedProcedure
    .input(z.object({
      name: z.string(),
      courseId: z.number(),
      startDate: z.date().optional(),
      expectedEndDate: z.date().optional(),
      classSize: z.number().optional(),
      currentStage: z.enum(["preparatory", "learning", "project", "graduation"]).default("learning"),
    }))
    .mutation(async ({ input }) => {
      return {
        id: 1,
        name: input.name,
        courseId: input.courseId,
        startDate: input.startDate,
        expectedEndDate: input.expectedEndDate,
        classSize: input.classSize || 0,
        currentStage: input.currentStage,
        createdAt: new Date(),
      };
    }),

  list: publicProcedure
    .input(z.object({ limit: z.number().default(10), offset: z.number().default(0) }))
    .query(async ({ input }) => {
      return [
        { id: 1, name: "Python 基础班 - 第1期", courseId: 1, classSize: 30, currentStage: "learning" },
        { id: 2, name: "Python 基础班 - 第2期", courseId: 1, classSize: 28, currentStage: "project" },
      ];
    }),

  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return {
        id: input.id,
        name: "Python 基础班",
        courseId: 1,
        classSize: 30,
        currentStage: "learning",
        startDate: new Date("2026-01-01"),
        expectedEndDate: new Date("2026-06-01"),
      };
    }),

  update: publicProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      classSize: z.number().optional(),
      currentStage: z.enum(["preparatory", "learning", "project", "graduation"]).optional(),
      actualEndDate: z.date().optional(),
    }))
    .mutation(async ({ input }) => {
      return { success: true, id: input.id };
    }),
});

// Assignments Router
const assignmentRouter = router({
  create: publicProcedure
    .input(z.object({
      classId: z.number(),
      title: z.string(),
      description: z.string().optional(),
      dueDate: z.date(),
      totalPoints: z.number().default(100),
    }))
    .mutation(async ({ input }) => {
      return {
        id: 1,
        classId: input.classId,
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        totalPoints: input.totalPoints,
        createdAt: new Date(),
      };
    }),

  list: publicProcedure
    .input(z.object({
      classId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        { id: 1, title: "作业1：Python 基础", dueDate: new Date(), status: "pending" },
        { id: 2, title: "作业2：函数和模块", dueDate: new Date(), status: "submitted" },
      ];
    }),

  submitAssignment: publicProcedure
    .input(z.object({
      assignmentId: z.number(),
      studentId: z.number(),
      content: z.string(),
    }))
    .mutation(async ({ input }) => {
      return {
        success: true,
        submissionId: 1,
        assignmentId: input.assignmentId,
        studentId: input.studentId,
        submittedAt: new Date(),
      };
    }),

  getSubmissions: publicProcedure
    .input(z.object({
      assignmentId: z.number(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        { id: 1, studentId: 1, studentName: "张三", submittedAt: new Date(), status: "submitted" },
        { id: 2, studentId: 2, studentName: "李四", submittedAt: new Date(), status: "graded" },
      ];
    }),
});

// Student Profile Router (using existing profileRouter)
const studentProfileRouter = profileRouter;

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
  classMembers: classMembersRouter,
  assignments: assignmentsRouter,
  profiles: profileRouter,
  // studentProfile: studentProfileRouter,
  questions: questionRouter,
  grading: gradingRouter,
  analytics: analyticsRouter,
  questionBank: questionBankRouter,
  questionGeneration: questionGenerationRouter,
  knowledgeGraph: knowledgeGraphRouter,
  feedback: feedbackRouter,
  todoItems: todoItemsRouter,
  aiTutor: aiTutorRouter,
  aiRecommendations: aiRecommendationsRouter,
  questionSearch: questionSearchRouter,
  questionFeedback: questionFeedbackRouter,
  // studentProfileManagement: studentProfileManagementRouter,
});

export type AppRouter = typeof appRouter;

export default appRouter;
