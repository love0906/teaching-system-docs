// 教学系统设计文档的结构化数据
export const docSections = [
  {
    id: "introduction",
    title: "1. 引言",
    content: "本文档旨在详细阐述教学辅助系统的设计方案，该系统旨在帮助教师检查学生每日作业完成情况，并根据学生的学习进度自动生成个性化题库，最终将学生的完成情况汇总给教师，以便教师进行针对性教学。"
  },
  {
    id: "objectives",
    title: "2. 系统目标",
    content: "系统设计了17个核心目标，包括自动化作业检查、大模型自动批改、沙箱代码执行、个性化题库生成等。",
    subsections: [
      { title: "自动化作业检查", description: "减轻教师手动检查作业的负担。" },
      { title: "大模型自动批改", description: "利用大语言模型对学生提交的作业（包括代码、文本等）进行智能批改和反馈。" },
      { title: "沙箱代码执行", description: "提供安全隔离的沙箱环境，支持学生在线提交和运行代码，并捕获执行结果。" },
      { title: "个性化题库生成", description: "根据学生的学习进度和知识掌握情况，动态生成符合其需求的练习题。" },
      { title: "学生详细档案管理", description: "支持录入和管理学生的学历、毕业证照片、学信网信息、家庭住址、宿舍号等详细信息。" },
      { title: "AI模拟面试", description: "提供基于学生简历的AI模拟面试功能，包括简历解析、面试题生成、语音/文本互动及面试表现评价。" },
      { title: "知识图谱构建", description: "建立和管理课程知识点之间的关联关系，支持知识点可视化。" },
      { title: "教学决策支持", description: "为教师提供直观的数据可视化看板，辅助教学决策。" },
      { title: "个性化学习路径", description: "基于知识图谱和学生学情，动态推荐个性化的学习内容和路径。" },
      { title: "24/7 AI助教", description: "提供基于RAG架构的智能问答服务，随时解答学生疑问。" }
    ]
  },
  {
    id: "architecture",
    title: "3. 系统架构",
    content: "本系统将采用微服务架构，以提高系统的可扩展性、可维护性和容错性。核心模块将通过API进行通信。",
    subsections: [
      { title: "用户界面层", description: "提供教师端和学生端的Web界面及可能的移动应用接口。" },
      { title: "应用服务层", description: "处理业务逻辑，协调各个微服务。" },
      { title: "微服务层", description: "包含多个独立的微服务，如用户管理、作业管理、题库服务等。" },
      { title: "数据存储层", description: "负责数据的持久化，包括关系型数据库、非关系型数据库、图数据库和向量数据库。" },
      { title: "基础设施层", description: "提供消息队列、缓存、日志、监控等基础服务。" }
    ]
  },
  {
    id: "features",
    title: "4. 功能模块设计",
    content: "系统包含11个主要功能模块，覆盖用户管理、课程班级、作业管理、题库出题等全面的教学功能。",
    subsections: [
      { title: "4.1 用户管理模块", description: "支持用户注册登录、角色权限管理、个人信息管理、学生档案管理和简历上传。" },
      { title: "4.2 课程与班级管理", description: "教师可创建课程和班级，管理班级的时间、阶段和人数。" },
      { title: "4.3 作业管理模块", description: "支持作业发布、提交、批改、自动批改配置和状态追踪。" },
      { title: "4.4 题库与智能出题", description: "教师可管理题库，系统根据教师设定和学生数据智能出题。" },
      { title: "4.5 知识图谱管理", description: "支持知识点导入、编辑、关系构建和可视化展示。" },
      { title: "4.6 教学决策支持", description: "为教师提供学情概览、学生表现追踪和知识点热力图。" },
      { title: "4.7 AI助教模块", description: "提供24/7智能问答服务，基于RAG架构。" },
      { title: "4.8 学生流失风险监控", description: "通过多维数据分析识别流失风险学生并预警。" },
      { title: "4.9 沙箱与代码执行", description: "支持代码作业的沙箱执行和结果查看。" },
      { title: "4.10 学习反馈与评论", description: "学生可对知识点、教师讲解和题目进行评价和评论。" },
      { title: "4.11 数据汇总与报告", description: "生成作业完成情况、知识点掌握度分析和学习报告。" }
    ]
  },
  {
    id: "database",
    title: "5. 数据库设计",
    content: "系统采用关系型数据库存储主要数据，非结构化数据使用对象存储，知识图谱数据存储在图数据库中。"
  },
  {
    id: "api",
    title: "6. API设计",
    content: "系统提供RESTful API供前端应用调用，包括用户认证、课程班级管理、作业管理等多个模块的接口。"
  },
  {
    id: "technology",
    title: "8. 技术选型",
    content: "后端采用Spring Boot或Django/Flask，前端采用React/Vue.js，数据库采用MySQL/PostgreSQL。"
  },
  {
    id: "security",
    title: "9. 安全性考虑",
    content: "包括数据加密、身份认证与授权、输入验证、API安全和沙箱安全等多个方面。"
  },
  {
    id: "deployment",
    title: "10. 部署与运维",
    content: "采用Docker容器化、Kubernetes容器编排，集成Prometheus/Grafana监控和ELK Stack日志管理。"
  }
];

// 数据库表结构
export const databaseTables = [
  {
    name: "Users",
    description: "用户基础信息",
    fields: [
      { name: "user_id", type: "INT", constraint: "PRIMARY KEY", description: "用户ID" },
      { name: "username", type: "VARCHAR(50)", constraint: "UNIQUE", description: "用户名" },
      { name: "email", type: "VARCHAR(100)", constraint: "UNIQUE", description: "邮箱" },
      { name: "role", type: "ENUM", constraint: "NOT NULL", description: "角色 (teacher, student)" }
    ]
  },
  {
    name: "StudentProfiles",
    description: "学生详细档案",
    fields: [
      { name: "profile_id", type: "INT", constraint: "PRIMARY KEY", description: "档案ID" },
      { name: "student_id", type: "INT", constraint: "FOREIGN KEY", description: "学生ID" },
      { name: "real_name", type: "VARCHAR(100)", constraint: "NOT NULL", description: "真实姓名" },
      { name: "learning_ability_score", type: "DECIMAL(5,2)", constraint: "NULL", description: "学习能力评分" },
      { name: "employment_city", type: "VARCHAR(100)", constraint: "NULL", description: "就业城市" },
      { name: "employment_company", type: "VARCHAR(100)", constraint: "NULL", description: "就业公司" },
      { name: "employment_salary", type: "VARCHAR(50)", constraint: "NULL", description: "薪资待遇" },
      { name: "employment_industry", type: "VARCHAR(100)", constraint: "NULL", description: "所属行业" }
    ]
  },
  {
    name: "Classes",
    description: "班级信息",
    fields: [
      { name: "class_id", type: "INT", constraint: "PRIMARY KEY", description: "班级ID" },
      { name: "class_name", type: "VARCHAR(100)", constraint: "NOT NULL", description: "班级名称" },
      { name: "start_date", type: "DATE", constraint: "NULL", description: "开始时间" },
      { name: "expected_end_date", type: "DATE", constraint: "NULL", description: "预计结课时间" },
      { name: "actual_end_date", type: "DATE", constraint: "NULL", description: "实际结课时间" },
      { name: "current_stage", type: "ENUM", constraint: "NOT NULL", description: "班级阶段 (pre_study, learning, project, graduation)" },
      { name: "class_size", type: "INT", constraint: "NOT NULL", description: "班级人数" }
    ]
  },
  {
    name: "Assignments",
    description: "作业信息",
    fields: [
      { name: "assignment_id", type: "INT", constraint: "PRIMARY KEY", description: "作业ID" },
      { name: "class_id", type: "INT", constraint: "FOREIGN KEY", description: "班级ID" },
      { name: "title", type: "VARCHAR(255)", constraint: "NOT NULL", description: "作业标题" },
      { name: "due_date", type: "DATETIME", constraint: "NOT NULL", description: "截止日期" },
      { name: "llm_grading_enabled", type: "BOOLEAN", constraint: "DEFAULT FALSE", description: "是否启用大模型批改" }
    ]
  },
  {
    name: "Questions",
    description: "题目信息",
    fields: [
      { name: "question_id", type: "INT", constraint: "PRIMARY KEY", description: "题目ID" },
      { name: "question_text", type: "TEXT", constraint: "NOT NULL", description: "题目内容" },
      { name: "question_type", type: "ENUM", constraint: "NOT NULL", description: "题目类型" },
      { name: "difficulty", type: "INT", constraint: "NULL", description: "难度 (1-5)" },
      { name: "knowledge_point_id", type: "INT", constraint: "FOREIGN KEY", description: "知识点ID" }
    ]
  },
  {
    name: "KnowledgePoints",
    description: "知识点信息",
    fields: [
      { name: "kp_id", type: "INT", constraint: "PRIMARY KEY", description: "知识点ID" },
      { name: "kp_name", type: "VARCHAR(100)", constraint: "UNIQUE", description: "知识点名称" },
      { name: "level", type: "INT", constraint: "NOT NULL", description: "知识点层级" },
      { name: "parent_kp_id", type: "INT", constraint: "NULL", description: "父知识点ID" }
    ]
  }
];

// 功能特性列表
export const features = [
  {
    icon: "📝",
    title: "自动化作业检查",
    description: "减轻教师手动检查作业的负担，支持多种作业形式"
  },
  {
    icon: "🤖",
    title: "大模型自动批改",
    description: "利用AI对学生作业进行智能批改和反馈"
  },
  {
    icon: "💻",
    title: "沙箱代码执行",
    description: "安全隔离的环境支持学生在线编程和测试"
  },
  {
    icon: "📚",
    title: "个性化题库生成",
    description: "根据学生进度动态生成符合需求的练习题"
  },
  {
    icon: "👤",
    title: "学生档案管理",
    description: "完整的学生信息和就业追踪管理"
  },
  {
    icon: "🎤",
    title: "AI模拟面试",
    description: "基于简历的智能面试功能和评价"
  },
  {
    icon: "🧠",
    title: "知识图谱",
    description: "可视化的知识点关联和学习路径"
  },
  {
    icon: "📊",
    title: "教学决策支持",
    description: "直观的数据看板辅助教学决策"
  },
  {
    icon: "🛣️",
    title: "个性化学习路径",
    description: "基于知识图谱的智能学习推荐"
  },
  {
    icon: "🤝",
    title: "24/7 AI助教",
    description: "随时随地的智能问答和学习支持"
  },
  {
    icon: "⚠️",
    title: "流失风险监控",
    description: "多维数据分析识别并预警风险学生"
  },
  {
    icon: "💬",
    title: "学习反馈与评论",
    description: "学生反馈机制促进教学质量提升"
  }
];

// 系统架构层级
export const architectureLayers = [
  {
    name: "用户界面层",
    description: "提供教师端和学生端的Web界面及移动应用接口",
    color: "from-blue-500 to-blue-600"
  },
  {
    name: "应用服务层",
    description: "处理业务逻辑，协调各个微服务",
    color: "from-purple-500 to-purple-600"
  },
  {
    name: "微服务层",
    description: "用户管理、作业管理、题库、数据分析等独立微服务",
    color: "from-pink-500 to-pink-600"
  },
  {
    name: "数据存储层",
    description: "关系型数据库、非关系型数据库、图数据库、向量数据库",
    color: "from-green-500 to-green-600"
  },
  {
    name: "基础设施层",
    description: "消息队列、缓存、日志、监控等基础服务",
    color: "from-orange-500 to-orange-600"
  }
];
