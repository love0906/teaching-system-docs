import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { classMembers, classes, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

/**
 * Class Members Router
 * 
 * Handles class member management:
 * - Add students to class
 * - Remove students from class
 * - List class members
 * - Update member status
 * - Bulk add students
 */

export const classMembersRouter = router({
  /**
   * Add a student to a class
   */
  addMember: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userId: z.number(),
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
        // Check if user is the class teacher
        const classData = await db
          .select()
          .from(classes)
          .where(eq(classes.id, input.classId))
          .limit(1);

        if (classData.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Class not found" });
        }

        if (classData[0].teacherId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only class teacher can add members",
          });
        }

        // Add member
        await db.insert(classMembers).values({
          classId: input.classId,
          studentId: input.userId,
          status: "active",
        });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error adding member:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add member",
        });
      }
    }),

  /**
   * Remove a student from a class
   */
  removeMember: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userId: z.number(),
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
        // Check if user is the class teacher
        const classData = await db
          .select()
          .from(classes)
          .where(eq(classes.id, input.classId))
          .limit(1);

        if (classData.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Class not found" });
        }

        if (classData[0].teacherId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only class teacher can remove members",
          });
        }

        // Remove member
        await db
          .delete(classMembers)
          .where(
            and(
              eq(classMembers.classId, input.classId),
              eq(classMembers.studentId, input.userId)
            )
          );

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error removing member:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to remove member",
        });
      }
    }),

  /**
   * List all members in a class
   */
  listMembers: protectedProcedure
    .input(z.object({
      classId: z.number(),
      status: z.enum(["active", "dropped", "graduated"]).optional(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        let query = db
          .select()
          .from(classMembers)
          .where(eq(classMembers.classId, input.classId)) as any;

        if (input.status) {
          query = query.where(eq(classMembers.status, input.status));
        }

        const members = await query;

        // Get student details
        const memberDetails = await Promise.all(
          members.map(async (member: any) => {
            const user = await db
              .select()
              .from(users)
              .where(eq(users.id, member.studentId))
              .limit(1);
            return { ...member, user: user[0] };
          })
        );

        return memberDetails;
      } catch (error) {
        console.error("Error listing members:", error);
        return [];
      }
    }),

  /**
   * Update member status
   */
  updateStatus: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userId: z.number(),
      status: z.enum(["active", "dropped", "graduated"]),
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
        // Check if user is the class teacher
        const classData = await db
          .select()
          .from(classes)
          .where(eq(classes.id, input.classId))
          .limit(1);

        if (classData.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Class not found" });
        }

        if (classData[0].teacherId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only class teacher can update member status",
          });
        }

        // Update status
        await db
          .update(classMembers)
          .set({ status: input.status })
          .where(
            and(
              eq(classMembers.classId, input.classId),
              eq(classMembers.studentId, input.userId)
            )
          );

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error updating status:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update member status",
        });
      }
    }),

  /**
   * Bulk add students to class
   */
  bulkAddMembers: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userIds: z.array(z.number()),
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
        // Check if user is the class teacher
        const classData = await db
          .select()
          .from(classes)
          .where(eq(classes.id, input.classId))
          .limit(1);

        if (classData.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Class not found" });
        }

        if (classData[0].teacherId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only class teacher can add members",
          });
        }

        // Bulk insert
        const values = input.userIds.map((userId) => ({
          classId: input.classId,
          studentId: userId,
          status: "active" as const,
        }));

        const result = await db.insert(classMembers).values(values);

        return { success: true, count: input.userIds.length };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error bulk adding members:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add members",
        });
      }
    }),
});
