/**
 * API 路由配置
 * 支持 Node.js 和 Python 后端的多后端架构
 */

export const API_CONFIG = {
  // Node.js 后端（主要业务）
  NODE_BACKEND: {
    BASE_URL: process.env.REACT_APP_NODE_API_URL || 'http://localhost:3000/api/trpc',
    TIMEOUT: 30000,
    SERVICES: [
      'auth',
      'classes',
      'assignments',
      'questions',
      'profiles',
      'feedback',
      'todoItems',
      'classMembers',
      'questionBank',
      'knowledgeGraph',
      'questionGeneration',
      'grading'
    ]
  },

  // Python FastAPI 后端（AI 和数据分析）
  PYTHON_BACKEND: {
    BASE_URL: process.env.REACT_APP_PYTHON_API_URL || 'http://localhost:8000/api',
    TIMEOUT: 60000, // LLM 调用可能较慢
    SERVICES: [
      'ai-tutor',           // AI 助教
      'analytics',          // 数据分析
      'recommendations',    // 推荐系统
      'users',              // 用户管理
      'classes',            // 班级管理
      'assignments',        // 作业管理
      'questions',          // 题库管理
      'profiles'            // 学生档案
    ]
  }
};

/**
 * 路由规则：确定每个请求应该调用哪个后端
 */
export const ROUTE_RULES = {
  // AI 和分析功能 -> Python 后端
  '/api/ai-tutor': 'PYTHON',
  '/api/analytics': 'PYTHON',
  '/api/recommendations': 'PYTHON',

  // 主要业务 -> Node.js 后端
  '/api/trpc': 'NODE',
  '/api/classes': 'NODE',
  '/api/assignments': 'NODE',
  '/api/questions': 'NODE',
  '/api/profiles': 'NODE',
};

/**
 * 获取请求应该调用的后端
 */
export function getBackendForPath(path: string): 'NODE' | 'PYTHON' {
  // 检查路由规则
  for (const [route, backend] of Object.entries(ROUTE_RULES)) {
    if (path.startsWith(route)) {
      return backend as 'NODE' | 'PYTHON';
    }
  }

  // 默认使用 Node.js 后端
  return 'NODE';
}

/**
 * 获取后端 URL
 */
export function getBackendUrl(backend: 'NODE' | 'PYTHON'): string {
  if (backend === 'PYTHON') {
    return API_CONFIG.PYTHON_BACKEND.BASE_URL;
  }
  return API_CONFIG.NODE_BACKEND.BASE_URL;
}

/**
 * 获取后端超时时间
 */
export function getBackendTimeout(backend: 'NODE' | 'PYTHON'): number {
  if (backend === 'PYTHON') {
    return API_CONFIG.PYTHON_BACKEND.TIMEOUT;
  }
  return API_CONFIG.NODE_BACKEND.TIMEOUT;
}
