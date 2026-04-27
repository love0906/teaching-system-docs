import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  json,
  index,
  unique,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["student", "teacher", "admin"]).default("student").notNull(),
  userType: mysqlEnum("userType", ["student", "teacher", "admin"]).default("student").notNull(), // 用户类型：学生、教师、管理员
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * 班级表 - 存储班级信息
 */
export const classes = mysqlTable(
  "classes",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    teacherId: int("teacherId").notNull(),
    courseId: int("courseId"),
    classSize: int("classSize").default(0),
    startDate: timestamp("startDate"),
    expectedEndDate: timestamp("expectedEndDate"),
    actualEndDate: timestamp("actualEndDate"),
    currentStage: mysqlEnum("currentStage", ["预科", "学习", "项目", "结业"]).default("学习"),
    status: mysqlEnum("status", ["active", "archived"]).default("active"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teacherIdx: index("class_teacher_idx").on(table.teacherId),
    statusIdx: index("class_status_idx").on(table.status),
  })
);

export type Class = typeof classes.$inferSelect;
export type InsertClass = typeof classes.$inferInsert;

/**
 * 课程表 - 存储课程信息
 */
export const courses = mysqlTable(
  "courses",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    code: varchar("code", { length: 50 }).unique(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  }
);

export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;

/**
 * 班级成员表 - 学生加入班级的关系
 */
export const classMembers = mysqlTable(
  "class_members",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("classId").notNull(),
    studentId: int("studentId").notNull(),
    joinedAt: timestamp("joinedAt").defaultNow().notNull(),
    status: mysqlEnum("status", ["active", "dropped", "graduated"]).default("active"),
  },
  (table) => ({
    classStudentUnique: unique("class_member_unique").on(table.classId, table.studentId),
    classIdx: index("member_class_idx").on(table.classId),
    studentIdx: index("member_student_idx").on(table.studentId),
  })
);

export type ClassMember = typeof classMembers.$inferSelect;
export type InsertClassMember = typeof classMembers.$inferInsert;

/**
 * 学生档案表 - 存储学生的详细信息
 */
export const studentProfiles = mysqlTable(
  "student_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    studentId: int("studentId").notNull().unique(),
    education: varchar("education", { length: 50 }),
    graduationYear: int("graduationYear"),
    university: varchar("university", { length: 255 }),
    major: varchar("major", { length: 255 }),
    certificateUrl: text("certificateUrl"),
    xuexinnetInfo: text("xuexinnetInfo"),
    learningAbilityScore: decimal("learningAbilityScore", { precision: 3, scale: 1 }),
    employmentCity: varchar("employmentCity", { length: 100 }),
    employmentCompany: varchar("employmentCompany", { length: 255 }),
    employmentSalary: varchar("employmentSalary", { length: 50 }),
    employmentIndustry: varchar("employmentIndustry", { length: 100 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    studentIdx: index("profile_student_idx").on(table.studentId),
  })
);

export type StudentProfile = typeof studentProfiles.$inferSelect;
export type InsertStudentProfile = typeof studentProfiles.$inferInsert;

/**
 * 作业表 - 存储作业信息
 */
export const assignments = mysqlTable(
  "assignments",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("classId").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    content: text("content"),
    dueDate: timestamp("dueDate").notNull(),
    maxScore: decimal("maxScore", { precision: 5, scale: 2 }).default("100"),
    status: mysqlEnum("status", ["draft", "published", "closed"]).default("draft"),
    createdBy: int("createdBy").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    classIdx: index("assign_class_idx").on(table.classId),
    createdByIdx: index("assign_createdBy_idx").on(table.createdBy),
  })
);

export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = typeof assignments.$inferInsert;

/**
 * 作业提交表 - 学生提交作业的记录
 */
export const assignmentSubmissions = mysqlTable(
  "assignment_submissions",
  {
    id: int("id").autoincrement().primaryKey(),
    assignmentId: int("assignmentId").notNull(),
    studentId: int("studentId").notNull(),
    content: text("content"),
    fileUrl: text("fileUrl"),
    submittedAt: timestamp("submittedAt").defaultNow().notNull(),
    status: mysqlEnum("status", ["submitted", "graded", "late"]).default("submitted"),
    score: decimal("score", { precision: 5, scale: 2 }),
    feedback: text("feedback"),
    gradedBy: int("gradedBy"),
    gradedAt: timestamp("gradedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    assignmentIdx: index("submit_assign_idx").on(table.assignmentId),
    studentIdx: index("submit_student_idx").on(table.studentId),
    statusIdx: index("submit_status_idx").on(table.status),
  })
);

export type AssignmentSubmission = typeof assignmentSubmissions.$inferSelect;
export type InsertAssignmentSubmission = typeof assignmentSubmissions.$inferInsert;

/**
 * 题库表 - 存储题目信息
 */
export const questions = mysqlTable(
  "questions",
  {
    id: int("id").autoincrement().primaryKey(),
    courseId: int("courseId").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    content: text("content"),
    type: mysqlEnum("type", ["single_choice", "multiple_choice", "short_answer", "essay"]).notNull(),
    difficulty: mysqlEnum("difficulty", ["easy", "medium", "hard"]).default("medium"),
    options: json("options"),
    answer: text("answer"),
    explanation: text("explanation"),
    knowledgePointId: int("knowledgePointId"),
    createdBy: int("createdBy").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    courseIdx: index("question_course_idx").on(table.courseId),
    difficultyIdx: index("question_difficulty_idx").on(table.difficulty),
  })
);

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = typeof questions.$inferInsert;

/**
 * 知识点表 - 存储课程知识点
 */
export const knowledgePoints = mysqlTable(
  "knowledge_points",
  {
    id: int("id").autoincrement().primaryKey(),
    courseId: int("courseId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    parentId: int("parentId"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    courseIdx: index("kp_course_idx").on(table.courseId),
  })
);

export type KnowledgePoint = typeof knowledgePoints.$inferSelect;
export type InsertKnowledgePoint = typeof knowledgePoints.$inferInsert;

/**
 * 学生反馈表 - 存储学生对教学的反馈
 */
export const studentFeedback = mysqlTable(
  "student_feedback",
  {
    id: int("id").autoincrement().primaryKey(),
    studentId: int("studentId").notNull(),
    classId: int("classId").notNull(),
    type: mysqlEnum("type", ["knowledge_point", "teaching", "question", "llm_explanation"]).notNull(),
    targetId: int("targetId"),
    rating: int("rating"),
    comment: text("comment"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    studentIdx: index("feedback_student_idx").on(table.studentId),
    classIdx: index("feedback_class_idx").on(table.classId),
  })
);

export type StudentFeedback = typeof studentFeedback.$inferSelect;
export type InsertStudentFeedback = typeof studentFeedback.$inferInsert;

/**
 * 题目评论表 - 存储对题目的讨论和评论
 */
export const questionComments = mysqlTable(
  "question_comments",
  {
    id: int("id").autoincrement().primaryKey(),
    questionId: int("questionId").notNull(),
    userId: int("userId").notNull(),
    content: text("content"),
    parentCommentId: int("parentCommentId"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    questionIdx: index("comment_question_idx").on(table.questionId),
    userIdx: index("comment_user_idx").on(table.userId),
  })
);

export type QuestionComment = typeof questionComments.$inferSelect;
export type InsertQuestionComment = typeof questionComments.$inferInsert;

/**
 * 教师评价表 - 存储教师对学生的评价
 */
export const teacherEvaluations = mysqlTable(
  "teacher_evaluations",
  {
    id: int("id").autoincrement().primaryKey(),
    teacherId: int("teacherId").notNull(),
    studentId: int("studentId").notNull(),
    classId: int("classId").notNull(),
    participationScore: int("participationScore"), // 参与度评分 (1-5)
    understandingScore: int("understandingScore"), // 理解度评分 (1-5)
    progressScore: int("progressScore"), // 进度评分 (1-5)
    comment: text("comment"), // 评价备注
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    teacherIdx: index("eval_teacher_idx").on(table.teacherId),
    studentIdx: index("eval_student_idx").on(table.studentId),
    classIdx: index("eval_class_idx").on(table.classId),
  })
);
export type TeacherEvaluation = typeof teacherEvaluations.$inferSelect;
export type InsertTeacherEvaluation = typeof teacherEvaluations.$inferInsert;

/**
 * 反馈统计表 - 存储反馈的聚合统计数据
 */
export const feedbackStats = mysqlTable(
  "feedback_stats",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("classId").notNull(),
    type: mysqlEnum("type", ["knowledge_point", "teaching", "question", "overall"]).notNull(),
    targetId: int("targetId"), // 对应的知识点、讲解等的 ID
    totalFeedback: int("totalFeedback").default(0), // 总反馈数
    avgRating: decimal("avgRating", { precision: 3, scale: 2 }).default("0"), // 平均评分
    ratingDistribution: json("ratingDistribution"), // 评分分布 {1: count, 2: count, ...}
    lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    classIdx: index("stats_class_idx").on(table.classId),
    typeIdx: index("stats_type_idx").on(table.type),
  })
);
export type FeedbackStats = typeof feedbackStats.$inferSelect;
export type InsertFeedbackStats = typeof feedbackStats.$inferInsert;
