-- 教学辅助系统 - MySQL 初始化脚本
-- 创建数据库和初始表结构

-- 创建数据库
CREATE DATABASE IF NOT EXISTS teaching_system 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE teaching_system;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY COMMENT '用户 ID',
    open_id VARCHAR(255) UNIQUE NOT NULL COMMENT 'OAuth Open ID',
    email VARCHAR(255) UNIQUE COMMENT '邮箱',
    name VARCHAR(255) COMMENT '用户名',
    avatar_url VARCHAR(512) COMMENT '头像 URL',
    role ENUM('admin', 'user') DEFAULT 'user' COMMENT '用户角色',
    created_at BIGINT NOT NULL COMMENT '创建时间（毫秒时间戳）',
    updated_at BIGINT NOT NULL COMMENT '更新时间（毫秒时间戳）',
    INDEX idx_open_id (open_id),
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 班级表
CREATE TABLE IF NOT EXISTS classes (
    id VARCHAR(36) PRIMARY KEY COMMENT '班级 ID',
    name VARCHAR(255) NOT NULL COMMENT '班级名称',
    description TEXT COMMENT '班级描述',
    teacher_id VARCHAR(36) NOT NULL COMMENT '教师 ID',
    semester VARCHAR(50) COMMENT '学期',
    status ENUM('active', 'archived') DEFAULT 'active' COMMENT '班级状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (teacher_id) REFERENCES users(id),
    INDEX idx_teacher_id (teacher_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='班级表';

-- 班级成员表
CREATE TABLE IF NOT EXISTS class_members (
    id VARCHAR(36) PRIMARY KEY COMMENT '成员 ID',
    class_id VARCHAR(36) NOT NULL COMMENT '班级 ID',
    user_id VARCHAR(36) NOT NULL COMMENT '用户 ID',
    role ENUM('teacher', 'student') DEFAULT 'student' COMMENT '成员角色',
    joined_at BIGINT NOT NULL COMMENT '加入时间',
    INDEX idx_class_id (class_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role (role),
    UNIQUE KEY unique_class_user (class_id, user_id),
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='班级成员表';

-- 问题表
CREATE TABLE IF NOT EXISTS questions (
    id VARCHAR(36) PRIMARY KEY COMMENT '问题 ID',
    class_id VARCHAR(36) NOT NULL COMMENT '班级 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    title VARCHAR(255) NOT NULL COMMENT '问题标题',
    content LONGTEXT NOT NULL COMMENT '问题内容',
    category VARCHAR(100) COMMENT '问题分类',
    difficulty ENUM('easy', 'medium', 'hard') COMMENT '难度等级',
    status ENUM('open', 'answered', 'resolved') DEFAULT 'open' COMMENT '问题状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_class_id (class_id),
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='问题表';

-- 作业表
CREATE TABLE IF NOT EXISTS assignments (
    id VARCHAR(36) PRIMARY KEY COMMENT '作业 ID',
    class_id VARCHAR(36) NOT NULL COMMENT '班级 ID',
    title VARCHAR(255) NOT NULL COMMENT '作业标题',
    description LONGTEXT COMMENT '作业描述',
    due_date BIGINT COMMENT '截止时间',
    created_by VARCHAR(36) NOT NULL COMMENT '创建者 ID',
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft' COMMENT '作业状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_class_id (class_id),
    INDEX idx_status (status),
    INDEX idx_due_date (due_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='作业表';

-- 作业提交表
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id VARCHAR(36) PRIMARY KEY COMMENT '提交 ID',
    assignment_id VARCHAR(36) NOT NULL COMMENT '作业 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    content LONGTEXT COMMENT '提交内容',
    file_url VARCHAR(512) COMMENT '提交文件 URL',
    submitted_at BIGINT COMMENT '提交时间',
    status ENUM('draft', 'submitted', 'graded') DEFAULT 'draft' COMMENT '提交状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (assignment_id) REFERENCES assignments(id),
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_assignment_id (assignment_id),
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    UNIQUE KEY unique_assignment_student (assignment_id, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='作业提交表';

-- 批改记录表
CREATE TABLE IF NOT EXISTS grades (
    id VARCHAR(36) PRIMARY KEY COMMENT '批改 ID',
    submission_id VARCHAR(36) NOT NULL COMMENT '提交 ID',
    grader_id VARCHAR(36) NOT NULL COMMENT '批改者 ID',
    score DECIMAL(5, 2) COMMENT '分数',
    feedback LONGTEXT COMMENT '反馈意见',
    graded_at BIGINT COMMENT '批改时间',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (submission_id) REFERENCES assignment_submissions(id),
    FOREIGN KEY (grader_id) REFERENCES users(id),
    INDEX idx_submission_id (submission_id),
    INDEX idx_grader_id (grader_id),
    INDEX idx_graded_at (graded_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='批改记录表';

-- 对话历史表
CREATE TABLE IF NOT EXISTS conversation_history (
    id VARCHAR(36) PRIMARY KEY COMMENT '对话 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    question_id VARCHAR(36) COMMENT '相关问题 ID',
    role ENUM('user', 'assistant') NOT NULL COMMENT '消息角色',
    content LONGTEXT NOT NULL COMMENT '消息内容',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (question_id) REFERENCES questions(id),
    INDEX idx_student_id (student_id),
    INDEX idx_question_id (question_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='对话历史表';

-- 知识点进度表
CREATE TABLE IF NOT EXISTS student_knowledge_progress (
    id VARCHAR(36) PRIMARY KEY COMMENT '进度 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    knowledge_point VARCHAR(255) NOT NULL COMMENT '知识点',
    mastery_level DECIMAL(3, 2) COMMENT '掌握程度（0-1）',
    accuracy_rate DECIMAL(3, 2) COMMENT '准确率',
    last_practiced_at BIGINT COMMENT '最后练习时间',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_student_id (student_id),
    INDEX idx_knowledge_point (knowledge_point),
    UNIQUE KEY unique_student_knowledge (student_id, knowledge_point)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识点进度表';

-- AI 推荐表
CREATE TABLE IF NOT EXISTS ai_recommendations (
    id VARCHAR(36) PRIMARY KEY COMMENT '推荐 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    resource_type VARCHAR(100) COMMENT '资源类型',
    resource_url VARCHAR(512) COMMENT '资源 URL',
    title VARCHAR(255) COMMENT '资源标题',
    description LONGTEXT COMMENT '资源描述',
    reason LONGTEXT COMMENT '推荐原因',
    status ENUM('pending', 'viewed', 'completed') DEFAULT 'pending' COMMENT '推荐状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='AI 推荐表';

-- 推荐反馈表
CREATE TABLE IF NOT EXISTS recommendation_feedback (
    id VARCHAR(36) PRIMARY KEY COMMENT '反馈 ID',
    recommendation_id VARCHAR(36) NOT NULL COMMENT '推荐 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    rating INT COMMENT '评分（1-5）',
    feedback TEXT COMMENT '反馈内容',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    FOREIGN KEY (recommendation_id) REFERENCES ai_recommendations(id),
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_recommendation_id (recommendation_id),
    INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推荐反馈表';

-- 推送规则表
CREATE TABLE IF NOT EXISTS push_rule_configs (
    id VARCHAR(36) PRIMARY KEY COMMENT '规则 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    frequency ENUM('daily', 'weekly', 'on_demand') DEFAULT 'daily' COMMENT '推送频率',
    push_time TIME COMMENT '推送时间',
    max_items_per_push INT DEFAULT 5 COMMENT '每次推送最多项目数',
    enabled BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_student_id (student_id),
    UNIQUE KEY unique_student_rule (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推送规则表';

-- 推送历史表
CREATE TABLE IF NOT EXISTS push_history (
    id VARCHAR(36) PRIMARY KEY COMMENT '推送 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    recommendation_id VARCHAR(36) COMMENT '推荐 ID',
    push_type VARCHAR(100) COMMENT '推送类型',
    status ENUM('pending', 'sent', 'failed') DEFAULT 'pending' COMMENT '推送状态',
    viewed_at BIGINT COMMENT '查看时间',
    clicked_at BIGINT COMMENT '点击时间',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (recommendation_id) REFERENCES ai_recommendations(id),
    INDEX idx_student_id (student_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='推送历史表';

-- 毕业证表
CREATE TABLE IF NOT EXISTS diplomas (
    id VARCHAR(36) PRIMARY KEY COMMENT '毕业证 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    file_url VARCHAR(512) COMMENT '文件 URL',
    file_key VARCHAR(255) COMMENT '文件存储 key',
    file_type VARCHAR(50) COMMENT '文件类型',
    file_size INT COMMENT '文件大小',
    upload_date BIGINT COMMENT '上传日期',
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending' COMMENT '验证状态',
    verification_method VARCHAR(100) COMMENT '验证方式',
    verification_date BIGINT COMMENT '验证日期',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_student_id (student_id),
    INDEX idx_verification_status (verification_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='毕业证表';

-- 学历记录表
CREATE TABLE IF NOT EXISTS education_records (
    id VARCHAR(36) PRIMARY KEY COMMENT '学历 ID',
    student_id VARCHAR(36) NOT NULL COMMENT '学生 ID',
    school_name VARCHAR(255) COMMENT '学校名称',
    degree_type VARCHAR(100) COMMENT '学位类型',
    major VARCHAR(255) COMMENT '专业',
    graduation_date BIGINT COMMENT '毕业日期',
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending' COMMENT '验证状态',
    created_at BIGINT NOT NULL COMMENT '创建时间',
    updated_at BIGINT NOT NULL COMMENT '更新时间',
    FOREIGN KEY (student_id) REFERENCES users(id),
    INDEX idx_student_id (student_id),
    INDEX idx_verification_status (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学历记录表';

-- 创建索引以优化查询性能
CREATE INDEX idx_questions_created_at ON questions(created_at DESC);
CREATE INDEX idx_assignments_due_date ON assignments(due_date);
CREATE INDEX idx_conversation_created_at ON conversation_history(created_at DESC);
CREATE INDEX idx_recommendations_created_at ON ai_recommendations(created_at DESC);

-- 创建视图用于常见查询
CREATE VIEW user_class_stats AS
SELECT 
    u.id as user_id,
    u.name,
    COUNT(DISTINCT cm.class_id) as class_count,
    COUNT(DISTINCT q.id) as question_count,
    COUNT(DISTINCT a.id) as assignment_count
FROM users u
LEFT JOIN class_members cm ON u.id = cm.user_id
LEFT JOIN questions q ON u.id = q.student_id
LEFT JOIN assignment_submissions a ON u.id = a.student_id
GROUP BY u.id, u.name;

-- 设置字符集
ALTER DATABASE teaching_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 输出初始化完成信息
SELECT 'Database initialization completed successfully!' as status;
