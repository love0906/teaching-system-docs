import { useAuth } from "@/_core/hooks/useAuth";

/**
 * 权限检查 hook
 */
export function usePermissions() {
  const { user } = useAuth();

  return {
    // 角色检查
    isTeacher: user?.userType === "teacher" || user?.role === "admin",
    isStudent: user?.userType === "student",
    isAdmin: user?.role === "admin",

    // 权限检查方法
    canAccessClass: (teacherId: number, studentId?: number): boolean => {
      if (!user) return false;
      if (user.role === "admin") return true;
      if (user.userType === "teacher" && user.id === teacherId) return true;
      if (user.userType === "student" && user.id === studentId) return true;
      return false;
    },

    canEditClass: (teacherId: number): boolean => {
      if (!user) return false;
      if (user.role === "admin") return true;
      if (user.userType === "teacher" && user.id === teacherId) return true;
      return false;
    },

    canViewProfile: (profileOwnerId: number): boolean => {
      if (!user) return false;
      if (user.role === "admin") return true;
      if (user.id === profileOwnerId) return true;
      if (user.userType === "teacher") return true;
      return false;
    },

    canGradeAssignment: (teacherId: number): boolean => {
      if (!user) return false;
      if (user.role === "admin") return true;
      if (user.userType === "teacher" && user.id === teacherId) return true;
      return false;
    },

    canSubmitAssignment: (): boolean => {
      if (!user) return false;
      if (user.userType === "student") return true;
      return false;
    },

    canManageQuestions: (): boolean => {
      if (!user) return false;
      if (user.userType === "teacher" || user.role === "admin") return true;
      return false;
    },
  };
}
