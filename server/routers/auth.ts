import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const authRouter = router({
  // 获取当前用户信息
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.user;
  }),

  // 更新用户角色（仅管理员可操作）
  updateUserRole: protectedProcedure
    .input(z.object({
      userId: z.number(),
      role: z.enum(["user", "admin", "teacher", "student"]),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("只有管理员可以更新用户角色");
      }

      const db = await getDb();
      if (!db) throw new Error("数据库连接失败");

      await db.update(users)
        .set({ role: input.role as any })
        .where(eq(users.id, input.userId));

      return { success: true };
    }),

  // 获取所有用户（仅管理员）
  listUsers: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== "admin") {
      throw new Error("只有管理员可以查看用户列表");
    }

    const db = await getDb();
    if (!db) throw new Error("数据库连接失败");

    const allUsers = await db.select().from(users);
    return allUsers;
  }),

  // 登出
  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie("session");
    return { success: true };
  }),
});
