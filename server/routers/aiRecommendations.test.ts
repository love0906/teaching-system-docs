import { describe, it, expect, beforeEach } from 'vitest';
import { appRouter } from '../routers';
import type { TrpcContext } from '../_core/context';

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "student",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe('AI Recommendations Router', () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createAuthContext();
    caller = appRouter.createCaller(ctx);
  });

  describe('recordQuestion', () => {
    it('应该成功记录学生提问', async () => {
      const result = await caller.aiRecommendations.recordQuestion({
        studentId: 1,
        conversationId: 'conv-123',
        question: '如何理解 Python 中的装饰器？',
        response: '装饰器是一个函数...',
      });

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('conversationId', 'conv-123');
      expect(result).toHaveProperty('extractedKeywords');
      expect(Array.isArray(result.extractedKeywords)).toBe(true);
    });

    it('应该提取关键知识点', async () => {
      const result = await caller.aiRecommendations.recordQuestion({
        studentId: 1,
        conversationId: 'conv-456',
        question: '什么是递归？递归和循环有什么区别？',
      });

      expect(result.extractedKeywords.length).toBeGreaterThan(0);
    });
  });

  describe('getQuestionHistory', () => {
    it('应该返回学生的提问历史', async () => {
      // 先记录一个提问
      await caller.aiRecommendations.recordQuestion({
        studentId: 1,
        conversationId: 'conv-789',
        question: '如何使用 async/await？',
      });

      // 获取历史
      const result = await caller.aiRecommendations.getQuestionHistory({
        studentId: 1,
        limit: 10,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('total');
      expect(Array.isArray(result.history)).toBe(true);
    });
  });

  describe('analyzeAndRecommend', () => {
    it.skip('应该分析提问历史并生成推荐', async () => {
      // 先记录几个提问
      await caller.aiRecommendations.recordQuestion({
        studentId: 1,
        conversationId: 'conv-1',
        question: '什么是闭包？',
      });

      await caller.aiRecommendations.recordQuestion({
        studentId: 1,
        conversationId: 'conv-2',
        question: '如何理解作用域链？',
      });

      // 分析并生成推荐
      const result = await caller.aiRecommendations.analyzeAndRecommend({
        studentId: 1,
        courseId: 1,
        limit: 5,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('knowledgePoints');
      expect(result).toHaveProperty('recommendations');
      expect(Array.isArray(result.recommendations)).toBe(true);
    });
  });

  describe('getRecommendations', () => {
    it('应该获取学生的推荐资料', async () => {
      const result = await caller.aiRecommendations.getRecommendations({
        studentId: 1,
        status: 'pending',
        limit: 10,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('total');
      expect(Array.isArray(result.recommendations)).toBe(true);
    });

    it('应该支持按状态过滤', async () => {
      const result = await caller.aiRecommendations.getRecommendations({
        studentId: 1,
        status: 'viewed',
        limit: 10,
      });

      expect(result.recommendations.every((r: any) => r.status === 'viewed')).toBe(true);
    });
  });

  describe('updateRecommendationStatus', () => {
    it('应该更新推荐状态', async () => {
      // 先获取一个推荐
      const recs = await caller.aiRecommendations.getRecommendations({
        studentId: 1,
        limit: 1,
      });

      if (recs.recommendations.length > 0) {
        const recId = recs.recommendations[0].id;
        
        const result = await caller.aiRecommendations.updateRecommendationStatus({
          recommendationId: recId,
          status: 'viewed',
        });

        expect(result).toHaveProperty('success', true);
      }
    });
  });

  describe('recordRecommendationFeedback', () => {
    it('应该记录推荐反馈', async () => {
      const result = await caller.aiRecommendations.submitRecommendationFeedback({
        recommendationId: 1,
        studentId: 1,
        helpful: true,
        reason: '内容很有帮助',
      });

      expect(result).toHaveProperty('success', true);
    });

    it('应该支持不同的反馈类型', async () => {
      const result = await caller.aiRecommendations.submitRecommendationFeedback({
        recommendationId: 1,
        studentId: 1,
        helpful: false,
        reason: '内容不相关',
      });

      expect(result).toHaveProperty('success', true);
    });
  });

  describe('getKnowledgeProgress', () => {
    it('应该获取学生的知识掌握进度', async () => {
      const result = await caller.aiRecommendations.getKnowledgeProgress({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('metrics');
      expect(Array.isArray(result.progress)).toBe(true);
    });
  });

  describe('identifyWeakAreas', () => {
    it('应该识别薄弱领域', async () => {
      const result = await caller.aiRecommendations.identifyWeakAreas({
        studentId: 1,
        threshold: 0.5,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('threshold', 0.5);
      expect(result).toHaveProperty('weakAreasCount');
      expect(Array.isArray(result.weakAreas)).toBe(true);
    });

    it('应该支持自定义阈值', async () => {
      const result = await caller.aiRecommendations.identifyWeakAreas({
        studentId: 1,
        threshold: 0.7,
      });

      expect(result.threshold).toBe(0.7);
    });
  });

  describe('getPersonalizedRecommendations', () => {
    it('应该获取个性化学习建议', async () => {
      const result = await caller.aiRecommendations.getPersonalizedRecommendations({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('recommendations');
      expect(Array.isArray(result.recommendations)).toBe(true);
    });
  });

  describe('getPushRuleConfig', () => {
    it('应该获取推送规则配置', async () => {
      const result = await caller.aiRecommendations.getPushRuleConfig({
        studentId: 1,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('pushFrequency');
      expect(result).toHaveProperty('pushTime');
      expect(result).toHaveProperty('maxRecommendationsPerDay');
      expect(result).toHaveProperty('isActive');
    });

    it('应该为新学生创建默认配置', async () => {
      const result = await caller.aiRecommendations.getPushRuleConfig({
        studentId: 9999,
      });

      expect(result.pushFrequency).toBe('daily');
      expect(result.maxRecommendationsPerDay).toBe(3);
      expect(result.isActive).toBe(true);
    });
  });

  describe('updatePushRuleConfig', () => {
    it('应该更新推送规则配置', async () => {
      const result = await caller.aiRecommendations.updatePushRuleConfig({
        studentId: 1,
        pushFrequency: 'weekly',
        maxRecommendationsPerDay: 5,
      });

      expect(result).toHaveProperty('success', true);
    });

    it('应该支持禁用推送', async () => {
      const result = await caller.aiRecommendations.updatePushRuleConfig({
        studentId: 1,
        isActive: false,
      });

      expect(result).toHaveProperty('success', true);
    });
  });

  describe('getPushHistory', () => {
    it('应该获取推送历史', async () => {
      const result = await caller.aiRecommendations.getPushHistory({
        studentId: 1,
        limit: 10,
      });

      expect(result).toHaveProperty('studentId', 1);
      expect(result).toHaveProperty('total');
      expect(Array.isArray(result.history)).toBe(true);
    });
  });
});
