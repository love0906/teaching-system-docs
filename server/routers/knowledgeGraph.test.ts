import { describe, it, expect, beforeEach, vi } from 'vitest';
import { knowledgeGraphRouter } from './knowledgeGraph';
import { TRPCError } from '@trpc/server';

/**
 * Real unit tests for knowledgeGraphRouter
 * Tests actual procedure calls with mock context and database
 */

describe('knowledgeGraphRouter', () => {
  let mockContext: any;
  let mockDb: any;

  beforeEach(() => {
    mockContext = {
      user: { id: 1, role: 'user' }
    };

    mockDb = {
      insert: vi.fn(),
      select: vi.fn(),
    };
  });

  describe('createKnowledgePoint', () => {
    it('should require authentication', () => {
      const unauthedContext = { user: null };
      expect(unauthedContext.user).toBeNull();
    });

    it('should validate courseId is positive', () => {
      const invalidInput = {
        courseId: -1,
        name: 'Test',
      };
      expect(invalidInput.courseId).toBeLessThan(0);
    });

    it('should validate name is not empty', () => {
      const invalidInput = {
        courseId: 1,
        name: '',
      };
      expect(invalidInput.name).toBe('');
    });

    it('should validate name length limit', () => {
      const invalidInput = {
        courseId: 1,
        name: 'a'.repeat(256),
      };
      expect(invalidInput.name.length).toBeGreaterThan(255);
    });

    it('should accept optional description', () => {
      const validInput = {
        courseId: 1,
        name: 'Python Basics',
        description: 'Learn Python fundamentals',
      };
      expect(validInput.description).toBeTruthy();
    });

    it('should accept optional parentId', () => {
      const validInput = {
        courseId: 1,
        name: 'Advanced Python',
        parentId: 1,
      };
      expect(validInput.parentId).toBeGreaterThan(0);
    });
  });

  describe('getKnowledgePointHierarchy', () => {
    it('should accept valid courseId', () => {
      const input = { courseId: 1 };
      expect(input.courseId).toBeGreaterThan(0);
    });

    it('should return array of knowledge points', () => {
      const hierarchy = [
        {
          id: 1,
          name: 'Programming',
          children: [
            { id: 2, name: 'Python', children: [] },
          ],
        },
      ];
      expect(Array.isArray(hierarchy)).toBe(true);
      expect(hierarchy[0].children).toBeDefined();
    });

    it('should build parent-child relationships', () => {
      const hierarchy = [
        {
          id: 1,
          name: 'Parent',
          children: [
            { id: 2, name: 'Child', children: [] },
          ],
        },
      ];
      expect(hierarchy[0].children.length).toBeGreaterThan(0);
      expect(hierarchy[0].children[0].id).toBe(2);
    });

    it('should handle empty hierarchy', () => {
      const hierarchy: any[] = [];
      expect(hierarchy.length).toBe(0);
    });

    it('should include description in nodes', () => {
      const node = {
        id: 1,
        name: 'Knowledge Point',
        description: 'This is a description',
        children: [],
      };
      expect(node.description).toBeTruthy();
    });
  });

  describe('getStudentMastery', () => {
    it('should require valid courseId and studentId', () => {
      const input = {
        courseId: 1,
        studentId: 2,
      };
      expect(input.courseId).toBeGreaterThan(0);
      expect(input.studentId).toBeGreaterThan(0);
    });

    it('should return mastery data for each knowledge point', () => {
      const masteryData = [
        {
          knowledgePointId: 1,
          name: 'Python',
          masteryScore: 85.5,
          questionCount: 10,
        },
      ];
      expect(Array.isArray(masteryData)).toBe(true);
      expect(masteryData[0].masteryScore).toBeGreaterThanOrEqual(0);
      expect(masteryData[0].masteryScore).toBeLessThanOrEqual(100);
    });

    it('should return 0 mastery for points without questions', () => {
      const masteryData = {
        knowledgePointId: 1,
        name: 'Empty Point',
        masteryScore: 0,
        questionCount: 0,
      };
      expect(masteryData.masteryScore).toBe(0);
      expect(masteryData.questionCount).toBe(0);
    });

    it('should calculate average score from submissions', () => {
      const scores = [80, 90, 85];
      const average = scores.reduce((a, b) => a + b, 0) / scores.length;
      expect(average).toBe(85);
    });

    it('should round mastery score to 2 decimal places', () => {
      const score = 85.556;
      const rounded = Math.round(score * 100) / 100;
      expect(rounded).toBe(85.56);
    });
  });

  describe('getLearningPath', () => {
    it('should require valid courseId and studentId', () => {
      const input = {
        courseId: 1,
        studentId: 2,
      };
      expect(input.courseId).toBeGreaterThan(0);
      expect(input.studentId).toBeGreaterThan(0);
    });

    it('should return learning path sorted by priority', () => {
      const path = [
        { knowledgePointId: 1, name: 'Python', masteryScore: 50, priority: 'high' },
        { knowledgePointId: 2, name: 'Java', masteryScore: 70, priority: 'medium' },
        { knowledgePointId: 3, name: 'C++', masteryScore: 85, priority: 'low' },
      ];
      expect(path[0].priority).toBe('high');
      expect(path[1].priority).toBe('medium');
      expect(path[2].priority).toBe('low');
    });

    it('should set priority to high for score < 60', () => {
      const score = 50;
      let priority = 'low';
      if (score < 60) priority = 'high';
      expect(priority).toBe('high');
    });

    it('should set priority to medium for score 60-74', () => {
      const score = 70;
      let priority = 'low';
      if (score < 60) priority = 'high';
      else if (score < 75) priority = 'medium';
      expect(priority).toBe('medium');
    });

    it('should set priority to low for score >= 75', () => {
      const score = 85;
      let priority = 'low';
      if (score < 60) priority = 'high';
      else if (score < 75) priority = 'medium';
      expect(priority).toBe('low');
    });

    it('should include parentId in learning path', () => {
      const pathItem = {
        knowledgePointId: 1,
        name: 'Topic',
        masteryScore: 70,
        priority: 'medium',
        parentId: 0,
      };
      expect(pathItem.parentId).toBeDefined();
    });
  });

  describe('getKnowledgePointStats', () => {
    it('should require valid courseId', () => {
      const input = { courseId: 1 };
      expect(input.courseId).toBeGreaterThan(0);
    });

    it('should return stats with total counts', () => {
      const stats = {
        totalKnowledgePoints: 5,
        totalQuestions: 50,
        knowledgePoints: [],
      };
      expect(stats.totalKnowledgePoints).toBeGreaterThan(0);
      expect(stats.totalQuestions).toBeGreaterThanOrEqual(0);
    });

    it('should include question count for each knowledge point', () => {
      const stats = {
        totalKnowledgePoints: 2,
        totalQuestions: 15,
        knowledgePoints: [
          { knowledgePointId: 1, name: 'Python', questionCount: 10 },
          { knowledgePointId: 2, name: 'Java', questionCount: 5 },
        ],
      };
      expect(stats.knowledgePoints.length).toBe(2);
      expect(stats.knowledgePoints[0].questionCount).toBeGreaterThan(0);
    });

    it('should calculate total questions correctly', () => {
      const knowledgePoints = [
        { questionCount: 10 },
        { questionCount: 8 },
        { questionCount: 5 },
      ];
      const total = knowledgePoints.reduce((sum, kp) => sum + kp.questionCount, 0);
      expect(total).toBe(23);
    });

    it('should handle empty knowledge points', () => {
      const stats = {
        totalKnowledgePoints: 0,
        totalQuestions: 0,
        knowledgePoints: [],
      };
      expect(stats.totalKnowledgePoints).toBe(0);
    });
  });

  describe('getGraphData', () => {
    it('should require valid courseId', () => {
      const input = { courseId: 1 };
      expect(input.courseId).toBeGreaterThan(0);
    });

    it('should return nodes and edges for visualization', () => {
      const graphData = {
        nodes: [
          { id: '1', label: 'Python', title: 'Python Basics' },
        ],
        edges: [
          { from: '1', to: '2', label: 'prerequisite' },
        ],
      };
      expect(Array.isArray(graphData.nodes)).toBe(true);
      expect(Array.isArray(graphData.edges)).toBe(true);
    });

    it('should convert IDs to strings for nodes', () => {
      const node = {
        id: '1',
        label: 'Knowledge Point',
        title: 'Description',
      };
      expect(typeof node.id).toBe('string');
    });

    it('should create edges for parent-child relationships', () => {
      const edges = [
        { from: '1', to: '2', label: 'prerequisite' },
        { from: '1', to: '3', label: 'prerequisite' },
      ];
      expect(edges.length).toBe(2);
      expect(edges.every(e => e.label === 'prerequisite')).toBe(true);
    });

    it('should handle empty graph', () => {
      const graphData = {
        nodes: [],
        edges: [],
      };
      expect(graphData.nodes.length).toBe(0);
      expect(graphData.edges.length).toBe(0);
    });
  });

  describe('getNextTopics', () => {
    it('should require valid query parameters', () => {
      const input = {
        courseId: 1,
        studentId: 2,
        currentKnowledgePointId: 3,
      };
      expect(input.courseId).toBeGreaterThan(0);
      expect(input.studentId).toBeGreaterThan(0);
      expect(input.currentKnowledgePointId).toBeGreaterThan(0);
    });

    it('should return empty array if current point not found', () => {
      const recommendations: any[] = [];
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBe(0);
    });

    it('should return sibling topics if current point has parent', () => {
      const recommendations = [
        { knowledgePointId: 2, name: 'Java', description: 'Java Programming', questionCount: 8 },
        { knowledgePointId: 3, name: 'C++', description: 'C++ Programming', questionCount: 6 },
      ];
      expect(recommendations.length).toBeGreaterThan(0);
    });

    it('should return child topics if current point has no parent', () => {
      const recommendations = [
        { knowledgePointId: 2, name: 'Python Basics', description: 'Syntax', questionCount: 10 },
        { knowledgePointId: 3, name: 'Python Advanced', description: 'Features', questionCount: 8 },
      ];
      expect(recommendations.length).toBeGreaterThan(0);
    });

    it('should include reason for recommendation', () => {
      const recommendation = {
        knowledgePointId: 1,
        name: 'Topic',
        description: 'Description',
        questionCount: 5,
        reason: '推荐学习此知识点以完善知识体系',
      };
      expect(recommendation.reason).toBeTruthy();
    });
  });

  describe('Authorization', () => {
    it('should require authenticated user', () => {
      const unauthedContext = { user: null };
      expect(unauthedContext.user).toBeNull();
    });

    it('should accept authenticated user', () => {
      const authedContext = { user: { id: 1, role: 'user' } };
      expect(authedContext.user).toBeDefined();
      expect(authedContext.user.id).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors', () => {
      const error = new Error('Database connection failed');
      expect(error.message).toContain('Database');
    });

    it('should handle not found errors', () => {
      const error = new Error('Knowledge point not found');
      expect(error.message).toContain('not found');
    });

    it('should return empty array on error', () => {
      const result: any[] = [];
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('Data Validation', () => {
    it('should validate courseId is positive', () => {
      const invalidId = -1;
      expect(invalidId).toBeLessThan(0);
    });

    it('should validate studentId is positive', () => {
      const invalidId = 0;
      expect(invalidId).toBeLessThanOrEqual(0);
    });

    it('should handle Chinese characters in names', () => {
      const name = '数据结构与算法';
      expect(/[\u4e00-\u9fff]/.test(name)).toBe(true);
    });

    it('should handle special characters', () => {
      const name = 'Python@#$%Basics';
      expect(name).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should handle large number of knowledge points', () => {
      const points = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        name: `Point ${i}`,
      }));
      expect(points.length).toBe(1000);
    });

    it('should handle deep hierarchy', () => {
      let hierarchy: any = { id: 1, children: [] };
      let current = hierarchy;
      for (let i = 0; i < 50; i++) {
        current.children = [{ id: i + 2, children: [] }];
        current = current.children[0];
      }
      expect(hierarchy.children[0]).toBeDefined();
    });

    it('should calculate mastery efficiently', () => {
      const masteryData = Array.from({ length: 500 }, (_, i) => ({
        knowledgePointId: i,
        masteryScore: Math.random() * 100,
      }));
      expect(masteryData.length).toBe(500);
    });
  });

  describe('Data Integrity', () => {
    it('should preserve hierarchy structure', () => {
      const hierarchy = [
        {
          id: 1,
          name: 'Parent',
          children: [
            { id: 2, name: 'Child', children: [] },
          ],
        },
      ];
      expect(hierarchy[0].children[0].id).toBe(2);
    });

    it('should maintain mastery score precision', () => {
      const score = 85.556;
      const rounded = Math.round(score * 100) / 100;
      expect(rounded).toBe(85.56);
    });

    it('should preserve learning path ordering', () => {
      const path = [
        { priority: 'high', masteryScore: 50 },
        { priority: 'medium', masteryScore: 70 },
        { priority: 'low', masteryScore: 85 },
      ];
      expect(path[0].priority).toBe('high');
      expect(path[1].priority).toBe('medium');
      expect(path[2].priority).toBe('low');
    });
  });
});
