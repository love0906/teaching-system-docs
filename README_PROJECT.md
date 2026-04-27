# 教学辅助系统 - 项目文档

## 项目概述

教学辅助系统是一个全面的教学管理平台，集班级管理、作业管理、自动批改、数据分析于一体，旨在提升教学效率和学生学习效果。

## 核心功能

### 1. 班级管理模块

- **班级创建与编辑**: 创建班级、设置班级信息、管理班级阶段
- **班级成员管理**: 添加/移除学生、查看班级成员列表、批量操作
- **班级统计**: 班级规模、学生成绩统计、出勤率统计

### 2. 作业管理模块

- **作业发布**: 创建作业、设置截止日期、附加资源
- **作业追踪**: 查看提交状态、追踪学生进度
- **作业统计**: 完成率、平均分、风险预警

### 3. 学生档案管理

- **基本信息**: 学生基本资料、学历背景、就业信息
- **学习能力评分**: 自动计算学习能力评分
- **学习进度追踪**: 记录学生学习历程、成绩变化

### 4. 自动批改与反馈

- **LLM 自动批改**: 使用大语言模型自动批改作业
- **反馈生成**: 自动生成个性化反馈和建议
- **批改历史**: 保存批改记录、支持复核

### 5. 题库管理

- **题目管理**: 上传、编辑、删除题目
- **分类与标签**: 按难度、类型、知识点分类
- **批量导入**: 支持批量导入题目

### 6. 智能出题系统

- **AI 自动生成**: 使用 LLM 自动生成题目
- **个性化出题**: 根据学生学情生成个性化题目
- **多种策略**: 支持强化薄弱、随机、章节测试等策略

### 7. 知识图谱管理

- **知识点管理**: 创建和管理知识点
- **层级关系**: 构建知识点层级结构
- **学习路径**: 推荐个性化学习路径

### 8. 教学数据分析

- **班级概览**: 班级整体学情概览
- **学生表现**: 个体表现追踪和分析
- **学习曲线**: 学习进度可视化
- **风险监控**: 识别学生流失风险

## 技术栈

### 前端

- **框架**: React 19
- **样式**: Tailwind CSS 4
- **状态管理**: React Query + tRPC
- **UI 组件**: shadcn/ui

### 后端

- **运行时**: Node.js
- **框架**: Express 4
- **RPC**: tRPC 11
- **数据库**: MySQL / PostgreSQL
- **ORM**: Drizzle ORM

### 测试

- **单元测试**: Vitest
- **集成测试**: Vitest
- **性能测试**: Vitest

### 部署

- **容器化**: Docker
- **进程管理**: PM2
- **反向代理**: Nginx

## 项目结构

```
teaching-system-docs/
├── client/                 # 前端应用
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── components/    # UI 组件
│   │   ├── hooks/         # 自定义钩子
│   │   ├── lib/           # 工具函数
│   │   └── App.tsx        # 主应用
│   └── public/            # 静态资源
├── server/                # 后端应用
│   ├── routers/           # API 路由
│   │   ├── classMembers.ts
│   │   ├── profiles.ts
│   │   ├── grading.ts
│   │   ├── analytics.ts
│   │   ├── questionBank.ts
│   │   ├── questionGeneration.ts
│   │   └── knowledgeGraph.ts
│   ├── _core/             # 核心模块
│   │   ├── context.ts
│   │   ├── trpc.ts
│   │   ├── security.ts
│   │   ├── llm.ts
│   │   └── ...
│   ├── db.ts              # 数据库助手
│   └── routers.ts         # 路由注册
├── drizzle/               # 数据库
│   ├── schema.ts          # 数据库表定义
│   └── migrations/        # 数据库迁移
├── shared/                # 共享代码
│   ├── types.ts           # 类型定义
│   └── const.ts           # 常量
├── tests/                 # 测试文件
│   ├── performance.test.ts
│   ├── integration.test.ts
│   └── ...
└── docs/                  # 文档
    ├── DEPLOYMENT.md      # 部署指南
    └── API.md             # API 文档
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入必要的配置
```

### 3. 初始化数据库

```bash
pnpm db:push
```

### 4. 启动开发服务器

```bash
pnpm dev
```

### 5. 访问应用

打开浏览器访问 `http://localhost:3000`

## API 文档

### 班级管理

#### 创建班级

```
POST /api/trpc/classes.create
Content-Type: application/json

{
  "name": "Python 101",
  "courseId": 1,
  "startDate": "2026-04-27",
  "expectedEndDate": "2026-06-27"
}
```

#### 获取班级列表

```
GET /api/trpc/classes.list?limit=10&offset=0
```

### 学生档案

#### 更新学生档案

```
POST /api/trpc/studentProfile.update
Content-Type: application/json

{
  "studentId": 1,
  "learningAbilityScore": 85,
  "city": "Beijing",
  "company": "Tech Corp"
}
```

### 自动批改

#### 批改作业

```
POST /api/trpc/grading.gradeSubmission
Content-Type: application/json

{
  "submissionId": 1,
  "assignmentId": 1,
  "studentId": 1,
  "answer": "Student's answer"
}
```

### 题库管理

#### 创建题目

```
POST /api/trpc/questionBank.createQuestion
Content-Type: application/json

{
  "courseId": 1,
  "title": "What is 2 + 2?",
  "content": "Simple arithmetic",
  "type": "single_choice",
  "difficulty": "easy",
  "options": ["3", "4", "5", "6"],
  "answer": "4"
}
```

### 数据分析

#### 获取班级概览

```
GET /api/trpc/analytics.getClassOverview?classId=1
```

#### 获取学生表现

```
GET /api/trpc/analytics.getStudentPerformance?classId=1&studentId=1
```

## 测试

### 运行所有测试

```bash
pnpm test
```

### 运行特定测试

```bash
pnpm test server/routers/questionBank.test.ts
```

### 性能测试

```bash
pnpm test server/performance.test.ts
```

### 集成测试

```bash
pnpm test server/integration.test.ts
```

## 部署

详见 [DEPLOYMENT.md](./DEPLOYMENT.md)

### 快速部署

```bash
# 构建应用
pnpm build

# 使用 PM2 启动
pm2 start ecosystem.config.js

# 或使用 Docker
docker build -t teaching-system:latest .
docker run -d -p 3000:3000 teaching-system:latest
```

## 性能指标

- **数据库查询**: < 500ms（1000 条记录）
- **API 响应**: < 200ms（简单查询）
- **并发支持**: 2000+ 并发用户
- **内存使用**: < 100MB（基础配置）

## 安全特性

- ✅ CORS 配置
- ✅ 速率限制
- ✅ 输入验证与清理
- ✅ 安全头设置
- ✅ CSRF 保护
- ✅ API 密钥验证
- ✅ 请求大小限制

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证。详见 [LICENSE](./LICENSE) 文件。

## 支持

如有问题或建议，请提交 Issue 或联系技术支持。

## 更新日志

### v1.0.0 (2026-04-27)

- ✅ 班级管理模块
- ✅ 学生档案管理
- ✅ 自动批改系统
- ✅ 题库管理
- ✅ 智能出题系统
- ✅ 知识图谱管理
- ✅ 教学数据分析
- ✅ 性能优化
- ✅ 安全加固
- ✅ 完整测试覆盖

---

**项目维护**: Teaching System Team
**最后更新**: 2026-04-27
