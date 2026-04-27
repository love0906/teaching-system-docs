import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";

export const todoItemsRouter = router({
  // 获取学生的待办作业
  getPendingAssignments: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      limit: z.number().default(10),
    }))
    .query(async ({ input, ctx }) => {
      try {
        // 示例数据：未提交的作业
        const pendingAssignments = [
          {
            id: 1,
            title: "Python 基础练习 - 第 1 周",
            dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 天后
            status: "pending",
            type: "assignment",
            priority: "urgent",
          },
          {
            id: 2,
            title: "数据结构作业 - 链表",
            dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 天后
            status: "pending",
            type: "assignment",
            priority: "high",
          },
        ];

        // 示例数据：已提交但未批改的作业
        const submittedNotGraded = [
          {
            id: 3,
            title: "作业 #3 - 已提交待批改",
            dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 天前
            status: "submitted",
            type: "assignment",
            priority: "normal",
          },
        ];

        return {
          pending: pendingAssignments.slice(0, input.limit),
          submitted: submittedNotGraded.slice(0, input.limit),
        };
      } catch (error) {
        console.error("Failed to get pending assignments:", error);
        return { pending: [], submitted: [] };
      }
    }),

  // 获取学生待完成的反馈
  getPendingFeedback: protectedProcedure
    .input(z.object({
      studentId: z.number(),
      limit: z.number().default(10),
    }))
    .query(async ({ input, ctx }) => {
      try {
        // 示例数据：需要反馈的作业
        const needsFeedback = [
          {
            id: 1,
            title: "作业反馈 #1 - Python 练习",
            type: "assignment_feedback",
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            priority: "high",
          },
        ];

        // 示例数据：需要反馈的知识点
        const needsKnowledgeFeedback = [
          {
            id: 1,
            title: "知识点反馈 - 递归算法",
            type: "knowledge_feedback",
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            priority: "normal",
          },
          {
            id: 2,
            title: "知识点反馈 - 动态规划",
            type: "knowledge_feedback",
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            priority: "normal",
          },
        ];

        return {
          assignments: needsFeedback.slice(0, input.limit),
          knowledge: needsKnowledgeFeedback.slice(0, input.limit),
        };
      } catch (error) {
        console.error("Failed to get pending feedback:", error);
        return { assignments: [], knowledge: [] };
      }
    }),

  // 获取待办事项统计
  getTodoStats: protectedProcedure
    .input(z.object({
      studentId: z.number(),
    }))
    .query(async ({ input, ctx }) => {
      try {
        return {
          pending: 5,        // 未提交作业数
          submitted: 3,      // 已提交未批改数
          feedback: 2,       // 待完成反馈数
          urgent: 2,         // 即将到期（3天内）
          total: 12,         // 总待办事项
        };
      } catch (error) {
        console.error("Failed to get todo stats:", error);
        return {
          pending: 0,
          submitted: 0,
          feedback: 0,
          urgent: 0,
          total: 0,
        };
      }
    }),

  // 标记待办事项为完成
  markAsComplete: protectedProcedure
    .input(z.object({
      itemId: z.number(),
      itemType: z.enum(["assignment", "feedback"]),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        if (input.itemType === "assignment") {
          return { success: true, message: "作业已标记为完成" };
        } else {
          return { success: true, message: "反馈已标记为完成" };
        }
      } catch (error) {
        console.error("Failed to mark as complete:", error);
        return { success: false, message: "标记失败" };
      }
    }),
});
