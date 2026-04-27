import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { knowledgePoints, questions, assignmentSubmissions, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Knowledge Graph Router
 * 
 * Handles knowledge graph management:
 * - Create and manage knowledge points
 * - Build knowledge point relationships
 * - Visualize knowledge graph
 * - Recommend learning paths
 */

export const knowledgeGraphRouter = router({
  /**
   * Create a knowledge point
   */
  createKnowledgePoint: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      name: z.string().min(1).max(255),
      description: z.string().optional(),
      parentId: z.number().optional(),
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
        const result = await db.insert(knowledgePoints).values({
          courseId: input.courseId,
          name: input.name,
          description: input.description,
          parentId: input.parentId,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        return {
          success: true,
          knowledgePointId: (result as any).insertId,
        };
      } catch (error) {
        console.error("Error creating knowledge point:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create knowledge point",
        });
      }
    }),

  /**
   * Get knowledge point hierarchy
   */
  getKnowledgePointHierarchy: protectedProcedure
    .input(z.object({
      courseId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        // Build hierarchy
        const buildHierarchy = (points: any[], parentId: number | null = null): any[] => {
          return points
            .filter((p) => p.parentId === parentId)
            .map((p) => ({
              id: p.id,
              name: p.name,
              description: p.description,
              children: buildHierarchy(points, p.id),
            }));
        };

        return buildHierarchy(allPoints);
      } catch (error) {
        console.error("Error getting knowledge point hierarchy:", error);
        return [];
      }
    }),

  /**
   * Get knowledge point mastery for a student
   */
  getStudentMastery: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        // Get all knowledge points
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        // Get student submissions for questions related to each knowledge point
        const masteryData = await Promise.all(
          allPoints.map(async (kp: any) => {
            const relatedQuestions = await db
              .select()
              .from(questions)
              .where(eq(questions.knowledgePointId, kp.id));

            const questionIds = relatedQuestions.map((q: any) => q.id);

            if (questionIds.length === 0) {
              return {
                knowledgePointId: kp.id,
                name: kp.name,
                masteryScore: 0,
                questionCount: 0,
              };
            }

            // Get submissions for these questions
            const submissions = await db
              .select()
              .from(assignmentSubmissions)
              .where(eq(assignmentSubmissions.studentId, input.studentId));

            const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
            const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

            return {
              knowledgePointId: kp.id,
              name: kp.name,
              masteryScore:
                scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
              questionCount: relatedQuestions.length,
            };
          })
        );

        return masteryData;
      } catch (error) {
        console.error("Error getting student mastery:", error);
        return [];
      }
    }),

  /**
   * Get learning path recommendations
   */
  getLearningPath: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        // Get all knowledge points
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        // Get student mastery data
        const masteryData = await Promise.all(
          allPoints.map(async (kp: any) => {
            const relatedQuestions = await db
              .select()
              .from(questions)
              .where(eq(questions.knowledgePointId, kp.id));

            const questionIds = relatedQuestions.map((q: any) => q.id);

            if (questionIds.length === 0) {
              return {
                knowledgePointId: kp.id,
                name: kp.name,
                masteryScore: 0,
                priority: "high",
              };
            }

            // Get submissions
            const submissions = await db
              .select()
              .from(assignmentSubmissions)
              .where(eq(assignmentSubmissions.studentId, input.studentId));

            const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
            const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));
            const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

            // Determine priority based on mastery
            let priority = "low";
            if (avgScore < 60) {
              priority = "high";
            } else if (avgScore < 75) {
              priority = "medium";
            }

            return {
              knowledgePointId: kp.id,
              name: kp.name,
              masteryScore: Math.round(avgScore * 100) / 100,
              priority,
              parentId: kp.parentId,
            };
          })
        );

        // Sort by priority and mastery score
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return masteryData.sort((a, b) => {
          const priorityDiff = priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
          if (priorityDiff !== 0) return priorityDiff;
          return a.masteryScore - b.masteryScore;
        });
      } catch (error) {
        console.error("Error getting learning path:", error);
        return [];
      }
    }),

  /**
   * Get knowledge point statistics
   */
  getKnowledgePointStats: protectedProcedure
    .input(z.object({
      courseId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        const stats = await Promise.all(
          allPoints.map(async (kp: any) => {
            const relatedQuestions = await db
              .select()
              .from(questions)
              .where(eq(questions.knowledgePointId, kp.id));

            return {
              knowledgePointId: kp.id,
              name: kp.name,
              questionCount: relatedQuestions.length,
            };
          })
        );

        return {
          totalKnowledgePoints: allPoints.length,
          totalQuestions: stats.reduce((sum, s) => sum + s.questionCount, 0),
          knowledgePoints: stats,
        };
      } catch (error) {
        console.error("Error getting knowledge point stats:", error);
        return null;
      }
    }),

  /**
   * Get knowledge graph visualization data
   */
  getGraphData: protectedProcedure
    .input(z.object({
      courseId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { nodes: [], edges: [] };

      try {
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        // Create nodes
        const nodes = allPoints.map((kp: any) => ({
          id: kp.id.toString(),
          label: kp.name,
          title: kp.description || kp.name,
        }));

        // Create edges (parent-child relationships)
        const edges = allPoints
          .filter((kp: any) => kp.parentId !== null)
          .map((kp: any) => ({
            from: kp.parentId.toString(),
            to: kp.id.toString(),
            label: "prerequisite",
          }));

        return { nodes, edges };
      } catch (error) {
        console.error("Error getting graph data:", error);
        return { nodes: [], edges: [] };
      }
    }),

  /**
   * Get recommended next topics based on current mastery
   */
  getNextTopics: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      studentId: z.number(),
      currentKnowledgePointId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        // Get all knowledge points
        const allPoints = await db
          .select()
          .from(knowledgePoints)
          .where(eq(knowledgePoints.courseId, input.courseId));

        // Get current knowledge point
        const currentPoint = allPoints.find((kp: any) => kp.id === input.currentKnowledgePointId);

        if (!currentPoint) {
          return [];
        }

        // Get related points (siblings or children)
        let relatedPoints: any[] = [];

        if (currentPoint.parentId) {
          // Get siblings
          relatedPoints = allPoints.filter((kp: any) => kp.parentId === currentPoint.parentId && kp.id !== input.currentKnowledgePointId);
        } else {
          // Get children
          relatedPoints = allPoints.filter((kp: any) => kp.parentId === input.currentKnowledgePointId);
        }

        // Get mastery scores for related points
        const recommendations = await Promise.all(
          relatedPoints.map(async (kp: any) => {
            const relatedQuestions = await db
              .select()
              .from(questions)
              .where(eq(questions.knowledgePointId, kp.id));

            return {
              knowledgePointId: kp.id,
              name: kp.name,
              description: kp.description,
              questionCount: relatedQuestions.length,
              reason: "推荐学习此知识点以完善知识体系",
            };
          })
        );

        return recommendations;
      } catch (error) {
        console.error("Error getting next topics:", error);
        return [];
      }
    }),
});
