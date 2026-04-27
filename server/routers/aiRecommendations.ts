import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { getDb } from '../db';
import {
  conversationHistory,
  studentKnowledgeProgress,
  aiRecommendations,
  recommendationFeedback,
  pushRuleConfigs,
  pushHistory,
} from '../../drizzle/schema';
import { eq, and, desc } from 'drizzle-orm';
import {
  extractKnowledgeFromQuestion,
  analyzeWeakAreas,
  calculateProgressMetrics,
  generatePersonalizedRecommendations,
} from '../services/knowledgeExtraction';

/**
 * 推荐资料类型
 */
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

/**
 * 提取关键知识点（使用 LLM 进行智能提取）
 */
async function extractKeywords(questions: string[]): Promise<string[]> {
  if (questions.length === 0) return [];

  try {
    const lastQuestion = questions[questions.length - 1];
    const extraction = await extractKnowledgeFromQuestion(lastQuestion);
    return extraction.keywords;
  } catch (error) {
    console.error('Knowledge extraction failed:', error);
    const keywords = new Set<string>();
    questions.forEach(q => {
      const words = q.split(/[\s，。！？\-()（）]+/).filter(w => w.length > 1);
      words.forEach(w => {
        if (w.length > 2) {
          keywords.add(w);
        }
      });
    });
    return Array.from(keywords).slice(0, 10);
  }
}

/**
 * 生成推荐资料（基于知识点）
 */
function generateRecommendations(
  knowledgePoints: string[],
  courseId: number,
  limit: number
): RecommendedResource[] {
  // 模拟推荐资料生成
  // 实际应从题库、知识图谱、学习资源库中查询
  return knowledgePoints.slice(0, limit).map((kp, idx) => ({
    id: `rec_${idx}`,
    type: ['question', 'document', 'video', 'learning_path'][idx % 4] as any,
    title: `关于"${kp}"的学习资料`,
    description: `这是一份关于${kp}的详细学习资料，包含理论讲解和实践练习。`,
    difficulty: ['easy', 'medium', 'hard'][idx % 3] as any,
    relevanceScore: 0.8 - idx * 0.1,
    knowledgePoints: [kp],
    url: `https://example.com/resources/${kp}`,
    estimatedTime: 30 + idx * 10,
  }));
}

export const aiRecommendationsRouter = router({
  /**
   * 记录学生提问（保存到数据库）
   */
  recordQuestion: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        conversationId: z.string(),
        question: z.string(),
        response: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, conversationId, question, response } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 提取关键知识点
        const keywords = await extractKeywords([question]);

        // 保存到数据库
        await db.insert(conversationHistory).values({
          studentId,
          conversationId,
          message: question,
          response: response || null,
          extractedKeywords: keywords,
          messageType: 'question',
        });

        return {
          success: true,
          conversationId,
          extractedKeywords: keywords,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to record question',
        });
      }
    }),

  /**
   * 获取学生的提问历史
   */
  getQuestionHistory: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId, limit } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const history = await db
          .select()
          .from(conversationHistory)
          .where(eq(conversationHistory.studentId, studentId))
          .orderBy(desc(conversationHistory.createdAt))
          .limit(limit);

        return {
          studentId,
          total: history.length,
          history,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get question history',
        });
      }
    }),

  /**
   * 分析学生提问历史并生成推荐
   */
  analyzeAndRecommend: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        courseId: z.number(),
        limit: z.number().default(5),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId, courseId, limit } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 获取学生提问历史
        const history = await db
          .select()
          .from(conversationHistory)
          .where(eq(conversationHistory.studentId, studentId))
          .orderBy(desc(conversationHistory.createdAt))
          .limit(50);

        if (history.length === 0) {
          return {
            studentId,
            recommendations: [],
            message: '暂无提问记录',
          };
        }

        // 提取所有关键知识点
        const allKeywords = new Set<string>();
        for (const h of history) {
          if (h.extractedKeywords && Array.isArray(h.extractedKeywords)) {
            (h.extractedKeywords as string[]).forEach(kw => allKeywords.add(kw));
          } else if (h.message) {
            try {
              const extraction = await extractKnowledgeFromQuestion(h.message);
              extraction.keywords.forEach(kw => allKeywords.add(kw));
            } catch (err) {
              console.error('Failed to extract keywords from history:', err);
            }
          }
        }

        const knowledgePoints = Array.from(allKeywords);

        // 生成推荐资料
        const recommendations = generateRecommendations(
          knowledgePoints,
          courseId,
          limit
        );

        // 保存推荐到数据库
        for (const rec of recommendations) {
          await db.insert(aiRecommendations).values({
            studentId,
            recommendationType: rec.type as any,
            targetTitle: rec.title,
            targetDescription: rec.description,
            reason: `基于您对"${rec.knowledgePoints[0]}"的提问生成的推荐`,
            priority: rec.relevanceScore > 0.7 ? 'high' : 'medium',
            status: 'pending',
          });
        }

        return {
          studentId,
          knowledgePoints,
          recommendations,
          totalQuestions: history.length,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to analyze and recommend',
        });
      }
    }),

  /**
   * 获取学生的推荐资料列表
   */
  getRecommendations: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        status: z.enum(['pending', 'viewed', 'completed', 'dismissed']).optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId, status, limit } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        let whereCondition: any = eq(aiRecommendations.studentId, studentId);
        if (status) {
          whereCondition = and(whereCondition, eq(aiRecommendations.status, status));
        }

        const recommendations = await db
          .select()
          .from(aiRecommendations)
          .where(whereCondition)
          .orderBy(desc(aiRecommendations.createdAt))
          .limit(limit);

        return {
          studentId,
          total: recommendations.length,
          recommendations,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get recommendations',
        });
      }
    }),

  /**
   * 更新推荐状态
   */
  updateRecommendationStatus: protectedProcedure
    .input(
      z.object({
        recommendationId: z.number(),
        status: z.enum(['pending', 'viewed', 'completed', 'dismissed']),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { recommendationId, status } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        await db
          .update(aiRecommendations)
          .set({ status })
          .where(eq(aiRecommendations.id, recommendationId));

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update recommendation status',
        });
      }
    }),

  /**
   * 提交推荐反馈（有用/没用）
   */
  submitRecommendationFeedback: protectedProcedure
    .input(
      z.object({
        recommendationId: z.number(),
        studentId: z.number(),
        helpful: z.boolean(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { recommendationId, studentId, helpful, reason } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 保存反馈
        await db.insert(recommendationFeedback).values({
          recommendationId,
          studentId,
          helpful,
          reason: reason || null,
        });

        // 更新推荐状态为已查看
        await db
          .update(aiRecommendations)
          .set({ status: 'viewed', viewedAt: new Date() })
          .where(eq(aiRecommendations.id, recommendationId));

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to submit feedback',
        });
      }
    }),

  /**
   * 获取推荐反馈统计
   */
  getRecommendationFeedbackStats: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const feedbacks = await db
          .select()
          .from(recommendationFeedback)
          .where(eq(recommendationFeedback.studentId, studentId));

        const helpful = feedbacks.filter(f => f.helpful).length;
        const notHelpful = feedbacks.filter(f => !f.helpful).length;

        return {
          studentId,
          totalFeedback: feedbacks.length,
          helpful,
          notHelpful,
          helpfulRate: feedbacks.length > 0 ? (helpful / feedbacks.length * 100).toFixed(2) : '0',
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get feedback stats',
        });
      }
    }),

  /**
   * 获取学生的推送规则配置
   */
  getPushRuleConfig: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const config = await db
          .select()
          .from(pushRuleConfigs)
          .where(eq(pushRuleConfigs.studentId, studentId));

        if (config.length === 0) {
          // 创建默认配置
          await db.insert(pushRuleConfigs).values({
            studentId,
            pushFrequency: 'daily',
            pushTime: '09:00',
            maxRecommendationsPerDay: 3,
            enabledRecommendationTypes: ['question', 'learning_path', 'resource'],
            isActive: true,
          });

          return {
            studentId,
            pushFrequency: 'daily',
            pushTime: '09:00',
            maxRecommendationsPerDay: 3,
            enabledRecommendationTypes: ['question', 'learning_path', 'resource'],
            isActive: true,
          };
        }

        return config[0];
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get push rule config',
        });
      }
    }),

  /**
   * 更新推送规则配置
   */
  updatePushRuleConfig: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        pushFrequency: z.enum(['daily', 'twice_daily', 'weekly', 'on_demand']).optional(),
        pushTime: z.string().optional(),
        maxRecommendationsPerDay: z.number().optional(),
        enabledRecommendationTypes: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, ...updates } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 检查是否存在配置
        const existing = await db
          .select()
          .from(pushRuleConfigs)
          .where(eq(pushRuleConfigs.studentId, studentId));

        if (existing.length === 0) {
          // 创建新配置
          await db.insert(pushRuleConfigs).values({
            studentId,
            ...updates,
          });
        } else {
          // 更新现有配置
          await db
            .update(pushRuleConfigs)
            .set(updates)
            .where(eq(pushRuleConfigs.studentId, studentId));
        }

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update push rule config',
        });
      }
    }),

  /**
   * 获取推送历史
   */
  getPushHistory: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId, limit } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const history = await db
          .select()
          .from(pushHistory)
          .where(eq(pushHistory.studentId, studentId))
          .orderBy(desc(pushHistory.sentAt))
          .limit(limit);

        return {
          studentId,
          total: history.length,
          history,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get push history',
        });
      }
    }),

  /**
   * 记录推送事件
   */
  recordPushEvent: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        recommendationId: z.number(),
        pushMethod: z.enum(['notification', 'email', 'in_app']).default('in_app'),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, recommendationId, pushMethod } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        await db.insert(pushHistory).values({
          studentId,
          recommendationId,
          pushMethod,
          sentAt: new Date(),
          isViewed: false,
          isClicked: false,
        });

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to record push event',
        });
      }
    }),

  /**
   * 更新推送查看状态
   */
  markPushAsViewed: protectedProcedure
    .input(
      z.object({
        pushHistoryId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { pushHistoryId } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        await db
          .update(pushHistory)
          .set({ isViewed: true, viewedAt: new Date() })
          .where(eq(pushHistory.id, pushHistoryId));

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark push as viewed',
        });
      }
    }),

  /**
   * 更新学生知识点掌握度
   */
  updateKnowledgeProgress: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        knowledgePointId: z.number(),
        masteryScore: z.number().min(0).max(1),
        attemptCount: z.number().optional(),
        correctCount: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { studentId, knowledgePointId, masteryScore, attemptCount, correctCount } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 检查是否存在记录
        const existing = await db
          .select()
          .from(studentKnowledgeProgress)
          .where(
            and(
              eq(studentKnowledgeProgress.studentId, studentId),
              eq(studentKnowledgeProgress.knowledgePointId, knowledgePointId)
            )
          );

        if (existing.length === 0) {
          // 创建新记录
          await db.insert(studentKnowledgeProgress).values({
            studentId,
            knowledgePointId,
            masteryScore: String(masteryScore),
            attemptCount: attemptCount || 1,
            correctCount: correctCount || 0,
            lastAttemptDate: new Date(),
          });
        } else {
          // 更新现有记录
          await db
            .update(studentKnowledgeProgress)
            .set({
              masteryScore: String(masteryScore),
              attemptCount: attemptCount || (existing[0].attemptCount || 0) + 1,
              correctCount: correctCount || existing[0].correctCount,
              lastAttemptDate: new Date(),
            })
            .where(
              and(
                eq(studentKnowledgeProgress.studentId, studentId),
                eq(studentKnowledgeProgress.knowledgePointId, knowledgePointId)
              )
            );
        }

        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update knowledge progress',
        });
      }
    }),

  /**
   * 获取学生的知识点掌握度
   */
  getKnowledgeProgress: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const progress = await db
          .select()
          .from(studentKnowledgeProgress)
          .where(eq(studentKnowledgeProgress.studentId, studentId));

        // 计算学习进度指标
        const metrics = calculateProgressMetrics(
          progress.map(p => ({
            masteryScore: parseFloat(p.masteryScore as any),
            attemptCount: p.attemptCount || 0,
            correctCount: p.correctCount || 0,
          }))
        );

        return {
          studentId,
          total: progress.length,
          metrics,
          progress,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get knowledge progress',
        });
      }
    }),

  /**
   * 识别学生的薄弱领域
   */
  identifyWeakAreas: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
        threshold: z.number().min(0).max(1).default(0.5),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId, threshold } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        const progress = await db
          .select()
          .from(studentKnowledgeProgress)
          .where(eq(studentKnowledgeProgress.studentId, studentId));

        // 使用 LLM 进行深度分析
        const weakAreaAnalysis = await analyzeWeakAreas(
          progress.map(p => ({
            knowledgePointId: p.knowledgePointId,
            knowledgePointName: `知识点 ${p.knowledgePointId}`,
            masteryScore: parseFloat(p.masteryScore as any),
            attemptCount: p.attemptCount || 0,
            correctCount: p.correctCount || 0,
            lastAttemptDate: p.lastAttemptDate || new Date(),
          })),
          threshold
        );

        return {
          studentId,
          threshold,
          weakAreasCount: weakAreaAnalysis.length,
          weakAreas: weakAreaAnalysis,
        };
      } catch (error) {
        console.error('Weak area identification error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to identify weak areas',
        });
      }
    }),

  /**
   * 获取个性化学习建议
   */
  getPersonalizedRecommendations: protectedProcedure
    .input(
      z.object({
        studentId: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        const { studentId } = input;
        const db = await getDb();
        if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

        // 获取学生学习数据
        const progress = await db
          .select()
          .from(studentKnowledgeProgress)
          .where(eq(studentKnowledgeProgress.studentId, studentId));

        if (progress.length === 0) {
          return {
            studentId,
            recommendations: ['开始学习新的知识点'],
          };
        }

        // 识别薄弱领域
        const weakAreas = await analyzeWeakAreas(
          progress.map(p => ({
            knowledgePointId: p.knowledgePointId,
            knowledgePointName: `知识点 ${p.knowledgePointId}`,
            masteryScore: parseFloat(p.masteryScore as any),
            attemptCount: p.attemptCount || 0,
            correctCount: p.correctCount || 0,
            lastAttemptDate: p.lastAttemptDate || new Date(),
          })),
          0.5
        );

        // 生成个性化建议
        const recommendations = await generatePersonalizedRecommendations(
          {
            masteryScore:
              progress.reduce((sum, p) => sum + parseFloat(p.masteryScore as any), 0) /
              progress.length,
            attemptCount: progress.reduce((sum, p) => sum + (p.attemptCount || 0), 0),
            correctCount: progress.reduce((sum, p) => sum + (p.correctCount || 0), 0),
          },
          weakAreas
        );

        return {
          studentId,
          recommendations,
          weakAreasCount: weakAreas.length,
        };
      } catch (error) {
        console.error('Personalized recommendations error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get personalized recommendations',
        });
      }
    }),
});
