/**
 * 知识点提取和分析服务
 * 提供真实的 NLP 功能用于从学生提问中提取知识点和识别薄弱领域
 */

import { invokeLLM } from '../_core/llm';

/**
 * 知识点提取结果
 */
export interface ExtractedKnowledge {
  keywords: string[];
  topics: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  confidence: number; // 0-1
}

/**
 * 薄弱领域分析结果
 */
export interface WeakAreaAnalysis {
  knowledgePointId: number;
  knowledgePointName: string;
  masteryScore: number; // 0-1
  attemptCount: number;
  correctCount: number;
  accuracy: number; // 0-1
  lastAttemptDate: Date;
  recommendedActions: string[];
}

/**
 * 从学生提问中提取知识点
 * 使用 LLM 进行智能提取
 */
export async function extractKnowledgeFromQuestion(
  question: string,
  courseContext?: string
): Promise<ExtractedKnowledge> {
  try {
    // 构建提示词
    const prompt = `你是一个教育领域的专家。请分析以下学生提问，提取其中涉及的知识点和主题。

学生提问: "${question}"
${courseContext ? `课程背景: ${courseContext}` : ''}

请以 JSON 格式返回以下信息：
{
  "keywords": ["关键词1", "关键词2", ...],
  "topics": ["主题1", "主题2", ...],
  "difficulty": "easy|medium|hard",
  "confidence": 0.0-1.0
}

要求：
1. keywords 应该是具体的知识点或概念（3-5个）
2. topics 应该是更高层级的主题分类（2-3个）
3. difficulty 表示问题的难度等级
4. confidence 表示你对提取结果的置信度（0-1）`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: '你是一个教育领域的专家，擅长分析学生提问和提取知识点。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'knowledge_extraction',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              keywords: {
                type: 'array',
                items: { type: 'string' },
                description: '提取的关键知识点',
              },
              topics: {
                type: 'array',
                items: { type: 'string' },
                description: '相关的高层级主题',
              },
              difficulty: {
                type: 'string',
                enum: ['easy', 'medium', 'hard'],
                description: '问题难度',
              },
              confidence: {
                type: 'number',
                minimum: 0,
                maximum: 1,
                description: '提取置信度',
              },
            },
            required: ['keywords', 'topics', 'difficulty', 'confidence'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      const parsed = JSON.parse(content);
      return {
        keywords: parsed.keywords || [],
        topics: parsed.topics || [],
        difficulty: parsed.difficulty || 'medium',
        confidence: parsed.confidence || 0.5,
      };
    }

    // 回退到简单提取
    return simpleKeywordExtraction(question);
  } catch (error) {
    console.error('Knowledge extraction error:', error);
    // 回退到简单提取
    return simpleKeywordExtraction(question);
  }
}

/**
 * 简单的关键词提取（回退方案）
 */
function simpleKeywordExtraction(text: string): ExtractedKnowledge {
  // 分词
  const words = text.split(/[\s，。！？\-()（）、]+/).filter(w => w.length > 1);
  
  // 过滤停用词
  const stopwords = new Set([
    '什么', '怎样', '怎么', '如何', '为什么', '是否', '能否', '可以', '应该',
    '我', '你', '他', '她', '它', '们', '的', '了', '吗', '呢', '啊', '哦',
    '这', '那', '这个', '那个', '一个', '两个', '三个', '很', '非常', '特别',
  ]);

  const keywords = words
    .filter(w => !stopwords.has(w) && w.length > 1)
    .slice(0, 5);

  // 简单难度判断
  let difficulty: 'easy' | 'medium' | 'hard' = 'medium';
  if (text.length < 20) {
    difficulty = 'easy';
  } else if (text.length > 100) {
    difficulty = 'hard';
  }

  return {
    keywords: keywords.length > 0 ? keywords : ['未知'],
    topics: [],
    difficulty,
    confidence: 0.3, // 低置信度表示这是回退方案
  };
}

/**
 * 分析学生的薄弱领域
 * 基于学生的学习历史和掌握度数据
 */
export async function analyzeWeakAreas(
  studentHistory: Array<{
    knowledgePointId: number;
    knowledgePointName: string;
    masteryScore: number;
    attemptCount: number;
    correctCount: number;
    lastAttemptDate: Date;
  }>,
  threshold: number = 0.5
): Promise<WeakAreaAnalysis[]> {
  try {
    // 识别掌握度低于阈值的领域
    const weakAreas = studentHistory.filter(h => h.masteryScore < threshold);

    if (weakAreas.length === 0) {
      return [];
    }

    // 使用 LLM 生成改进建议
    const areasText = weakAreas
      .map(
        a =>
          `- ${a.knowledgePointName}: 掌握度 ${(a.masteryScore * 100).toFixed(0)}%, 尝试 ${a.attemptCount} 次，正确 ${a.correctCount} 次`
      )
      .join('\n');

    const prompt = `作为一个教育专家，请为以下学生的薄弱领域提供改进建议：

${areasText}

请以 JSON 格式返回每个薄弱领域的改进建议（数组）。`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: '你是一个教育专家，擅长分析学生学习数据并提供个性化学习建议。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    const suggestions = typeof content === 'string' ? parseRecommendations(content) : {};

    // 构建分析结果
    return weakAreas.map(area => ({
      knowledgePointId: area.knowledgePointId,
      knowledgePointName: area.knowledgePointName,
      masteryScore: area.masteryScore,
      attemptCount: area.attemptCount,
      correctCount: area.correctCount,
      accuracy: area.attemptCount > 0 ? area.correctCount / area.attemptCount : 0,
      lastAttemptDate: area.lastAttemptDate,
      recommendedActions: suggestions[area.knowledgePointName] || [
        `加强"${area.knowledgePointName}"的学习`,
        '尝试做更多相关练习题',
        '查看相关学习资料和视频',
      ],
    }));
  } catch (error) {
    console.error('Weak area analysis error:', error);
    // 回退到简单分析
    return studentHistory
      .filter(h => h.masteryScore < threshold)
      .map(h => ({
        knowledgePointId: h.knowledgePointId,
        knowledgePointName: h.knowledgePointName,
        masteryScore: h.masteryScore,
        attemptCount: h.attemptCount,
        correctCount: h.correctCount,
        accuracy: h.attemptCount > 0 ? h.correctCount / h.attemptCount : 0,
        lastAttemptDate: h.lastAttemptDate,
        recommendedActions: [
          `加强"${h.knowledgePointName}"的学习`,
          '尝试做更多相关练习题',
          '查看相关学习资料和视频',
        ],
      }));
  }
}

/**
 * 解析 LLM 返回的建议文本
 */
function parseRecommendations(text: string): Record<string, string[]> {
  const suggestions: Record<string, string[]> = {};

  // 简单的文本解析
  const lines = text.split('\n');
  let currentTopic = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
      const content = trimmed.substring(1).trim();
      if (currentTopic && !suggestions[currentTopic]) {
        suggestions[currentTopic] = [];
      }
      if (currentTopic) {
        suggestions[currentTopic].push(content);
      }
    } else if (trimmed && !trimmed.includes(':')) {
      currentTopic = trimmed;
    }
  }

  return suggestions;
}

/**
 * 计算学习进度指标
 */
export function calculateProgressMetrics(
  history: Array<{
    masteryScore: number;
    attemptCount: number;
    correctCount: number;
  }>
): {
  averageMastery: number;
  totalAttempts: number;
  totalCorrect: number;
  overallAccuracy: number;
  improvementTrend: 'improving' | 'stable' | 'declining';
} {
  if (history.length === 0) {
    return {
      averageMastery: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      overallAccuracy: 0,
      improvementTrend: 'stable',
    };
  }

  const averageMastery =
    history.reduce((sum, h) => sum + h.masteryScore, 0) / history.length;
  const totalAttempts = history.reduce((sum, h) => sum + h.attemptCount, 0);
  const totalCorrect = history.reduce((sum, h) => sum + h.correctCount, 0);
  const overallAccuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;

  // 简单的趋势分析
  let improvementTrend: 'improving' | 'stable' | 'declining' = 'stable';
  if (history.length >= 2) {
    const recent = history.slice(-3);
    const earlier = history.slice(0, Math.max(1, history.length - 3));

    const recentAvg =
      recent.reduce((sum, h) => sum + h.masteryScore, 0) / recent.length;
    const earlierAvg =
      earlier.reduce((sum, h) => sum + h.masteryScore, 0) / earlier.length;

    if (recentAvg > earlierAvg + 0.1) {
      improvementTrend = 'improving';
    } else if (recentAvg < earlierAvg - 0.1) {
      improvementTrend = 'declining';
    }
  }

  return {
    averageMastery,
    totalAttempts,
    totalCorrect,
    overallAccuracy,
    improvementTrend,
  };
}

/**
 * 生成个性化学习建议
 */
export async function generatePersonalizedRecommendations(
  studentProfile: {
    masteryScore: number;
    attemptCount: number;
    correctCount: number;
    learningStyle?: string;
    preferredResourceTypes?: string[];
  },
  weakAreas: WeakAreaAnalysis[]
): Promise<string[]> {
  try {
    const prompt = `基于以下学生学习档案和薄弱领域，生成 3-5 条个性化学习建议：

学生档案：
- 平均掌握度：${(studentProfile.masteryScore * 100).toFixed(0)}%
- 尝试次数：${studentProfile.attemptCount}
- 正确次数：${studentProfile.correctCount}
- 学习风格：${studentProfile.learningStyle || '未知'}
- 偏好资源类型：${studentProfile.preferredResourceTypes?.join('、') || '未指定'}

薄弱领域：
${weakAreas.map(a => `- ${a.knowledgePointName} (掌握度: ${(a.masteryScore * 100).toFixed(0)}%)`).join('\n')}

请提供具体、可行的学习建议。`;

    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: '你是一个教育专家，擅长根据学生数据生成个性化学习建议。',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === 'string') {
      return content
        .split('\n')
        .filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
        .map(line => line.replace(/^[-•]\s*/, '').trim())
        .filter(line => line.length > 0)
        .slice(0, 5);
    }

    return [];
  } catch (error) {
    console.error('Recommendation generation error:', error);
    return [
      '继续练习薄弱领域的相关题目',
      '查看相关知识点的学习资料',
      '参加小组讨论或请教老师',
    ];
  }
}
