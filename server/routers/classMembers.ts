import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { classMembers, classes, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const classMembersRouter = router({
  // 添加班级成员
  addMember: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userId: z.number(),
      role: z.enum(["student", "assistant"]),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      // 检查是否是班级教师
      const classData = await db.select().from(classes).where(eq(classes.id, input.classId)).limit(1);
      if (classData.length === 0) throw new Error("班级不存在");
      if (classData[0].teacherId !== ctx.user?.id) {
        throw new Error("只有班级教师可以添加成员");
      }

      // 添加成员
      await db.insert(classMembers).values({
        classId: input.classId,
        studentId: input.userId,
        joinedAt: new Date(),
      });

      return { success: true };
    }),

  // 移除班级成员
  removeMember: protectedProcedure
    .input(z.object({
      classId: z.number(),
      userId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      // 检查是否是班级教师
      const classData = await db.select().from(classes).where(eq(classes.id, input.classId)).limit(1);
      if (classData.length === 0) throw new Error("班级不存在");
      if (classData[0].teacherId !== ctx.user?.id) {
        throw new Error("只有班级教师可以移除成员");
      }

      // 移除成员
      await db.delete(classMembers)
        .where(and(
          eq(classMembers.classId, input.classId),
          eq(classMembers.studentId, input.userId)
        ));

      return { success: true };
    }),

  // 获取班级成员列表
  listMembers: protectedProcedure
    .input(z.object({ classId: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      const members = await db.select().from(classMembers)
        .where(eq(classMembers.classId, input.classId));

      // 获取学生详细信息
      const memberDetails = await Promise.all(
        members.map(async (member) => {
          const user = await db.select().from(users).where(eq(users.id, member.studentId)).limit(1);
          return { ...member, user: user[0] };
        })
      );

      return memberDetails;
    }),
});
