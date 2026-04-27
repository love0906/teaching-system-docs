import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import * as db from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";

// 班级管理 Router
const classRouter = router({
  getTeacherClasses: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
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
      if (ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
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
      const classData = await db.getClassById(input.classId);
      if (!classData || classData.teacherId !== ctx.user?.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const { classId, ...updateData } = input;
      return db.updateClass(classId, updateData);
    }),

  getMembers: protectedProcedure
    .input(z.object({ classId: z.number() }))
    .query(async ({ input }) => db.getClassMembers(input.classId)),

  addStudent: protectedProcedure
    .input(z.object({ classId: z.number(), studentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const classData = await db.getClassById(input.classId);
      if (!classData || classData.teacherId !== ctx.user?.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.addStudentToClass(input.classId, input.studentId);
    }),
});

// 学生档案 Router
const studentProfileRouter = router({
  getProfile: protectedProcedure
    .input(z.object({ studentId: z.number() }))
    .query(async ({ input }) => db.getStudentProfile(input.studentId)),

  updateProfile: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        education: z.string().optional(),
        learningAbilityScore: z.number().min(0).max(10).optional(),
        employmentCity: z.string().optional(),
        employmentCompany: z.string().optional(),
        employmentSalary: z.string().optional(),
        employmentIndustry: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.id !== input.studentId && ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      const { studentId, ...profileData } = input;
      return db.createOrUpdateStudentProfile(studentId, profileData);
    }),
});

// 作业管理 Router
const assignmentRouter = router({
  getByClass: protectedProcedure
    .input(z.object({ classId: z.number() }))
    .query(async ({ input }) => db.getAssignmentsByClass(input.classId)),

  getAssignment: protectedProcedure
    .input(z.object({ assignmentId: z.number() }))
    .query(async ({ input }) => db.getAssignmentById(input.assignmentId)),

  create: protectedProcedure
    .input(
      z.object({
        classId: z.number(),
        title: z.string().min(1),
        content: z.string().optional(),
        dueDate: z.date(),
        maxScore: z.number().default(100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.createAssignment({ ...input, createdBy: ctx.user.id, status: "draft" });
    }),

  submit: protectedProcedure
    .input(z.object({ assignmentId: z.number(), content: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "student" && ctx.user?.role !== "teacher") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.submitAssignment({ ...input, studentId: ctx.user.id, status: "submitted" });
    }),

  grade: protectedProcedure
    .input(z.object({ submissionId: z.number(), score: z.number().min(0), feedback: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.gradeSubmission(input.submissionId, input.score, input.feedback, ctx.user.id);
    }),
});

// 题库管理 Router
const questionRouter = router({
  getByCourse: protectedProcedure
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
      if (ctx.user?.role !== "teacher" && ctx.user?.role !== "student" && ctx.user?.role !== "teacher" && ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return db.createQuestion({ ...input, createdBy: ctx.user.id });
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
