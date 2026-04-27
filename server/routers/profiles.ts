import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { studentProfiles, users, classMembers } from "../../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";

/**
 * Student Profile Router
 * 
 * Handles student profile management:
 * - Update student profile (learning ability, employment info)
 * - Get student profile
 * - List student profiles
 * - Bulk update profiles
 */

export const profileRouter = router({
  /**
   * Update a student's profile
   */
  updateProfile: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      learningAbilityScore: z.number().min(0).max(100).optional(),
      employmentCity: z.string().max(100).optional(),
      employmentCompany: z.string().max(255).optional(),
      employmentSalary: z.string().max(50).optional(),
      employmentIndustry: z.string().max(100).optional(),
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
        // Check if profile exists
        const existing = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        const updateData: any = {};
        if (input.learningAbilityScore !== undefined) {
          updateData.learningAbilityScore = input.learningAbilityScore;
        }
        if (input.employmentCity !== undefined) {
          updateData.employmentCity = input.employmentCity;
        }
        if (input.employmentCompany !== undefined) {
          updateData.employmentCompany = input.employmentCompany;
        }
        if (input.employmentSalary !== undefined) {
          updateData.employmentSalary = input.employmentSalary;
        }
        if (input.employmentIndustry !== undefined) {
          updateData.employmentIndustry = input.employmentIndustry;
        }

        if (existing.length > 0) {
          // Update existing profile
          await db
            .update(studentProfiles)
            .set(updateData)
            .where(eq(studentProfiles.studentId, input.studentId));
        } else {
          // Create new profile
          await db.insert(studentProfiles).values({
            studentId: input.studentId,
            ...updateData,
          });
        }

        return { success: true };
      } catch (error) {
        console.error("Error updating profile:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update profile",
        });
      }
    }),

  /**
   * Get a student's profile
   */
  getProfile: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const profile = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        if (profile.length === 0) {
          return null;
        }

        // Get user info
        const user = await db
          .select()
          .from(users)
          .where(eq(users.id, input.studentId))
          .limit(1);

        return {
          ...profile[0],
          userName: user[0]?.name || "Unknown",
        };
      } catch (error) {
        console.error("Error getting profile:", error);
        return null;
      }
    }),

  /**
   * List student profiles (optionally filtered by class)
   */
  listProfiles: protectedProcedure
    .input(z.object({
      classId: z.number().optional(),
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        let query = db.select().from(studentProfiles) as any;

        if (input.classId) {
          // Join with classMembers to filter by class
          const members = await db
            .select()
            .from(classMembers)
            .where(eq(classMembers.classId, input.classId));

          const studentIds = members.map((m) => m.studentId);
          if (studentIds.length === 0) return [];

          // Get profiles for these students
          if (studentIds.length > 0) {
            query = db
              .select()
              .from(studentProfiles)
              .where(inArray(studentProfiles.studentId, studentIds));
          }
        }

        const profiles = await query.limit(input.limit).offset(input.offset);

        // Get user info for each profile
        const enriched = await Promise.all(
          profiles.map(async (profile: any) => {
            const user = await db
              .select()
              .from(users)
              .where(eq(users.id, profile.studentId))
              .limit(1);

            return {
              ...profile,
              userName: user[0]?.name || "Unknown",
              userEmail: user[0]?.email || "",
            };
          })
        );

        return enriched;
      } catch (error) {
        console.error("Error listing profiles:", error);
        return [];
      }
    }),

  /**
   * Bulk update student profiles
   */
  bulkUpdateProfiles: protectedProcedure
    .input(z.object({
      updates: z.array(
        z.object({
          studentId: z.number(),
          learningAbilityScore: z.number().min(0).max(100).optional(),
          employmentCity: z.string().optional(),
          employmentCompany: z.string().optional(),
          employmentSalary: z.string().optional(),
          employmentIndustry: z.string().optional(),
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

        for (const update of input.updates) {
          try {
            const existing = await db
              .select()
              .from(studentProfiles)
              .where(eq(studentProfiles.studentId, update.studentId))
              .limit(1);

            const updateData: any = {};
            if (update.learningAbilityScore !== undefined) {
              updateData.learningAbilityScore = update.learningAbilityScore;
            }
            if (update.employmentCity !== undefined) {
              updateData.employmentCity = update.employmentCity;
            }
            if (update.employmentCompany !== undefined) {
              updateData.employmentCompany = update.employmentCompany;
            }
            if (update.employmentSalary !== undefined) {
              updateData.employmentSalary = update.employmentSalary;
            }
            if (update.employmentIndustry !== undefined) {
              updateData.employmentIndustry = update.employmentIndustry;
            }

            if (existing.length > 0) {
              await db
                .update(studentProfiles)
                .set(updateData)
                .where(eq(studentProfiles.studentId, update.studentId));
            } else {
              await db.insert(studentProfiles).values({
                studentId: update.studentId,
                ...updateData,
              });
            }

            successCount++;
          } catch (error) {
            console.error(
              `Error updating profile for student ${update.studentId}:`,
              error
            );
            errorCount++;
          }
        }

        return {
          success: true,
          successCount,
          errorCount,
          total: input.updates.length,
        };
      } catch (error) {
        console.error("Error in bulk update:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to bulk update profiles",
        });
      }
    }),

  /**
   * Get profile completeness
   */
  getProfileCompleteness: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { completenessPercentage: 0, items: [] };

      try {
        const profile = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        if (profile.length === 0) {
          return {
            completenessPercentage: 0,
            items: [
              { name: '基本信息', completed: false },
              { name: '学习能力评分', completed: false },
              { name: '就业信息', completed: false },
              { name: '毕业证', completed: false },
            ],
          };
        }

        const p = profile[0];
        const items = [
          { name: '基本信息', completed: !!p.studentId },
          { name: '学习能力评分', completed: !!p.learningAbilityScore },
          { name: '就业信息', completed: !!p.employmentCompany },
          { name: '毕业证', completed: false }, // Will check diplomas separately
        ];

        const completedCount = items.filter((i) => i.completed).length;
        const completenessPercentage = Math.round((completedCount / items.length) * 100);

        return { completenessPercentage, items };
      } catch (error) {
        console.error('Error getting profile completeness:', error);
        return { completenessPercentage: 0, items: [] };
      }
    }),

  /**
   * Get profile info
   */
  getProfileInfo: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const profile = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        if (profile.length === 0) {
          return null;
        }

        return profile[0];
      } catch (error) {
        console.error('Error getting profile info:', error);
        return null;
      }
    }),

  /**
   * Get student diplomas
   */
  getStudentDiplomas: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      // This is a placeholder - diplomas would be stored separately
      // For now, return empty array
      return {
        diplomas: [],
      };
    }),

  /**
   * Upload diploma
   */
  uploadDiploma: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      educationRecordId: z.number(),
      certificateNumber: z.string(),
      fileData: z.string(),
      fileName: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: 'UNAUTHORIZED' });
      }

      // This is a placeholder for diploma upload
      // In production, this would upload to S3 and store metadata
      return { success: true, diplomaId: 1 };
    }),

  /**
   * Verify diploma
   */
  verifyDiploma: protectedProcedure
    .input(z.object({
      diplomaId: z.number(),
      verificationMethod: z.enum(['manual', 'xuesinwang', 'school_api']),
      schoolName: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: 'UNAUTHORIZED' });
      }

      // This is a placeholder for diploma verification
      // In production, this would call external APIs
      return { success: true, verified: true };
    }),

  /**
   * Update profile info
   */
  updateProfileInfo: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      learningAbilityScore: z.number().min(0).max(100).optional(),
      employmentCity: z.string().max(100).optional(),
      employmentCompany: z.string().max(255).optional(),
      employmentSalary: z.string().max(50).optional(),
      employmentIndustry: z.string().max(100).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user?.id) {
        throw new TRPCError({ code: 'UNAUTHORIZED' });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Database connection failed',
        });
      }

      try {
        const existing = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        const updateData: any = {};
        if (input.learningAbilityScore !== undefined) {
          updateData.learningAbilityScore = input.learningAbilityScore;
        }
        if (input.employmentCity !== undefined) {
          updateData.employmentCity = input.employmentCity;
        }
        if (input.employmentCompany !== undefined) {
          updateData.employmentCompany = input.employmentCompany;
        }
        if (input.employmentSalary !== undefined) {
          updateData.employmentSalary = input.employmentSalary;
        }
        if (input.employmentIndustry !== undefined) {
          updateData.employmentIndustry = input.employmentIndustry;
        }

        if (existing.length > 0) {
          await db
            .update(studentProfiles)
            .set(updateData)
            .where(eq(studentProfiles.studentId, input.studentId));
        } else {
          await db.insert(studentProfiles).values({
            studentId: input.studentId,
            ...updateData,
          });
        }

        return { success: true };
      } catch (error) {
        console.error('Error updating profile info:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update profile info',
        });
      }
    }),

  /**
   * Get profile statistics for a class
   */
  getClassStats: protectedProcedure
    .input(z.object({
      classId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        // Get all members in class
        const members = await db
          .select()
          .from(classMembers)
          .where(eq(classMembers.classId, input.classId));

        if (members.length === 0) {
          return {
            totalStudents: 0,
            avgLearningScore: 0,
            employmentRate: 0,
          };
        }

        const studentIds = members.map((m) => m.studentId);

        // Get profiles for these students
        let profilesQuery = db.select().from(studentProfiles) as any;
        if (studentIds.length > 0) {
          profilesQuery = db
            .select()
            .from(studentProfiles)
            .where(inArray(studentProfiles.studentId, studentIds));
        }
        const profiles = await profilesQuery;

        // Calculate statistics
        const totalStudents = members.length;
        const avgLearningScore =
          profiles.length > 0
            ? profiles.reduce((sum: number, p: any) => sum + (p.learningAbilityScore || 0), 0) /
              profiles.length
            : 0;

        const employedCount = profiles.filter((p: any) => p.employmentCompany).length;
        const employmentRate =
          totalStudents > 0 ? (employedCount / totalStudents) * 100 : 0;

        return {
          totalStudents,
          avgLearningScore: Math.round(avgLearningScore * 100) / 100,
          employmentRate: Math.round(employmentRate * 100) / 100,
          employedCount,
        };
      } catch (error) {
        console.error("Error getting class stats:", error);
        return null;
      }
    }),
});
