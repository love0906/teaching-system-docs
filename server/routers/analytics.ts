import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  classes,
  classMembers,
  assignments,
  assignmentSubmissions,
  studentProfiles,
  users,
} from "../../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

/**
 * Analytics Router
 * 
 * Handles teaching data analysis and reporting:
 * - Class performance overview
 * - Student learning curves
 * - Knowledge point mastery analysis
 * - Risk monitoring
 */

export const analyticsRouter = router({
  /**
   * Get class performance overview
   */
  getClassOverview: protectedProcedure
    .input(z.object({
      classId: z.number(),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        // Get class info
        const classInfo = await db
          .select()
          .from(classes)
          .where(eq(classes.id, input.classId))
          .limit(1);

        if (classInfo.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Class not found" });
        }

        // Get class members
        const members = await db
          .select()
          .from(classMembers)
          .where(eq(classMembers.classId, input.classId));

        const studentIds = members.map((m) => m.studentId);

        // Get student profiles
        let profilesQuery = db.select().from(studentProfiles) as any;
        if (studentIds.length > 0) {
          const { inArray } = await import("drizzle-orm");
          profilesQuery = db
            .select()
            .from(studentProfiles)
            .where(inArray(studentProfiles.studentId, studentIds));
        }
        const profiles = await profilesQuery;

        // Calculate statistics
        const totalStudents = members.length;
        const avgLearningScore =
          profiles.length > 0
            ? profiles.reduce((sum: number, p: any) => sum + (p.learningAbilityScore || 0), 0) /
              profiles.length
            : 0;

        const employedCount = profiles.filter((p: any) => p.employmentCompany).length;
        const employmentRate = totalStudents > 0 ? (employedCount / totalStudents) * 100 : 0;

        // Get assignments and submissions
        const classAssignments = await db
          .select()
          .from(assignments)
          .where(eq(assignments.classId, input.classId));

        const assignmentIds = classAssignments.map((a) => a.id);
        let submissionsQuery = db.select().from(assignmentSubmissions) as any;
        if (assignmentIds.length > 0) {
          const { inArray } = await import("drizzle-orm");
          submissionsQuery = db
            .select()
            .from(assignmentSubmissions)
            .where(inArray(assignmentSubmissions.assignmentId, assignmentIds));
        }
        const submissions = await submissionsQuery;

        const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
        const avgScore =
          gradedSubmissions.length > 0
            ? gradedSubmissions.reduce((sum: number, s: any) => sum + parseFloat(s.score || "0"), 0) /
              gradedSubmissions.length
            : 0;

        const submissionRate =
          totalStudents > 0 ? (submissions.length / (totalStudents * classAssignments.length)) * 100 : 0;

        return {
          classId: input.classId,
          className: classInfo[0].name,
          totalStudents,
          totalAssignments: classAssignments.length,
          totalSubmissions: submissions.length,
          gradedSubmissions: gradedSubmissions.length,
          avgLearningScore: Math.round(avgLearningScore * 100) / 100,
          employmentRate: Math.round(employmentRate * 100) / 100,
          avgScore: Math.round(avgScore * 100) / 100,
          submissionRate: Math.round(submissionRate * 100) / 100,
          currentStage: classInfo[0].currentStage,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Error getting class overview:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get class overview",
        });
      }
    }),

  /**
   * Get individual student performance
   */
  getStudentPerformance: protectedProcedure
    .input(z.object({
      classId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        // Get student info
        const student = await db
          .select()
          .from(users)
          .where(eq(users.id, input.studentId))
          .limit(1);

        if (student.length === 0) {
          return null;
        }

        // Get student profile
        const profile = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        // Get student submissions
        const submissions = await db
          .select()
          .from(assignmentSubmissions)
          .where(eq(assignmentSubmissions.studentId, input.studentId));

        const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
        const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

        return {
          studentId: input.studentId,
          name: student[0].name,
          email: student[0].email,
          learningAbilityScore: profile[0]?.learningAbilityScore || 0,
          totalSubmissions: submissions.length,
          gradedSubmissions: gradedSubmissions.length,
          avgScore: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
          maxScore: scores.length > 0 ? Math.max(...scores) : 0,
          minScore: scores.length > 0 ? Math.min(...scores) : 0,
          employmentCity: profile[0]?.employmentCity || "",
          employmentCompany: profile[0]?.employmentCompany || "",
        };
      } catch (error) {
        console.error("Error getting student performance:", error);
        return null;
      }
    }),

  /**
   * Get assignment completion rate
   */
  getAssignmentStats: protectedProcedure
    .input(z.object({
      classId: z.number(),
      assignmentId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        let assignmentsQuery = db
          .select()
          .from(assignments)
          .where(eq(assignments.classId, input.classId)) as any;

        if (input.assignmentId) {
          const allAssignments = await assignmentsQuery;
          assignmentsQuery = allAssignments.filter((a: any) => a.id === input.assignmentId);
        }

        const classAssignments = Array.isArray(assignmentsQuery) ? assignmentsQuery : await assignmentsQuery;

        const results = await Promise.all(
          classAssignments.map(async (assignment: any) => {
            const submissions = await db
              .select()
              .from(assignmentSubmissions)
              .where(eq(assignmentSubmissions.assignmentId, assignment.id));

            const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
            const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

            return {
              assignmentId: assignment.id,
              title: assignment.title,
              dueDate: assignment.dueDate,
              totalSubmissions: submissions.length,
              gradedCount: gradedSubmissions.length,
              avgScore: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
              completionRate: Math.round(((submissions.length / (input as any).classSize || 1) * 100) * 100) / 100,
            };
          })
        );

        return results;
      } catch (error) {
        console.error("Error getting assignment stats:", error);
        return [];
      }
    }),

  /**
   * Get learning curve for a student
   */
  getLearningCurve: protectedProcedure
    .input(z.object({
      classId: z.number(),
      studentId: z.number(),
      limit: z.number().default(10),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        // Get student submissions ordered by date
        const submissions = await db
          .select()
          .from(assignmentSubmissions)
          .where(
            and(
              eq(assignmentSubmissions.studentId, input.studentId),
              eq(assignmentSubmissions.status, "graded")
            )
          )
          .limit(input.limit);

        return submissions.map((sub: any) => ({
          submissionId: sub.id,
          assignmentId: sub.assignmentId,
          score: parseFloat(sub.score || "0"),
          submittedAt: sub.submittedAt,
          gradedAt: sub.gradedAt,
        }));
      } catch (error) {
        console.error("Error getting learning curve:", error);
        return [];
      }
    }),

  /**
   * Get risk monitoring data
   */
  getRiskMonitoring: protectedProcedure
    .input(z.object({
      classId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { atRisk: [], warning: [], healthy: [] };

      try {
        // Get class members
        const members = await db
          .select()
          .from(classMembers)
          .where(eq(classMembers.classId, input.classId));

        const studentIds = members.map((m) => m.studentId);

        // Analyze each student
        const risks = await Promise.all(
          studentIds.map(async (studentId) => {
            const submissions = await db
              .select()
              .from(assignmentSubmissions)
              .where(eq(assignmentSubmissions.studentId, studentId));

            const gradedSubmissions = submissions.filter((s: any) => s.status === "graded");
            const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

            const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
            const submissionRate = submissions.length > 0 ? (gradedSubmissions.length / submissions.length) * 100 : 0;

            const user = await db
              .select()
              .from(users)
              .where(eq(users.id, studentId))
              .limit(1);

            return {
              studentId,
              name: user[0]?.name || "Unknown",
              avgScore: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
              submissionRate: Math.round(submissionRate * 100) / 100,
              riskLevel:
                (avgScore as number) < 60 || submissionRate < 50 ? "high" :
                (avgScore as number) < 75 || submissionRate < 75 ? "medium" : "low",
            };
          })
        );

        return {
          atRisk: risks.filter((r) => r.riskLevel === "high"),
          warning: risks.filter((r) => r.riskLevel === "medium"),
          healthy: risks.filter((r) => r.riskLevel === "low"),
        };
      } catch (error) {
        console.error("Error getting risk monitoring:", error);
        return { atRisk: [], warning: [], healthy: [] };
      }
    }),

  /**
   * Generate learning report
   */
  generateLearningReport: protectedProcedure
    .input(z.object({
      classId: z.number(),
      studentId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        // Get student performance
        const performance = await db
          .select()
          .from(assignmentSubmissions)
          .where(eq(assignmentSubmissions.studentId, input.studentId));

        const gradedSubmissions = performance.filter((s: any) => s.status === "graded");
        const scores = gradedSubmissions.map((s: any) => parseFloat(s.score || "0"));

        // Get student profile
        const profile = await db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.studentId, input.studentId))
          .limit(1);

        const user = await db
          .select()
          .from(users)
          .where(eq(users.id, input.studentId))
          .limit(1);

        return {
          studentId: input.studentId,
          studentName: user[0]?.name || "Unknown",
          reportDate: new Date(),
          totalAssignments: performance.length,
          completedAssignments: gradedSubmissions.length,
          avgScore: scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0,
          learningAbilityScore: profile[0]?.learningAbilityScore || 0,
          summary: `学生 ${user[0]?.name} 在本期课程中共完成 ${gradedSubmissions.length} 项作业，平均成绩为 ${scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : 0} 分。`,
          recommendations: generateRecommendations(
            scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
            (profile[0]?.learningAbilityScore || 0) as number
          ),
        };
      } catch (error) {
        console.error("Error generating learning report:", error);
        return null;
      }
    }),
});

/**
 * Helper function to generate recommendations
 */
function generateRecommendations(avgScore: number | string, learningAbility: number | string): string[] {
  const recommendations: string[] = [];
  const avg = typeof avgScore === 'string' ? parseFloat(avgScore) : avgScore;
  const ability = typeof learningAbility === 'string' ? parseFloat(learningAbility) : learningAbility;

  if (avg < 60) {
    recommendations.push("需要加强基础知识学习");
    recommendations.push("建议参加额外辅导课程");
  } else if (avg < 75) {
    recommendations.push("继续巩固核心知识点");
    recommendations.push("建议做更多练习题");
  } else {
    recommendations.push("学习进度良好");
    recommendations.push("可以尝试更高难度的题目");
  }

  if (ability < 60) {
    recommendations.push("学习能力评分较低，建议改进学习方法");
  }

  return recommendations;
}
