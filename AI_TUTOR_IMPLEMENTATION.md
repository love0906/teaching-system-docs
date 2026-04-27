# AI 助教功能实现方案分析

## 一、需求分析

### 1.1 功能需求

**AI 助教的核心功能：**

| 功能 | 描述 | 优先级 |
|------|------|--------|
| 智能问答 | 学生提问，AI 基于知识库回答 | P0 |
| 多轮对话 | 支持上下文连贯的对话 | P0 |
| 知识检索 | 从题库、讲义、笔记中检索相关内容 | P1 |
| 个性化推荐 | 基于学生学情推荐学习资源 | P1 |
| 错题分析 | 分析学生错题原因并提供改进建议 | P2 |
| 学习路径规划 | 根据学生进度制定学习计划 | P2 |

### 1.2 用户场景

**学生端：**
- 在做作业时遇到难题，实时提问
- 复习时查询知识点相关内容
- 获取个性化学习建议

**教师端：**
- 配置 AI 助教的知识库
- 审核 AI 回答质量
- 查看学生与 AI 的对话记录

---

## 二、技术架构

### 2.1 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                     前端（React）                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ChatBox 组件 → 消息输入/展示 → 流式响应处理         │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────┬────────────────────────────────────────────┘
                 │ WebSocket / HTTP
┌────────────────▼────────────────────────────────────────────┐
│              后端（Express + tRPC）                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ tRPC 路由 → 权限检查 → 消息处理 → 流式响应         │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────┬────────────────────────────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼──┐  ┌─────▼────┐  ┌────▼────┐
│ 向量 │  │ LLM API  │  │ 数据库  │
│ 数据 │  │ (Claude) │  │(MySQL) │
│ 库   │  │          │  │        │
└──────┘  └──────────┘  └────────┘
```

### 2.2 核心技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| **前端** | React 19 + TypeScript | UI 框架 |
| | WebSocket / Server-Sent Events | 实时通信 |
| | Zustand / Context | 状态管理 |
| **后端** | Express 4 + tRPC 11 | API 框架 |
| | Drizzle ORM | 数据库操作 |
| **AI/ML** | Claude API (Anthropic) | LLM 模型 |
| | Langchain.js | 链式调用 |
| | Pinecone / Milvus | 向量数据库 |
| **数据** | MySQL / TiDB | 关系数据库 |
| | Redis | 缓存/会话 |

---

## 三、RAG（检索增强生成）实现方案

### 3.1 RAG 工作流程

```
用户提问
   ↓
[1] 查询理解 → 提取关键词、意图
   ↓
[2] 知识检索 → 从向量库检索相关文档
   ↓
[3] 上下文构建 → 组织检索结果 + 对话历史
   ↓
[4] 提示词工程 → 构造 system prompt + user prompt
   ↓
[5] LLM 生成 → 调用 Claude API 生成回答
   ↓
[6] 流式响应 → 实时推送给前端
   ↓
[7] 对话保存 → 存储对话记录用于后续上下文
```

### 3.2 知识库构建

**数据源：**

```typescript
// 知识库数据来源
interface KnowledgeSource {
  type: 'question' | 'lecture_note' | 'textbook' | 'assignment';
  contentId: number;
  content: string;
  metadata: {
    courseId: number;
    knowledgePointId: number;
    difficulty: 'easy' | 'medium' | 'hard';
    tags: string[];
    createdAt: Date;
  };
}
```

**向量化流程：**

```
原始文本 → 分块（Chunking） → 向量化 → 存储到向量库
  ↓           ↓                ↓          ↓
题目、笔记  每 500 字一块   Embedding  Pinecone
讲义、作业  保留上下文关系  (OpenAI)   / Milvus
```

### 3.3 检索策略

**混合检索（Hybrid Search）：**

```typescript
interface RetrievalStrategy {
  // 向量相似度检索
  vectorSearch: {
    topK: 5;
    threshold: 0.7; // 相似度阈值
    filter: {
      courseId?: number;
      knowledgePointId?: number;
      difficulty?: string;
    };
  };

  // 关键词检索（BM25）
  keywordSearch: {
    topK: 3;
    fields: ['title', 'content', 'tags'];
  };

  // 融合排序
  fusion: {
    method: 'RRF'; // Reciprocal Rank Fusion
    weights: {
      vector: 0.6;
      keyword: 0.4;
    };
  };
}
```

---

## 四、多轮对话实现

### 4.1 对话管理

**对话状态结构：**

```typescript
interface ConversationContext {
  conversationId: string;
  studentId: number;
  courseId: number;
  messages: Message[];
  metadata: {
    topic: string;
    knowledgePoints: number[];
    difficulty: string;
    startTime: Date;
    lastUpdateTime: Date;
  };
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: {
    retrievedDocuments?: RetrievedDoc[];
    confidence?: number;
    sources?: string[];
  };
}
```

### 4.2 上下文管理策略

**滑动窗口策略：**

```
对话历史：[M1, M2, M3, M4, M5, M6, M7, M8]
                           ↓
系统提示词（System Prompt）
+ 最近 4 条消息（滑动窗口）
+ 检索到的相关文档
= 完整的 LLM 输入
```

**关键代码实现：**

```typescript
function buildContextWindow(
  messages: Message[],
  windowSize: number = 4,
  retrievedDocs: RetrievedDoc[]
): string {
  // 取最近的消息
  const recentMessages = messages.slice(-windowSize);
  
  // 构建对话历史
  const conversationHistory = recentMessages
    .map(m => `${m.role === 'user' ? '学生' : 'AI助教'}: ${m.content}`)
    .join('\n');

  // 构建检索结果
  const retrievalContext = retrievedDocs
    .map(doc => `来源: ${doc.source}\n内容: ${doc.content}`)
    .join('\n---\n');

  return `
系统提示词：你是一个专业的教学助教...

检索到的相关知识：
${retrievalContext}

对话历史：
${conversationHistory}

请继续回答学生的最后一个问题。
  `;
}
```

### 4.3 对话流管理

**使用 Langchain 的链式调用：**

```typescript
import { ConversationChain } from "langchain/chains";
import { ChatAnthropic } from "@langchain/anthropic";
import { BufferMemory } from "langchain/memory";

const memory = new BufferMemory({
  memoryKey: "chat_history",
  returnMessages: true,
  k: 4, // 保留最近 4 条消息
});

const chain = new ConversationChain({
  llm: new ChatAnthropic({
    modelName: "claude-3-sonnet-20240229",
    temperature: 0.7,
  }),
  memory,
  prompt: customPromptTemplate,
});

// 调用链
const response = await chain.call({
  input: userQuestion,
  retrievedContext: contextFromRAG,
});
```

---

## 五、前端实现

### 5.1 ChatBox 组件架构

```typescript
interface ChatBoxProps {
  courseId: number;
  conversationId?: string;
  onClose?: () => void;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  conversationId: string;
}

export function AIChatBox({ courseId, conversationId }: ChatBoxProps) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { data: conversation } = trpc.aiTutor.getConversation.useQuery(
    { conversationId }
  );
  const sendMessage = trpc.aiTutor.sendMessage.useMutation();

  const handleSendMessage = async (content: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // 调用后端 API
      const response = await sendMessage.mutateAsync({
        conversationId: state.conversationId,
        content,
        courseId,
      });

      // 流式处理响应
      if (response.stream) {
        handleStreamResponse(response.stream);
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  return (
    <div className="ai-chatbox">
      <MessageList messages={state.messages} />
      <MessageInput onSend={handleSendMessage} isLoading={state.isLoading} />
    </div>
  );
}
```

### 5.2 流式响应处理

```typescript
async function handleStreamResponse(stream: ReadableStream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let fullContent = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      fullContent += chunk;

      // 实时更新 UI
      dispatch({
        type: 'UPDATE_LAST_MESSAGE',
        payload: fullContent,
      });
    }

    // 保存完整消息
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        role: 'assistant',
        content: fullContent,
      },
    });
  } finally {
    reader.releaseLock();
  }
}
```

---

## 六、后端实现

### 6.1 tRPC 路由设计

```typescript
const aiTutorRouter = router({
  // 发送消息
  sendMessage: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
      content: z.string().max(2000),
      courseId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      // 1. 权限检查
      await checkCourseAccess(ctx.user.id, input.courseId);

      // 2. 保存用户消息
      const userMessage = await saveMessage({
        conversationId: input.conversationId,
        role: 'user',
        content: input.content,
      });

      // 3. 检索相关知识
      const retrievedDocs = await retrieveRelevantDocs(
        input.content,
        input.courseId
      );

      // 4. 构建上下文
      const context = await buildContext(
        input.conversationId,
        retrievedDocs
      );

      // 5. 调用 LLM（流式）
      return streamLLMResponse(context, input.conversationId);
    }),

  // 获取对话历史
  getConversation: protectedProcedure
    .input(z.object({
      conversationId: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const conversation = await db.query.conversations.findOne({
        where: { id: input.conversationId },
      });

      // 权限检查
      if (conversation.studentId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN' });
      }

      return conversation;
    }),

  // 创建新对话
  createConversation: protectedProcedure
    .input(z.object({
      courseId: z.number(),
      topic?: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      return db.insert(conversations).values({
        id: generateId(),
        studentId: ctx.user.id,
        courseId: input.courseId,
        topic: input.topic,
        createdAt: new Date(),
      });
    }),
});
```

### 6.2 RAG 检索实现

```typescript
async function retrieveRelevantDocs(
  query: string,
  courseId: number
): Promise<RetrievedDoc[]> {
  // 1. 向量化查询
  const queryEmbedding = await embeddings.embed(query);

  // 2. 向量相似度检索
  const vectorResults = await pinecone.query({
    vector: queryEmbedding,
    topK: 5,
    filter: { courseId },
  });

  // 3. 关键词检索（可选）
  const keywordResults = await db.query.documents
    .findMany({
      where: and(
        eq(documents.courseId, courseId),
        or(
          like(documents.title, `%${query}%`),
          like(documents.content, `%${query}%`)
        )
      ),
      limit: 3,
    });

  // 4. 融合排序
  return fusionResults(vectorResults, keywordResults);
}
```

### 6.3 流式响应实现

```typescript
async function streamLLMResponse(
  context: string,
  conversationId: string
): Promise<ReadableStream> {
  const stream = await anthropic.messages.stream({
    model: "claude-3-sonnet-20240229",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: context,
      },
    ],
  });

  // 转换为 ReadableStream
  return stream.toReadableStream();
}
```

---

## 七、数据库设计

### 7.1 新增表结构

```sql
-- AI 对话表
CREATE TABLE ai_conversations (
  id VARCHAR(36) PRIMARY KEY,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  topic VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id),
  FOREIGN KEY (course_id) REFERENCES courses(id),
  INDEX idx_student_course (student_id, course_id)
);

-- 对话消息表
CREATE TABLE ai_messages (
  id VARCHAR(36) PRIMARY KEY,
  conversation_id VARCHAR(36) NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content LONGTEXT NOT NULL,
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id),
  INDEX idx_conversation (conversation_id)
);

-- 知识库文档表
CREATE TABLE knowledge_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  knowledge_point_id INT,
  type ENUM('question', 'lecture_note', 'textbook', 'assignment'),
  title VARCHAR(255),
  content LONGTEXT,
  embedding VECTOR(1536),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (knowledge_point_id) REFERENCES knowledge_points(id),
  INDEX idx_course (course_id),
  INDEX idx_embedding (embedding)
);

-- 对话反馈表
CREATE TABLE ai_feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message_id VARCHAR(36) NOT NULL,
  student_id INT NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  feedback_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (message_id) REFERENCES ai_messages(id),
  FOREIGN KEY (student_id) REFERENCES users(id)
);
```

---

## 八、实现步骤

### 第一阶段：基础设施（1-2 周）

- [ ] 集成 Claude API
- [ ] 配置向量数据库（Pinecone / Milvus）
- [ ] 创建数据库表
- [ ] 实现基础 LLM 调用

### 第二阶段：RAG 实现（2-3 周）

- [ ] 知识库数据导入和向量化
- [ ] 实现检索算法
- [ ] 优化提示词工程
- [ ] 测试检索准确率

### 第三阶段：多轮对话（1-2 周）

- [ ] 实现对话管理
- [ ] 上下文窗口管理
- [ ] 集成 Langchain
- [ ] 对话历史持久化

### 第四阶段：前端集成（1-2 周）

- [ ] ChatBox 组件开发
- [ ] 流式响应处理
- [ ] 消息展示和交互
- [ ] 错误处理和加载状态

### 第五阶段：优化和测试（1 周）

- [ ] 性能优化
- [ ] 单元测试和集成测试
- [ ] 用户反馈收集
- [ ] 模型微调

---

## 九、成本估算

### 9.1 API 成本

| 服务 | 单价 | 月使用量 | 月成本 |
|------|------|---------|--------|
| Claude API | $0.003/1K tokens | 100M tokens | $300 |
| Pinecone | $0.04/1K vectors | 1M vectors | $40 |
| OpenAI Embeddings | $0.02/1K tokens | 50M tokens | $1000 |
| **合计** | | | **$1340** |

### 9.2 基础设施成本

| 项目 | 成本 |
|------|------|
| 向量数据库（自建） | 免费（使用 Milvus） |
| 缓存（Redis） | $50/月 |
| 存储（S3） | $20/月 |
| **合计** | **$70/月** |

---

## 十、关键技术难点

### 10.1 检索质量

**问题：** RAG 检索到的文档不相关或不准确

**解决方案：**
- 使用混合检索（向量 + 关键词）
- 优化分块策略
- 定期评估检索准确率
- 收集用户反馈进行迭代

### 10.2 上下文长度限制

**问题：** Claude 的上下文窗口有限（200K tokens）

**解决方案：**
- 使用滑动窗口策略
- 压缩对话历史
- 总结长对话
- 动态调整上下文大小

### 10.3 实时性和延迟

**问题：** 多步骤处理导致延迟

**解决方案：**
- 使用流式响应
- 并行检索和 LLM 调用
- 缓存常见问题
- 预计算嵌入向量

### 10.4 成本控制

**问题：** API 调用成本高

**解决方案：**
- 缓存检索结果
- 批量处理
- 使用更便宜的模型
- 设置使用配额

---

## 十一、监控和评估

### 11.1 关键指标

| 指标 | 目标 | 测量方法 |
|------|------|---------|
| 检索准确率 | > 85% | 人工评估 |
| 回答满意度 | > 4/5 | 用户反馈 |
| 平均延迟 | < 3s | 日志分析 |
| 成本/用户 | < $0.1 | 成本统计 |

### 11.2 反馈机制

```typescript
interface FeedbackSystem {
  // 用户评分
  rateResponse: (messageId: string, rating: 1-5) => void;
  
  // 收集反馈文本
  collectFeedback: (messageId: string, text: string) => void;
  
  // 标记错误回答
  reportError: (messageId: string, reason: string) => void;
  
  // 数据分析
  analyzePatterns: () => {
    commonIssues: string[];
    improvementAreas: string[];
    userSatisfaction: number;
  };
}
```

---

## 十二、安全考虑

### 12.1 数据隐私

- 对话数据加密存储
- 遵守 GDPR / 个人信息保护法
- 定期数据备份
- 用户可删除对话记录

### 12.2 内容安全

- 过滤不当内容
- 防止越狱攻击
- 验证检索结果的准确性
- 教师审核机制

### 12.3 API 安全

- 速率限制
- 请求签名验证
- 敏感信息脱敏
- 审计日志记录

---

## 总结

AI 助教功能是一个复杂但高价值的功能，涉及 LLM、RAG、向量数据库等多项技术。通过合理的架构设计和分阶段实现，可以在 4-6 周内完成基础版本。关键是要：

1. **优先实现核心功能** - 先做智能问答和多轮对话
2. **持续优化检索质量** - 通过用户反馈迭代
3. **控制成本** - 使用缓存和批处理
4. **重视安全和隐私** - 建立审核机制

建议从简单的基于题库的问答开始，逐步扩展到完整的 RAG 系统。
