import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import { invokeLLM } from '../_core/llm';

// 消息类型
interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// 对话存储（实际应存储在数据库）
const conversations = new Map<string, Message[]>();

export const aiTutorRouter = router({
  // 发送消息
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
        courseId: z.number(),
        message: z.string().min(1).max(2000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { conversationId, courseId, message } = input;

        // 获取或创建对话历史
        if (!conversations.has(conversationId)) {
          conversations.set(conversationId, []);
        }

        const history = conversations.get(conversationId)!;

        // 添加用户消息
        history.push({
          role: 'user' as const,
          content: message,
        });

        // 构建系统提示
        const systemPrompt = `你是一个教学助教，帮助学生学习。
- 用简洁清晰的语言解答问题
- 提供具体的例子和解释
- 如果问题超出你的知识范围，诚实地说明
- 鼓励学生独立思考
- 回应应该在 200 字以内`;

        // 构建消息列表
        const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
          { role: 'system', content: systemPrompt },
          ...history.map((msg) => ({
            role: msg.role as 'user' | 'assistant',
            content: msg.content,
          })),
        ];

        // 调用 LLM
        const response = await invokeLLM({
          messages: messages as Parameters<typeof invokeLLM>[0]['messages'],
        });

        const content = response.choices[0]?.message?.content;
        const aiResponse =
          typeof content === 'string' ? content : '抱歉，我无法生成回复。';

        // 添加 AI 响应到历史
        history.push({
          role: 'assistant' as const,
          content: aiResponse,
        });

        return {
          conversationId,
          message: aiResponse,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error('AI Tutor Error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to process message',
        });
      }
    }),

  // 获取对话历史
  getConversation: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
      })
    )
    .query(({ input }) => {
      const history = conversations.get(input.conversationId) || [];
      return {
        conversationId: input.conversationId,
        messages: history,
      };
    }),

  // 创建新对话
  createConversation: protectedProcedure
    .input(
      z.object({
        courseId: z.number(),
      })
    )
    .mutation(({ input }) => {
      const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      conversations.set(conversationId, []);

      return {
        conversationId,
        courseId: input.courseId,
        createdAt: new Date(),
      };
    }),

  // 清空对话历史
  clearConversation: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
      })
    )
    .mutation(({ input }) => {
      conversations.delete(input.conversationId);
      return { success: true };
    }),

  // 获取知识库搜索结果（RAG）
  searchKnowledge: protectedProcedure
    .input(
      z.object({
        query: z.string(),
        courseId: z.number(),
        limit: z.number().default(3),
      })
    )
    .query(async ({ input }) => {
      try {
        // 这里应该实现真实的向量搜索
        // 当前返回模拟结果
        const mockResults = [
          {
            id: 1,
            title: '第一章：基础概念',
            content: '这是关于基础概念的内容...',
            relevance: 0.95,
          },
          {
            id: 2,
            title: '第二章：进阶应用',
            content: '这是关于进阶应用的内容...',
            relevance: 0.87,
          },
        ];

        return {
          query: input.query,
          results: mockResults.slice(0, input.limit),
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to search knowledge',
        });
      }
    }),

  // 获取个性化推荐
  getRecommendations: protectedProcedure
    .input(
      z.object({
        courseId: z.number(),
        studentId: z.number(),
      })
    )
    .query(async ({ input }) => {
      try {
        // 这里应该实现真实的推荐算法
        // 当前返回模拟结果
        const mockRecommendations = [
          {
            id: 1,
            type: 'question',
            title: '推荐题目：巩固薄弱知识点',
            description: '根据你的学习情况，推荐以下题目...',
            difficulty: 'medium',
          },
          {
            id: 2,
            type: 'resource',
            title: '推荐资源：相关学习材料',
            description: '以下资源可能对你有帮助...',
            difficulty: 'easy',
          },
        ];

        return {
          courseId: input.courseId,
          recommendations: mockRecommendations,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get recommendations',
        });
      }
    }),

  // 提交反馈
  submitFeedback: protectedProcedure
    .input(
      z.object({
        conversationId: z.string(),
        messageId: z.string(),
        isHelpful: z.boolean(),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // 这里应该保存反馈到数据库
        // 当前只是记录
        console.log('Feedback received:', input);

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
});
