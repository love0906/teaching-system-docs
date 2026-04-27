import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { studentProfiles } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const profileRouter = router({
  updateProfile: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      learningAbilityScore: z.number().min(0).max(100).optional(),
      employmentCity: z.string().optional(),
      employmentCompany: z.string().optional(),
      employmentSalary: z.string().optional(),
      employmentIndustry: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      try {
        return {
          success: true,
          studentId: input.studentId,
          learningAbilityScore: input.learningAbilityScore,
          employmentCity: input.employmentCity,
          employmentCompany: input.employmentCompany,
          employmentSalary: input.employmentSalary,
          employmentIndustry: input.employmentIndustry,
          updatedAt: new Date(),
        };
      } catch (error) {
        console.error("Error updating profile:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update profile",
        });
      }
    }),

  getProfile: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      return {
        studentId: input.studentId,
        learningAbilityScore: 85,
        employmentCity: "北京",
        employmentCompany: "字节跳动",
        employmentSalary: "30k-40k",
        employmentIndustry: "互联网",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }),

  listProfiles: protectedProcedure
    .input(z.object({
      classId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return [
        {
          studentId: 1,
          name: "张三",
          learningAbilityScore: 85,
          employmentCity: "北京",
          employmentCompany: "字节跳动",
          employmentSalary: "30k-40k",
          employmentIndustry: "互联网",
        },
        {
          studentId: 2,
          name: "李四",
          learningAbilityScore: 78,
          employmentCity: "上海",
          employmentCompany: "阿里巴巴",
          employmentSalary: "25k-35k",
          employmentIndustry: "电商",
        },
      ];
    }),
});
