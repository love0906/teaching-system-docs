import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';

// 推荐资料类型
interface RecommendedResource {
  id: string;
  type: 'question' | 'document' | 'video' | 'learning_path';
  title: string;
  description: string;
  content?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  relevanceScore: number;
  knowledgePoints: string[];
  url?: string;
  estimatedTime?: number; // 分钟
}

interface PushRecord {
  id: string;
  studentId: number;
  resources: RecommendedResource[];
  pushTime: Date;
  isRead: boolean;
  feedback?: 'helpful' | 'not_helpful';
}

// 模拟推送记录存储
const pushRecords = new Map<string, PushRecord[]>();

// 模拟学生提问历史
const questionHistory = new Map<number, string[]>();

export const aiRecommendationsRouter = router({
  // 分析学生提问历史并生成推荐
  analyzeAndRecommend: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        courseId: z.number(),
        limit: z.number().default(5),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const { studentId, courseId, limit } = input;

        // 获取学生提问历史
        const questions = questionHistory.get(studentId) || [];

        if (questions.length === 0) {
          return {
            studentId,
            recommendations: [],
            message: '暂无提问记录',
          };
        }

        // 提取关键知识点（简化版本）
        const knowledgePoints = extractKeywords(questions);

        // 生成推荐资料
        const recommendations = generateRecommendations(
          knowledgePoints,
          courseId,
          limit
        );

        return {
          studentId,
          knowledgePoints,
          recommendations,
          totalQuestions: questions.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to analyze and recommend',
        });
      }
    }),

  // 记录学生提问
  recordQuestion: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        question: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, question } = input;

        // 获取或创建提问历史
        if (!questionHistory.has(studentId)) {
          questionHistory.set(studentId, []);
        }

        const history = questionHistory.get(studentId)!;
        history.push(question);

        // 保持最近 100 个提问
        if (history.length > 100) {
          history.shift();
        }

        return {
          success: true,
          totalQuestions: history.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to record question',
        });
      }
    }),

  // 推送学习资料
  pushResources: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        courseId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, courseId } = input;

        // 分析并生成推荐
        const questions = questionHistory.get(studentId) || [];
        const knowledgePoints = extractKeywords(questions);
        const recommendations = generateRecommendations(
          knowledgePoints,
          courseId,
          5
        );

        // 创建推送记录
        const pushId = `push_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const record: PushRecord = {
          id: pushId,
          studentId,
          resources: recommendations,
          pushTime: new Date(),
          isRead: false,
        };

        // 保存推送记录
        if (!pushRecords.has(studentId.toString())) {
          pushRecords.set(studentId.toString(), []);
        }
        pushRecords.get(studentId.toString())!.push(record);

        return {
          pushId,
          studentId,
          resourceCount: recommendations.length,
          resources: recommendations,
          pushTime: record.pushTime,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to push resources',
        });
      }
    }),

  // 获取推送历史
  getPushHistory: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(({ input }) => {
      try {
        const { studentId, limit, offset } = input;

        const history = pushRecords.get(studentId.toString()) || [];
        const paginated = history.slice(offset, offset + limit);

        return {
          studentId,
          total: history.length,
          pushes: paginated,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get push history',
        });
      }
    }),

  // 标记推送为已读
  markAsRead: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        pushId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, pushId } = input;

        const history = pushRecords.get(studentId.toString());
        if (!history) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Push history not found',
          });
        }

        const record = history.find((r) => r.id === pushId);
        if (!record) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Push record not found',
          });
        }

        record.isRead = true;

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark as read',
        });
      }
    }),

  // 提交推送反馈
  submitPushFeedback: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        pushId: z.string(),
        feedback: z.enum(['helpful', 'not_helpful']),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, pushId, feedback } = input;

        const history = pushRecords.get(studentId.toString());
        if (!history) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Push history not found',
          });
        }

        const record = history.find((r) => r.id === pushId);
        if (!record) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Push record not found',
          });
        }

        record.feedback = feedback;

        return {
          success: true,
          message: '感谢您的反馈',
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to submit feedback',
        });
      }
    }),

  // 获取推荐统计
  getRecommendationStats: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
      })
    )
    .query(({ input }) => {
      try {
        const { studentId } = input;

        const history = pushRecords.get(studentId.toString()) || [];
        const questions = questionHistory.get(studentId) || [];

        const readCount = history.filter((r) => r.isRead).length;
        const helpfulCount = history.filter((r) => r.feedback === 'helpful')
          .length;
        const totalResourcesReceived = history.reduce(
          (sum, r) => sum + r.resources.length,
          0
        );

        return {
          studentId,
          totalQuestions: questions.length,
          totalPushes: history.length,
          readPushes: readCount,
          helpfulPushes: helpfulCount,
          totalResourcesReceived,
          readRate: history.length > 0 ? (readCount / history.length) * 100 : 0,
          helpfulRate:
            readCount > 0 ? (helpfulCount / readCount) * 100 : 0,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get stats',
        });
      }
    }),
});

// 辅助函数：提取关键词
function extractKeywords(questions: string[]): string[] {
  const keywords = new Set<string>();

  questions.forEach((q) => {
    // 简化的关键词提取（实际应使用 NLP）
    const words = q.split(/\s+|[，。！？]/);
    words.forEach((word) => {
      if (word.length > 2) {
        keywords.add(word);
      }
    });
  });

  return Array.from(keywords).slice(0, 10);
}

// 辅助函数：生成推荐
function generateRecommendations(
  keywords: string[],
  courseId: number,
  limit: number
): RecommendedResource[] {
  // 模拟推荐资料
  const mockResources: RecommendedResource[] = [
    {
      id: 'res_1',
      type: 'question',
      title: '巩固基础知识的练习题',
      description: '根据您的提问，推荐以下练习题来巩固基础知识',
      difficulty: 'medium',
      relevanceScore: 0.95,
      knowledgePoints: keywords.slice(0, 3),
      estimatedTime: 30,
    },
    {
      id: 'res_2',
      type: 'learning_path',
      title: '推荐学习路径',
      description: '根据您的学习进度，推荐以下学习路径',
      relevanceScore: 0.88,
      knowledgePoints: keywords.slice(0, 3),
      estimatedTime: 120,
    },
    {
      id: 'res_3',
      type: 'document',
      title: '相关知识点讲解',
      description: '详细的知识点讲解文档',
      relevanceScore: 0.82,
      knowledgePoints: keywords.slice(0, 2),
      estimatedTime: 45,
    },
    {
      id: 'res_4',
      type: 'video',
      title: '视频教程',
      description: '相关知识点的视频讲解',
      relevanceScore: 0.78,
      knowledgePoints: keywords.slice(0, 2),
      estimatedTime: 60,
    },
    {
      id: 'res_5',
      type: 'question',
      title: '进阶练习题',
      description: '提升难度的练习题',
      difficulty: 'hard',
      relevanceScore: 0.75,
      knowledgePoints: keywords.slice(0, 3),
      estimatedTime: 45,
    },
  ];

  return mockResources
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, limit);
}
