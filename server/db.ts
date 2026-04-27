import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  classes,
  classMembers,
  assignments,
  assignmentSubmissions,
  studentProfiles,
  questions,
  knowledgePoints,
  courses,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ 班级相关查询 ============

export async function getClassesByTeacher(teacherId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(classes).where(eq(classes.teacherId, teacherId));
}

export async function getClassById(classId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(classes).where(eq(classes.id, classId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createClass(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classes).values(data);
  return result;
}

export async function updateClass(classId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(classes).set(data).where(eq(classes.id, classId));
}

// ============ 班级成员相关查询 ============

export async function getClassMembers(classId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(classMembers)
    .where(eq(classMembers.classId, classId));
}

export async function addStudentToClass(classId: number, studentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(classMembers).values({ classId, studentId });
}

export async function getStudentClasses(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(classMembers)
    .where(eq(classMembers.studentId, studentId));
}

// ============ 学生档案相关查询 ============

export async function getStudentProfile(studentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.studentId, studentId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdateStudentProfile(studentId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getStudentProfile(studentId);
  if (existing) {
    return db
      .update(studentProfiles)
      .set(data)
      .where(eq(studentProfiles.studentId, studentId));
  } else {
    return db.insert(studentProfiles).values({ studentId, ...data });
  }
}

// ============ 作业相关查询 ============

export async function getAssignmentsByClass(classId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(assignments)
    .where(eq(assignments.classId, classId))
    .orderBy(desc(assignments.createdAt));
}

export async function getAssignmentById(assignmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(assignments)
    .where(eq(assignments.id, assignmentId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAssignment(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(assignments).values(data);
}

export async function updateAssignment(assignmentId: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(assignments).set(data).where(eq(assignments.id, assignmentId));
}

// ============ 作业提交相关查询 ============

export async function getSubmissionsByAssignment(assignmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(assignmentSubmissions)
    .where(eq(assignmentSubmissions.assignmentId, assignmentId));
}

export async function getStudentSubmission(assignmentId: number, studentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(assignmentSubmissions)
    .where(
      and(
        eq(assignmentSubmissions.assignmentId, assignmentId),
        eq(assignmentSubmissions.studentId, studentId)
      )
    )
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function submitAssignment(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(assignmentSubmissions).values(data);
}

export async function gradeSubmission(submissionId: number, score: number, feedback: string, gradedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(assignmentSubmissions)
    .set({
      score: score.toString(),
      feedback,
      gradedBy,
      gradedAt: new Date(),
      status: "graded",
    })
    .where(eq(assignmentSubmissions.id, submissionId))
}

// ============ 题库相关查询 ============

export async function getQuestionsByCourse(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(questions).where(eq(questions.courseId, courseId));
}

export async function getQuestionById(questionId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(questions)
    .where(eq(questions.id, questionId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createQuestion(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(questions).values(data);
}

// ============ 知识点相关查询 ============

export async function getKnowledgePointsByCourse(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(knowledgePoints).where(eq(knowledgePoints.courseId, courseId));
}

export async function createKnowledgePoint(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(knowledgePoints).values(data);
}

// ============ 课程相关查询 ============

export async function getCourseById(courseId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCourse(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(courses).values(data);
}
