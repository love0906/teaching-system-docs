# AI 助教功能详细设计文档

**版本**: 1.0  
**最后更新**: 2026-04-27  
**作者**: 教学系统开发团队

---

## 目录

1. [概述](#概述)
2. [系统架构](#系统架构)
3. [功能设计](#功能设计)
4. [API 设计](#api-设计)
5. [数据流设计](#数据流设计)
6. [交互流程](#交互流程)
7. [数据库设计](#数据库设计)
8. [前端设计](#前端设计)
9. [后端实现](#后端实现)
10. [性能优化](#性能优化)
11. [安全设计](#安全设计)
12. [测试策略](#测试策略)

---

## 概述

### 1.1 功能定义

AI 助教是一个基于大语言模型（LLM）和检索增强生成（RAG）技术的智能教学助手，为学生提供：

- **实时问答**：学生提问，AI 基于课程知识库快速回答
- **多轮对话**：支持连贯的上下文对话，记住对话历史
- **个性化推荐**：根据学生学情推荐学习资源和改进建议
- **错题分析**：分析学生错题原因，提供改进方向

### 1.2 核心价值

| 价值维度 | 具体体现 |
|---------|---------|
| **学生** | 24/7 在线答疑，个性化学习建议，提高学习效率 |
| **教师** | 减少重复答疑，获取学生学情数据，优化教学 |
| **系统** | 提升用户粘性，增加平台价值，差异化竞争 |

### 1.3 设计原则

- **准确性优先**：确保回答准确，宁可不回答也不误导
- **用户体验**：快速响应，清晰展示，便捷交互
- **可控性**：教师可审核，学生可反馈，持续改进
- **成本效益**：优化 API 调用，控制运营成本

---

## 系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层（React 19）                        │
├─────────────────────────────────────────────────────────────────┤
│  ChatBox 组件                                                    │
│  ├─ 消息列表（MessageList）                                     │
│  ├─ 消息输入（MessageInput）                                    │
│  ├─ 流式响应处理（StreamHandler）                               │
│  └─ 状态管理（useChat Hook）                                    │
└────────────────────┬────────────────────────────────────────────┘
                     │ WebSocket / HTTP (tRPC)
┌────────────────────▼────────────────────────────────────────────┐
│                  API 网关层（Express + tRPC）                    │
├─────────────────────────────────────────────────────────────────┤
│  ├─ 认证中间件（OAuth2 + JWT）                                  │
│  ├─ 权限检查（courseAccess）                                    │
│  ├─ 请求验证（zod schema）                                      │
│  └─ 速率限制（Rate Limiter）                                    │
└────────────────────┬────────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┬──────────────┐
        │            │            │              │
┌───────▼──┐  ┌──────▼────┐  ┌───▼────┐  ┌────▼────┐
│ 业务逻辑 │  │ RAG 引擎  │  │ 缓存层 │  │ 数据库  │
│  层      │  │           │  │(Redis) │  │(MySQL)  │
└──────────┘  └───────────┘  └────────┘  └─────────┘
        │            │
        └────────────┼────────────────────┐
                     │                    │
            ┌────────▼────────┐  ┌────────▼────────┐
            │ 向量数据库      │  │ LLM API         │
            │ (Pinecone)      │  │ (Claude API)    │
            └─────────────────┘  └─────────────────┘
```

### 2.2 核心模块

| 模块 | 职责 | 技术栈 |
|------|------|--------|
| **ChatBox** | 消息展示、输入、流式响应 | React + Zustand |
| **对话管理** | 对话创建、历史管理、上下文 | tRPC + Drizzle |
| **RAG 引擎** | 知识检索、文档排序 | Langchain + Pinecone |
| **LLM 调用** | 提示词工程、流式生成 | Claude API |
| **缓存层** | 热点数据缓存、会话存储 | Redis |
| **数据层** | 对话记录、反馈数据 | MySQL + Drizzle |

---

## 功能设计

### 3.1 核心功能模块

#### 3.1.1 智能问答

**流程：**
```
学生提问 → 查询理解 → 知识检索 → 上下文构建 → LLM 生成 → 流式响应
```

**关键特性：**
- 支持多种问题类型（概念、计算、应用、分析）
- 自动识别问题所属知识点
- 提供来源引用和相关资源链接
- 支持追问和澄清

#### 3.1.2 多轮对话

**流程：**
```
对话开始 → 消息序列 → 上下文维护 → 话题追踪 → 对话结束
```

**关键特性：**
- 保持对话连贯性（记住之前的讨论）
- 自动识别话题转换
- 支持对话总结和导出
- 对话历史持久化

#### 3.1.3 个性化推荐

**流程：**
```
分析学生学情 → 识别薄弱点 → 推荐资源 → 学习路径规划
```

**关键特性：**
- 基于错题率推荐相关题目
- 基于学习进度推荐下一步内容
- 基于学习风格推荐学习资源
- 实时反馈和调整

#### 3.1.4 错题分析

**流程：**
```
学生提交错题 → 分析错误原因 → 生成改进建议 → 推荐相似题目
```

**关键特性：**
- 识别常见错误模式
- 提供详细的错误分析
- 给出改进策略
- 追踪学生进度

### 3.2 功能优先级

| 优先级 | 功能 | 预计工作量 | 实现周期 |
|--------|------|-----------|---------|
| P0 | 智能问答 + 多轮对话 | 2 周 | 第 1-2 周 |
| P1 | 知识检索 + 上下文管理 | 1.5 周 | 第 2-3 周 |
| P2 | 个性化推荐 | 1.5 周 | 第 3-4 周 |
| P3 | 错题分析 | 1 周 | 第 4-5 周 |

---

## API 设计

### 4.1 tRPC 路由设计

#### 4.1.1 对话管理 API

```typescript
// 创建新对话
createConversation: protectedProcedure
  .input(z.object({
    courseId: z.number(),
    topic: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    // 返回: { conversationId, createdAt }
  })

// 获取对话列表
listConversations: protectedProcedure
  .input(z.object({
    courseId: z.number(),
    limit: z.number().default(20),
    offset: z.number().default(0),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: Conversation[]
  })

// 获取对话详情
getConversation: protectedProcedure
  .input(z.object({
    conversationId: z.string(),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: Conversation (包含所有消息)
  })

// 删除对话
deleteConversation: protectedProcedure
  .input(z.object({
    conversationId: z.string(),
  }))
  .mutation(async ({ input, ctx }) => {
    // 返回: { success: boolean }
  })
```

#### 4.1.2 消息 API

```typescript
// 发送消息（流式）
sendMessage: protectedProcedure
  .input(z.object({
    conversationId: z.string(),
    content: z.string().max(2000),
    courseId: z.number(),
  }))
  .mutation(async ({ input, ctx }) => {
    // 返回 ReadableStream<string>
  })

// 获取消息列表
getMessages: protectedProcedure
  .input(z.object({
    conversationId: z.string(),
    limit: z.number().default(50),
    offset: z.number().default(0),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: Message[]
  })

// 对消息评分
rateMessage: protectedProcedure
  .input(z.object({
    messageId: z.string(),
    rating: z.number().min(1).max(5),
    feedback: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    // 返回: { success: boolean }
  })
```

#### 4.1.3 知识库 API

```typescript
// 获取知识库统计
getKnowledgeStats: protectedProcedure
  .input(z.object({
    courseId: z.number(),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: {
    //   totalDocuments: number,
    //   totalTokens: number,
    //   lastUpdated: Date,
    // }
  })

// 搜索知识库
searchKnowledge: protectedProcedure
  .input(z.object({
    courseId: z.number(),
    query: z.string(),
    limit: z.number().default(5),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: Document[]
  })
```

#### 4.1.4 推荐 API

```typescript
// 获取个性化推荐
getRecommendations: protectedProcedure
  .input(z.object({
    courseId: z.number(),
    limit: z.number().default(5),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: Recommendation[]
  })

// 获取学习路径
getLearningPath: protectedProcedure
  .input(z.object({
    courseId: z.number(),
  }))
  .query(async ({ input, ctx }) => {
    // 返回: LearningPath
  })
```

### 4.2 API 响应格式

```typescript
// 标准响应格式
interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  meta?: {
    timestamp: Date;
    requestId: string;
  };
}

// 流式响应格式
interface StreamMessage {
  type: 'start' | 'chunk' | 'end' | 'error';
  content?: string;
  metadata?: {
    sources?: string[];
    confidence?: number;
  };
}
```

---

## 数据流设计

### 5.1 消息流

```
┌─────────────┐
│ 学生输入    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 1. 消息验证和清理                   │
│    - 长度检查                       │
│    - XSS 防护                       │
│    - 敏感词过滤                     │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 2. 保存用户消息到数据库             │
│    - 消息 ID 生成                   │
│    - 时间戳记录                     │
│    - 元数据保存                     │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 3. 查询理解和意图识别               │
│    - 关键词提取                     │
│    - 意图分类                       │
│    - 知识点映射                     │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 4. 知识检索（RAG）                  │
│    - 向量化查询                     │
│    - 相似度搜索                     │
│    - 结果排序和融合                 │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 5. 上下文构建                       │
│    - 对话历史提取                   │
│    - 检索结果整合                   │
│    - 提示词构造                     │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 6. LLM 调用（流式）                 │
│    - 发送请求到 Claude API          │
│    - 接收流式响应                   │
│    - 实时推送给前端                 │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│ 7. 保存 AI 响应                     │
│    - 完整内容保存                   │
│    - 元数据记录                     │
│    - 检索来源保存                   │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────┐
│ 学生收到回答 │
└─────────────┘
```

### 5.2 知识库更新流

```
┌──────────────────────┐
│ 教师上传新内容       │
│ (题目、讲义、笔记)   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ 内容预处理           │
│ - 文本提取           │
│ - 格式转换           │
│ - 清理               │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ 文本分块             │
│ - 按段落分块         │
│ - 保留上下文         │
│ - 重叠处理           │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ 向量化               │
│ - 调用 Embedding API │
│ - 生成向量           │
│ - 存储到向量库       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ 元数据保存           │
│ - 文档信息           │
│ - 知识点标签         │
│ - 源信息             │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ 索引更新完成         │
└──────────────────────┘
```

---

## 交互流程

### 6.1 用户交互流程图

```
┌─────────────────────────────────────────────────────────────┐
│                      学生端交互流程                          │
└─────────────────────────────────────────────────────────────┘

[首次使用]
  │
  ├─ 打开课程 → 点击"AI 助教" → 创建新对话
  │
  └─ 进入聊天界面
       │
       ├─ 输入问题 → 点击发送
       │   │
       │   ├─ 显示"思考中..."
       │   │
       │   ├─ 流式显示 AI 回答
       │   │
       │   └─ 显示来源和相关资源
       │
       ├─ 对回答进行评分（1-5 星）
       │
       ├─ 继续提问（多轮对话）
       │   │
       │   ├─ AI 记住之前的讨论
       │   │
       │   └─ 基于上下文回答
       │
       ├─ 查看推荐资源
       │   │
       │   ├─ 推荐相关题目
       │   │
       │   ├─ 推荐学习路径
       │   │
       │   └─ 推荐改进建议
       │
       └─ 结束对话 → 保存对话记录

[后续使用]
  │
  ├─ 打开课程 → 点击"AI 助教"
  │   │
  │   ├─ 查看对话历史
  │   │
  │   ├─ 继续之前的对话
  │   │
  │   └─ 创建新对话
```

### 6.2 教师管理流程

```
┌─────────────────────────────────────────────────────────────┐
│                      教师端管理流程                          │
└─────────────────────────────────────────────────────────────┘

[知识库管理]
  │
  ├─ 上传教学资料
  │   ├─ 选择文件类型（题目、讲义、笔记）
  │   ├─ 上传文件
  │   └─ 系统自动向量化
  │
  ├─ 查看知识库统计
  │   ├─ 文档数量
  │   ├─ 覆盖知识点
  │   └─ 最后更新时间
  │
  └─ 管理知识库
      ├─ 删除过时内容
      ├─ 更新文档标签
      └─ 重新索引

[质量监控]
  │
  ├─ 查看 AI 回答质量
  │   ├─ 用户评分分布
  │   ├─ 常见问题
  │   └─ 低评分回答
  │
  ├─ 审核 AI 回答
  │   ├─ 查看对话记录
  │   ├─ 标记不准确回答
  │   └─ 提供改进建议
  │
  └─ 收集反馈
      ├─ 学生反馈
      ├─ 错误报告
      └─ 改进建议

[数据分析]
  │
  ├─ 查看使用统计
  │   ├─ 对话数量
  │   ├─ 活跃学生
  │   └─ 常见问题
  │
  ├─ 学生学情分析
  │   ├─ 薄弱知识点
  │   ├─ 学习进度
  │   └─ 推荐改进
  │
  └─ 生成报告
      ├─ 周报告
      ├─ 月报告
      └─ 学期报告
```

---

## 数据库设计

### 7.1 表结构设计

#### 7.1.1 对话表

```sql
CREATE TABLE ai_conversations (
  id VARCHAR(36) PRIMARY KEY COMMENT '对话 ID',
  student_id INT NOT NULL COMMENT '学生 ID',
  course_id INT NOT NULL COMMENT '课程 ID',
  topic VARCHAR(255) COMMENT '对话主题',
  status ENUM('active', 'archived', 'deleted') DEFAULT 'active',
  message_count INT DEFAULT 0 COMMENT '消息数量',
  last_message_at TIMESTAMP COMMENT '最后消息时间',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (course_id) REFERENCES courses(id),
  INDEX idx_student_course (student_id, course_id),
  INDEX idx_created_at (created_at)
) COMMENT='AI 对话表';
```

#### 7.1.2 消息表

```sql
CREATE TABLE ai_messages (
  id VARCHAR(36) PRIMARY KEY COMMENT '消息 ID',
  conversation_id VARCHAR(36) NOT NULL COMMENT '对话 ID',
  role ENUM('user', 'assistant') NOT NULL COMMENT '消息角色',
  content LONGTEXT NOT NULL COMMENT '消息内容',
  
  -- 元数据
  metadata JSON COMMENT '元数据 (sources, confidence, etc)',
  
  -- 用户消息特有字段
  intent VARCHAR(50) COMMENT '意图分类',
  knowledge_points JSON COMMENT '涉及知识点',
  
  -- AI 消息特有字段
  retrieved_docs JSON COMMENT '检索到的文档',
  model_name VARCHAR(50) COMMENT '使用的模型',
  tokens_used INT COMMENT '使用的 token 数',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id),
  INDEX idx_conversation (conversation_id),
  INDEX idx_role (role),
  INDEX idx_created_at (created_at)
) COMMENT='AI 消息表';
```

#### 7.1.3 知识库文档表

```sql
CREATE TABLE knowledge_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  knowledge_point_id INT COMMENT '知识点 ID',
  
  -- 文档信息
  type ENUM('question', 'lecture_note', 'textbook', 'assignment') COMMENT '文档类型',
  title VARCHAR(255),
  content LONGTEXT,
  
  -- 向量信息
  embedding VECTOR(1536) COMMENT '文本向量',
  
  -- 元数据
  difficulty ENUM('easy', 'medium', 'hard') COMMENT '难度',
  tags JSON COMMENT '标签',
  source_url VARCHAR(500) COMMENT '原始链接',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (knowledge_point_id) REFERENCES knowledge_points(id),
  INDEX idx_course (course_id),
  INDEX idx_type (type),
  INDEX idx_difficulty (difficulty)
) COMMENT='知识库文档表';
```

#### 7.1.4 消息反馈表

```sql
CREATE TABLE ai_message_feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message_id VARCHAR(36) NOT NULL,
  student_id INT NOT NULL,
  
  -- 反馈信息
  rating INT CHECK (rating BETWEEN 1 AND 5) COMMENT '评分',
  feedback_text TEXT COMMENT '反馈文本',
  is_helpful BOOLEAN COMMENT '是否有帮助',
  
  -- 问题标记
  has_error BOOLEAN DEFAULT FALSE COMMENT '是否有错误',
  error_type VARCHAR(50) COMMENT '错误类型',
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (message_id) REFERENCES ai_messages(id),
  FOREIGN KEY (student_id) REFERENCES users(id),
  INDEX idx_message (message_id),
  INDEX idx_rating (rating)
) COMMENT='消息反馈表';
```

#### 7.1.5 对话分析表

```sql
CREATE TABLE ai_conversation_analytics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id VARCHAR(36) NOT NULL,
  
  -- 统计信息
  total_messages INT,
  user_messages INT,
  ai_messages INT,
  average_response_time DECIMAL(10, 2) COMMENT '平均响应时间(秒)',
  
  -- 质量指标
  average_rating DECIMAL(3, 2),
  helpful_count INT,
  error_count INT,
  
  -- 知识覆盖
  knowledge_points_covered JSON,
  topics_discussed JSON,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id),
  UNIQUE KEY uk_conversation (conversation_id)
) COMMENT='对话分析表';
```

### 7.2 索引策略

| 表 | 索引 | 用途 |
|----|------|------|
| ai_conversations | idx_student_course | 查询学生的课程对话 |
| ai_conversations | idx_created_at | 按时间排序 |
| ai_messages | idx_conversation | 获取对话消息 |
| ai_messages | idx_created_at | 按时间排序 |
| knowledge_documents | idx_course | 查询课程知识库 |
| knowledge_documents | idx_type | 按类型过滤 |
| ai_message_feedback | idx_message | 查询消息反馈 |
| ai_message_feedback | idx_rating | 按评分统计 |

---

## 前端设计

### 8.1 ChatBox 组件架构

```typescript
// ChatBox 主组件
interface ChatBoxProps {
  courseId: number;
  conversationId?: string;
  onClose?: () => void;
  position?: 'bottom-right' | 'full-screen';
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  conversationId: string;
  inputValue: string;
  isMinimized: boolean;
}

// 子组件
- MessageList: 消息列表展示
- MessageInput: 消息输入框
- MessageItem: 单条消息
- LoadingIndicator: 加载状态
- ErrorBoundary: 错误处理
```

### 8.2 消息展示设计

```typescript
interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

// 用户消息样式
- 右对齐，蓝色背景
- 显示时间戳
- 支持消息编辑和删除

// AI 消息样式
- 左对齐，灰色背景
- 支持 Markdown 渲染
- 显示来源和相关资源
- 支持复制和分享
- 显示评分按钮
```

### 8.3 交互设计

```typescript
// 流式响应处理
- 实时显示 AI 生成的文本
- 显示"思考中..."动画
- 支持中止生成
- 错误时显示重试按钮

// 用户输入处理
- 支持回车发送
- 支持 Shift+Enter 换行
- 显示输入字数限制
- 支持输入历史（上下箭头）

// 对话管理
- 显示对话列表
- 支持新建对话
- 支持删除对话
- 支持导出对话记录
```

---

## 后端实现

### 9.1 核心业务逻辑

#### 9.1.1 消息处理流程

```typescript
async function handleUserMessage(
  conversationId: string,
  content: string,
  userId: number,
  courseId: number
): Promise<ReadableStream> {
  // 1. 验证权限
  await verifyUserAccess(userId, courseId);

  // 2. 保存用户消息
  const userMessage = await saveMessage({
    conversationId,
    role: 'user',
    content,
  });

  // 3. 查询理解
  const intent = await classifyIntent(content);
  const knowledgePoints = await extractKnowledgePoints(content);

  // 4. 知识检索
  const retrievedDocs = await retrieveKnowledge({
    query: content,
    courseId,
    topK: 5,
  });

  // 5. 构建上下文
  const context = await buildContext({
    conversationId,
    retrievedDocs,
    intent,
    knowledgePoints,
  });

  // 6. 调用 LLM（流式）
  return streamLLMResponse(context, conversationId);
}
```

#### 9.1.2 RAG 检索实现

```typescript
async function retrieveKnowledge(
  query: string,
  courseId: number,
  topK: number = 5
): Promise<Document[]> {
  // 1. 向量化查询
  const queryEmbedding = await embedQuery(query);

  // 2. 向量相似度检索
  const vectorResults = await vectorDB.search({
    vector: queryEmbedding,
    topK: topK,
    filter: { courseId },
    threshold: 0.7,
  });

  // 3. 关键词检索（可选）
  const keywordResults = await db.query.knowledge_documents
    .findMany({
      where: and(
        eq(knowledge_documents.course_id, courseId),
        or(
          ilike(knowledge_documents.title, `%${query}%`),
          ilike(knowledge_documents.content, `%${query}%`)
        )
      ),
      limit: 3,
    });

  // 4. 融合排序
  return fuseAndRankResults(vectorResults, keywordResults);
}
```

#### 9.1.3 上下文构建

```typescript
async function buildContext(
  conversationId: string,
  retrievedDocs: Document[],
  intent: string,
  knowledgePoints: number[]
): Promise<string> {
  // 获取对话历史
  const messages = await getConversationMessages(conversationId, limit: 4);

  // 构建对话历史
  const conversationHistory = messages
    .map(m => `${m.role === 'user' ? '学生' : 'AI'}: ${m.content}`)
    .join('\n');

  // 构建检索结果
  const retrievalContext = retrievedDocs
    .map(doc => `【${doc.type}】${doc.title}\n${doc.content}`)
    .join('\n---\n');

  // 构建系统提示词
  const systemPrompt = buildSystemPrompt(intent, knowledgePoints);

  return `${systemPrompt}

检索到的相关知识：
${retrievalContext}

对话历史：
${conversationHistory}

请根据以上信息回答学生的问题。`;
}
```

### 9.2 LLM 集成

```typescript
async function streamLLMResponse(
  context: string,
  conversationId: string
): Promise<ReadableStream> {
  const stream = await anthropic.messages.stream({
    model: "claude-3-sonnet-20240229",
    max_tokens: 1024,
    temperature: 0.7,
    system: context,
    messages: [
      {
        role: "user",
        content: "请回答上面的问题。",
      },
    ],
  });

  // 保存 AI 消息并返回流
  return processStream(stream, conversationId);
}

async function processStream(
  stream: AsyncIterable<string>,
  conversationId: string
): Promise<ReadableStream> {
  let fullContent = '';

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        fullContent += chunk;
        controller.enqueue(chunk);
      }

      // 保存完整消息
      await saveMessage({
        conversationId,
        role: 'assistant',
        content: fullContent,
      });

      controller.close();
    },
  });
}
```

---

## 性能优化

### 10.1 缓存策略

| 缓存类型 | 内容 | TTL | 大小 |
|---------|------|-----|------|
| 热点知识 | 常见问题答案 | 24h | 100MB |
| 用户会话 | 对话历史 | 7d | 1GB |
| 嵌入向量 | 文档向量 | 永久 | 10GB |
| 检索结果 | 查询结果 | 1h | 500MB |

### 10.2 并发优化

```typescript
// 并行处理
- 向量检索和数据库查询并行
- 多个 API 调用并行
- 消息保存和流式响应并行

// 批处理
- 批量向量化
- 批量保存消息
- 批量更新索引
```

### 10.3 响应时间目标

| 操作 | 目标 | 优化方法 |
|------|------|---------|
| 知识检索 | < 500ms | 向量索引优化 |
| LLM 响应 | 1-3s | 流式响应 |
| 消息保存 | < 100ms | 异步处理 |
| 总体延迟 | < 4s | 并行处理 |

---

## 安全设计

### 11.1 认证和授权

```typescript
// 权限检查
- 学生只能访问自己的对话
- 教师可以查看班级学生的对话
- 管理员可以查看所有对话

// 实现
const checkConversationAccess = async (userId, conversationId) => {
  const conversation = await db.query.ai_conversations.findOne({
    where: { id: conversationId }
  });
  
  if (conversation.student_id !== userId && !isTeacher(userId)) {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
};
```

### 11.2 内容安全

```typescript
// 输入验证
- 长度限制（最大 2000 字）
- XSS 防护（HTML 转义）
- SQL 注入防护（参数化查询）
- 敏感词过滤

// 输出安全
- Markdown 渲染安全
- 代码块转义
- 链接验证
```

### 11.3 数据隐私

```typescript
// 数据加密
- 传输层：HTTPS
- 存储层：敏感字段加密
- 日志：脱敏处理

// 数据保留
- 用户可删除对话记录
- 定期清理过期数据
- 审计日志记录
```

---

## 测试策略

### 12.1 单元测试

```typescript
// 测试覆盖
- 消息处理逻辑
- RAG 检索算法
- 上下文构建
- LLM 调用

// 测试框架
- Vitest + Jest
- Mock Claude API
- Mock 向量数据库
```

### 12.2 集成测试

```typescript
// 测试场景
- 完整对话流程
- 多轮对话连贯性
- 知识库更新
- 权限检查

// 测试工具
- Supertest（API 测试）
- Docker（环境隔离）
- 测试数据库
```

### 12.3 性能测试

```typescript
// 测试指标
- 吞吐量：消息/秒
- 延迟：P50, P95, P99
- 并发用户：最大支持数
- 资源使用：CPU, 内存, 磁盘

// 测试工具
- k6（负载测试）
- Apache JMeter
- 自定义脚本
```

### 12.4 用户测试

```typescript
// 测试方法
- A/B 测试
- 用户反馈收集
- 可用性测试
- 满意度调查

// 关键指标
- 用户满意度 > 4/5
- 回答准确率 > 85%
- 用户留存率 > 60%
```

---

## 附录

### A. 术语表

| 术语 | 定义 |
|------|------|
| RAG | 检索增强生成，结合检索和生成的 AI 技术 |
| Embedding | 文本向量化表示 |
| Token | LLM 的最小处理单位 |
| 上下文窗口 | LLM 能处理的最大输入长度 |
| 流式响应 | 实时推送生成的文本 |

### B. 参考资源

- [Claude API 文档](https://docs.anthropic.com)
- [Langchain.js 文档](https://js.langchain.com)
- [Pinecone 文档](https://docs.pinecone.io)
- [tRPC 文档](https://trpc.io)

### C. 变更日志

| 版本 | 日期 | 变更 |
|------|------|------|
| 1.0 | 2026-04-27 | 初始版本 |

---

**文档完成日期**: 2026-04-27  
**下一次审查日期**: 2026-05-27
