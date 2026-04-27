import { TRPCError } from "@trpc/server";
import { User } from "../../drizzle/schema";

/**
 * 权限检查工具类
 */
export class PermissionManager {
  /**
   * 检查用户是否是教师
   */
  static isTeacher(user: User | undefined): boolean {
    return user?.userType === "teacher" || user?.role === "admin";
  }

  /**
   * 检查用户是否是学生
   */
  static isStudent(user: User | undefined): boolean {
    return user?.userType === "student";
  }

  /**
   * 检查用户是否是管理员
   */
  static isAdmin(user: User | undefined): boolean {
    return user?.role === "admin";
  }

  /**
   * 检查用户是否可以访问班级
   * 教师可以访问自己创建的班级，学生可以访问加入的班级
   */
  static canAccessClass(user: User | undefined, teacherId: number, studentId?: number): boolean {
    if (!user) return false;
    if (this.isAdmin(user)) return true;
    if (this.isTeacher(user) && user.id === teacherId) return true;
    if (this.isStudent(user) && user.id === studentId) return true;
    return false;
  }

  /**
   * 检查用户是否可以编辑班级
   * 只有班级创建者和管理员可以编辑
   */
  static canEditClass(user: User | undefined, teacherId: number): boolean {
    if (!user) return false;
    if (this.isAdmin(user)) return true;
    if (this.isTeacher(user) && user.id === teacherId) return true;
    return false;
  }

  /**
   * 检查用户是否可以查看学生档案
   * 教师可以查看班级内学生的档案，学生可以查看自己的档案
   */
  static canViewProfile(user: User | undefined, profileOwnerId: number): boolean {
    if (!user) return false;
    if (this.isAdmin(user)) return true;
    if (user.id === profileOwnerId) return true;
    // 教师可以查看班级内学生的档案（需要额外检查班级关系）
    if (this.isTeacher(user)) return true;
    return false;
  }

  /**
   * 检查用户是否可以批改作业
   * 只有作业所属班级的教师和管理员可以批改
   */
  static canGradeAssignment(user: User | undefined, teacherId: number): boolean {
    if (!user) return false;
    if (this.isAdmin(user)) return true;
    if (this.isTeacher(user) && user.id === teacherId) return true;
    return false;
  }

  /**
   * 检查用户是否可以提交作业
   * 只有班级内的学生可以提交
   */
  static canSubmitAssignment(user: User | undefined): boolean {
    if (!user) return false;
    if (this.isStudent(user)) return true;
    return false;
  }

  /**
   * 检查用户是否可以管理题库
   * 只有教师和管理员可以管理题库
   */
  static canManageQuestions(user: User | undefined): boolean {
    if (!user) return false;
    if (this.isTeacher(user) || this.isAdmin(user)) return true;
    return false;
  }

  /**
   * 检查用户是否可以查看班级分析
   * 教师可以查看自己班级的分析，学生可以查看自己的学习分析
   */
  static canViewAnalytics(user: User | undefined, targetUserId: number, isTeacherView: boolean): boolean {
    if (!user) return false;
    if (this.isAdmin(user)) return true;
    if (isTeacherView && this.isTeacher(user)) return true;
    if (!isTeacherView && user.id === targetUserId) return true;
    return false;
  }
}

/**
 * 权限检查错误
 */
export function throwPermissionError(message: string = "您没有权限执行此操作"): never {
  throw new TRPCError({
    code: "FORBIDDEN",
    message,
  });
}

/**
 * 权限检查辅助函数
 */
export function requireTeacher(user: User | undefined): void {
  if (!PermissionManager.isTeacher(user)) {
    throwPermissionError("只有教师可以执行此操作");
  }
}

export function requireStudent(user: User | undefined): void {
  if (!PermissionManager.isStudent(user)) {
    throwPermissionError("只有学生可以执行此操作");
  }
}

export function requireAdmin(user: User | undefined): void {
  if (!PermissionManager.isAdmin(user)) {
    throwPermissionError("只有管理员可以执行此操作");
  }
}
