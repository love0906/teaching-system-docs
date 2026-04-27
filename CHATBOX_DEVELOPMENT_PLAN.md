# ChatBox 组件前端开发计划

**版本**: 1.0  
**最后更新**: 2026-04-27  
**目标交付**: 5 周内完成可用版本

---

## 目录

1. [项目概述](#项目概述)
2. [组件架构](#组件架构)
3. [文件结构](#文件结构)
4. [开发阶段](#开发阶段)
5. [详细开发计划](#详细开发计划)
6. [组件设计](#组件设计)
7. [状态管理](#状态管理)
8. [API 集成](#api-集成)
9. [样式设计](#样式设计)
10. [测试计划](#测试计划)
11. [性能优化](#性能优化)
12. [交付清单](#交付清单)

---

## 项目概述

### 1.1 目标

开发一个功能完整、用户体验优秀的 AI 助教聊天组件，支持：
- 实时消息收发
- 流式响应展示
- 多轮对话管理
- 消息评分和反馈
- 响应式设计

### 1.2 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 框架 | React | 19 |
| 语言 | TypeScript | 5.9 |
| 状态管理 | Zustand | 4.x |
| 样式 | Tailwind CSS | 4 |
| UI 组件 | shadcn/ui | latest |
| API | tRPC | 11 |
| 测试 | Vitest + React Testing Library | latest |

### 1.3 关键指标

| 指标 | 目标 |
|------|------|
| 首屏加载时间 | < 2s |
| 消息响应延迟 | < 100ms |
| 流式响应帧率 | 60fps |
| 组件测试覆盖率 | > 80% |
| 可访问性评分 | > 90 |

---

## 组件架构

### 2.1 组件树

```
ChatBox (主容器)
├── ChatHeader (顶部栏)
│   ├── Title
│   ├── StatusIndicator
│   └── ActionButtons (最小化、关闭)
├── MessageList (消息列表)
│   └── MessageItem (单条消息) x N
│       ├── UserMessage
│       │   ├── Avatar
│       │   ├── Content
│       │   └── Timestamp
│       └── AssistantMessage
│           ├── Avatar
│           ├── Content (Markdown)
│           ├── SourceList
│           ├── ActionButtons
│           └── FeedbackButtons
├── MessageInput (消息输入)
│   ├── TextArea
│   ├── CharCounter
│   ├── SendButton
│   └── LoadingIndicator
└── ChatFooter (底部栏)
    ├── PoweredBy
    └── Links
```

### 2.2 模块划分

| 模块 | 职责 | 优先级 |
|------|------|--------|
| **ChatBox** | 主容器，状态协调 | P0 |
| **MessageList** | 消息列表展示 | P0 |
| **MessageItem** | 单条消息渲染 | P0 |
| **MessageInput** | 消息输入框 | P0 |
| **StreamHandler** | 流式响应处理 | P0 |
| **ChatHeader** | 顶部栏 | P1 |
| **SourceViewer** | 来源展示 | P1 |
| **FeedbackPanel** | 反馈面板 | P1 |
| **ConversationList** | 对话列表 | P2 |
| **SettingsPanel** | 设置面板 | P2 |

---

## 文件结构

```
client/src/components/
├── AIChatBox/
│   ├── index.tsx                    # 主组件导出
│   ├── ChatBox.tsx                  # 主容器组件
│   ├── ChatBox.module.css           # 样式
│   ├── ChatBox.test.tsx             # 测试
│   │
│   ├── components/
│   │   ├── ChatHeader.tsx           # 顶部栏
│   │   ├── ChatHeader.test.tsx
│   │   ├── MessageList.tsx          # 消息列表
│   │   ├── MessageList.test.tsx
│   │   ├── MessageItem.tsx          # 单条消息
│   │   ├── MessageItem.test.tsx
│   │   ├── UserMessage.tsx          # 用户消息
│   │   ├── UserMessage.test.tsx
│   │   ├── AssistantMessage.tsx     # AI 消息
│   │   ├── AssistantMessage.test.tsx
│   │   ├── MessageInput.tsx         # 消息输入
│   │   ├── MessageInput.test.tsx
│   │   ├── SourceViewer.tsx         # 来源展示
│   │   ├── SourceViewer.test.tsx
│   │   ├── FeedbackPanel.tsx        # 反馈面板
│   │   ├── FeedbackPanel.test.tsx
│   │   ├── ConversationList.tsx     # 对话列表
│   │   ├── ConversationList.test.tsx
│   │   └── ChatFooter.tsx           # 底部栏
│   │
│   ├── hooks/
│   │   ├── useChat.ts               # 聊天逻辑 hook
│   │   ├── useChat.test.ts
│   │   ├── useStream.ts             # 流式响应 hook
│   │   ├── useStream.test.ts
│   │   ├── useConversation.ts       # 对话管理 hook
│   │   └── useConversation.test.ts
│   │
│   ├── store/
│   │   ├── chatStore.ts             # Zustand store
│   │   ├── chatStore.test.ts
│   │   └── types.ts                 # 类型定义
│   │
│   ├── utils/
│   │   ├── messageFormatter.ts      # 消息格式化
│   │   ├── messageFormatter.test.ts
│   │   ├── streamParser.ts          # 流解析
│   │   ├── streamParser.test.ts
│   │   ├── markdown.ts              # Markdown 渲染
│   │   ├── markdown.test.ts
│   │   └── validators.ts            # 验证工具
│   │
│   └── types/
│       ├── index.ts                 # 类型导出
│       ├── message.ts               # 消息类型
│       ├── conversation.ts          # 对话类型
│       └── api.ts                   # API 类型
```

---

## 开发阶段

### 3.1 阶段划分

| 阶段 | 周期 | 主要工作 | 交付物 |
|------|------|---------|--------|
| **第一阶段** | 第 1 周 | 基础架构、类型定义、状态管理 | 项目框架 |
| **第二阶段** | 第 2 周 | 核心组件开发（消息、输入、列表） | 基础功能 |
| **第三阶段** | 第 3 周 | 流式响应、API 集成、样式完善 | 完整功能 |
| **第四阶段** | 第 4 周 | 高级功能（反馈、来源、对话管理） | 增强功能 |
| **第五阶段** | 第 5 周 | 测试、优化、文档 | 生产版本 |

### 3.2 里程碑

- **M1（第 1 周末）**: 项目框架完成，能编译运行
- **M2（第 2 周末）**: 基础消息收发功能可用
- **M3（第 3 周末）**: 流式响应和 API 集成完成
- **M4（第 4 周末）**: 所有功能完成，开始测试
- **M5（第 5 周末）**: 测试通过，文档完成，可发布

---

## 详细开发计划

### 4.1 第一阶段：基础架构（第 1 周）

#### 4.1.1 任务分解

- [ ] **D1.1** 创建项目结构和文件夹
  - 创建所有必要的文件夹
  - 配置 TypeScript 路径别名
  - 预留所有文件

- [ ] **D1.2** 定义类型系统
  - `types/message.ts` - 消息类型
  - `types/conversation.ts` - 对话类型
  - `types/api.ts` - API 响应类型
  - `store/types.ts` - 状态类型

- [ ] **D1.3** 创建 Zustand store
  - `store/chatStore.ts` - 聊天状态管理
  - 实现基础 actions
  - 实现 selectors

- [ ] **D1.4** 创建自定义 hooks
  - `hooks/useChat.ts` - 聊天逻辑
  - `hooks/useStream.ts` - 流处理
  - `hooks/useConversation.ts` - 对话管理

- [ ] **D1.5** 创建工具函数
  - `utils/validators.ts` - 输入验证
  - `utils/messageFormatter.ts` - 消息格式化
  - `utils/streamParser.ts` - 流解析

#### 4.1.2 代码示例

**types/message.ts**
```typescript
export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  metadata?: {
    sources?: Source[];
    confidence?: number;
    intent?: string;
    knowledgePoints?: number[];
  };
  feedback?: {
    rating?: number;
    text?: string;
    isHelpful?: boolean;
  };
}

export interface Source {
  id: string;
  title: string;
  type: 'question' | 'lecture_note' | 'textbook' | 'assignment';
  url?: string;
  excerpt?: string;
}

export interface Conversation {
  id: string;
  courseId: number;
  topic?: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}
```

**store/chatStore.ts**
```typescript
import { create } from 'zustand';
import { Message, Conversation } from './types';

interface ChatState {
  // 状态
  conversations: Conversation[];
  currentConversationId: string | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  inputValue: string;

  // Actions
  setCurrentConversation: (id: string) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setInputValue: (value: string) => void;
  clearMessages: () => void;

  // Selectors
  getCurrentConversation: () => Conversation | null;
  getMessages: () => Message[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  currentConversationId: null,
  messages: [],
  isLoading: false,
  error: null,
  inputValue: '',

  setCurrentConversation: (id) => set({ currentConversationId: id }),
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message],
  })),
  updateMessage: (id, updates) => set((state) => ({
    messages: state.messages.map((m) =>
      m.id === id ? { ...m, ...updates } : m
    ),
  })),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setInputValue: (value) => set({ inputValue: value }),
  clearMessages: () => set({ messages: [] }),

  getCurrentConversation: () => {
    const state = get();
    return state.conversations.find(
      (c) => c.id === state.currentConversationId
    ) || null;
  },
  getMessages: () => get().messages,
}));
```

**hooks/useChat.ts**
```typescript
import { useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { trpc } from '@/lib/trpc';

export function useChat(courseId: number) {
  const store = useChatStore();
  const sendMessage = trpc.aiTutor.sendMessage.useMutation();

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || !store.currentConversationId) return;

      // 1. 创建用户消息
      const userMessage = {
        id: `msg_${Date.now()}`,
        conversationId: store.currentConversationId,
        role: 'user' as const,
        content,
        timestamp: new Date(),
      };

      store.addMessage(userMessage);
      store.setInputValue('');
      store.setLoading(true);

      try {
        // 2. 发送消息到后端
        const response = await sendMessage.mutateAsync({
          conversationId: store.currentConversationId,
          content,
          courseId,
        });

        // 3. 处理流式响应
        if (response.stream) {
          await handleStream(response.stream);
        }
      } catch (error) {
        store.setError((error as Error).message);
      } finally {
        store.setLoading(false);
      }
    },
    [store, courseId, sendMessage]
  );

  return {
    messages: store.messages,
    isLoading: store.isLoading,
    error: store.error,
    inputValue: store.inputValue,
    sendMessage: handleSendMessage,
    setInputValue: store.setInputValue,
  };
}
```

---

### 4.2 第二阶段：核心组件（第 2 周）

#### 4.2.1 任务分解

- [ ] **D2.1** 开发 MessageList 组件
  - 消息列表渲染
  - 自动滚动到底部
  - 虚拟滚动优化（可选）

- [ ] **D2.2** 开发 MessageItem 组件
  - 消息容器
  - 条件渲染（用户/AI）
  - 时间戳显示

- [ ] **D2.3** 开发 UserMessage 组件
  - 用户消息样式
  - 头像显示
  - 消息内容

- [ ] **D2.4** 开发 AssistantMessage 组件
  - AI 消息样式
  - Markdown 渲染
  - 加载状态

- [ ] **D2.5** 开发 MessageInput 组件
  - 文本输入框
  - 字数限制
  - 发送按钮
  - 输入历史

#### 4.2.2 代码示例

**components/MessageList.tsx**
```typescript
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import MessageItem from './MessageItem';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          <p>开始提问，AI 助教为您解答</p>
        </div>
      ) : (
        messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))
      )}

      {isLoading && (
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
```

**components/MessageInput.tsx**
```typescript
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';

interface MessageInputProps {
  onSend: (content: string) => void;
  isLoading: boolean;
  maxLength?: number;
}

export function MessageInput({
  onSend,
  isLoading,
  maxLength = 2000,
}: MessageInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (content.trim() && !isLoading) {
      onSend(content);
      setContent('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSend();
    }
  };

  // 自动调整高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        120
      )}px`;
    }
  }, [content]);

  return (
    <div className="border-t p-4 space-y-2">
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value.slice(0, maxLength))}
        onKeyDown={handleKeyDown}
        placeholder="输入您的问题..."
        disabled={isLoading}
        className="resize-none"
        rows={1}
      />

      <div className="flex justify-between items-center">
        <span className="text-xs text-muted-foreground">
          {content.length} / {maxLength}
        </span>

        <Button
          onClick={handleSend}
          disabled={!content.trim() || isLoading}
          size="sm"
        >
          <Send className="w-4 h-4 mr-2" />
          发送
        </Button>
      </div>
    </div>
  );
}
```

---

### 4.3 第三阶段：流式响应和 API 集成（第 3 周）

#### 4.3.1 任务分解

- [ ] **D3.1** 实现流式响应处理
  - 创建 `utils/streamParser.ts`
  - 处理 Server-Sent Events
  - 实时更新消息

- [ ] **D3.2** 集成 tRPC API
  - 创建 AI 助教 router
  - 实现消息发送 mutation
  - 实现对话查询

- [ ] **D3.3** 完善 AssistantMessage
  - Markdown 渲染
  - 代码高亮
  - 表格支持

- [ ] **D3.4** 添加 ChatHeader
  - 对话标题
  - 状态指示器
  - 操作按钮

- [ ] **D3.5** 样式完善
  - 响应式设计
  - 深色模式支持
  - 动画效果

#### 4.3.2 代码示例

**utils/streamParser.ts**
```typescript
export async function parseStream(
  response: Response,
  onChunk: (chunk: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      onChunk(chunk);
    }
    onComplete();
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  } finally {
    reader.releaseLock();
  }
}

export function createStreamMessage(chunks: string[]): string {
  return chunks.join('');
}
```

**hooks/useStream.ts**
```typescript
import { useCallback, useState } from 'react';
import { parseStream } from '../utils/streamParser';

export function useStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStream = useCallback(
    async (
      response: Response,
      onChunk: (chunk: string) => void
    ): Promise<void> => {
      setIsStreaming(true);
      setError(null);

      try {
        await parseStream(
          response,
          onChunk,
          () => setIsStreaming(false),
          (err) => {
            setError(err.message);
            setIsStreaming(false);
          }
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsStreaming(false);
      }
    },
    []
  );

  return { handleStream, isStreaming, error };
}
```

---

### 4.4 第四阶段：高级功能（第 4 周）

#### 4.4.1 任务分解

- [ ] **D4.1** 开发反馈系统
  - FeedbackPanel 组件
  - 评分功能
  - 反馈提交

- [ ] **D4.2** 开发来源展示
  - SourceViewer 组件
  - 来源列表
  - 来源链接

- [ ] **D4.3** 开发对话管理
  - ConversationList 组件
  - 对话创建
  - 对话切换

- [ ] **D4.4** 开发设置面板
  - SettingsPanel 组件
  - 用户偏好
  - 知识库选择

- [ ] **D4.5** 集成高级功能
  - 对话导出
  - 消息搜索
  - 快捷命令

#### 4.4.2 代码示例

**components/FeedbackPanel.tsx**
```typescript
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star } from 'lucide-react';

interface FeedbackPanelProps {
  messageId: string;
  onSubmit: (rating: number, text?: string) => void;
  isLoading?: boolean;
}

export function FeedbackPanel({
  messageId,
  onSubmit,
  isLoading,
}: FeedbackPanelProps) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    await onSubmit(rating, feedback);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  if (submitted) {
    return <div className="text-sm text-green-600">感谢您的反馈！</div>;
  }

  return (
    <div className="space-y-2 p-3 bg-muted rounded-lg">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-5 h-5 ${
                star <= rating
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-muted-foreground'
              }`}
            />
          </button>
        ))}
      </div>

      <Textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="请告诉我们您的想法（可选）"
        className="text-sm"
        rows={2}
      />

      <Button
        onClick={handleSubmit}
        disabled={rating === 0 || isLoading}
        size="sm"
        variant="outline"
      >
        提交反馈
      </Button>
    </div>
  );
}
```

---

### 4.5 第五阶段：测试和优化（第 5 周）

#### 4.5.1 任务分解

- [ ] **D5.1** 编写单元测试
  - 组件测试
  - Hook 测试
  - 工具函数测试

- [ ] **D5.2** 编写集成测试
  - 消息收发流程
  - 流式响应处理
  - API 集成

- [ ] **D5.3** 性能优化
  - 虚拟滚动
  - 消息懒加载
  - 缓存优化

- [ ] **D5.4** 可访问性改进
  - ARIA 标签
  - 键盘导航
  - 屏幕阅读器支持

- [ ] **D5.5** 文档和交付
  - 组件文档
  - 使用示例
  - 故障排除指南

---

## 组件设计

### 6.1 ChatBox 主组件

```typescript
interface ChatBoxProps {
  courseId: number;
  conversationId?: string;
  onClose?: () => void;
  position?: 'bottom-right' | 'full-screen';
  theme?: 'light' | 'dark';
}

export function ChatBox({
  courseId,
  conversationId,
  onClose,
  position = 'bottom-right',
  theme = 'light',
}: ChatBoxProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const { messages, isLoading, error, inputValue, sendMessage, setInputValue } =
    useChat(courseId);

  return (
    <div
      className={`chatbox ${position} ${theme}`}
      role="region"
      aria-label="AI 助教聊天框"
    >
      <ChatHeader
        onMinimize={() => setIsMinimized(!isMinimized)}
        onClose={onClose}
        isMinimized={isMinimized}
      />

      {!isMinimized && (
        <>
          <MessageList messages={messages} isLoading={isLoading} />
          {error && <ErrorBanner message={error} />}
          <MessageInput onSend={sendMessage} isLoading={isLoading} />
        </>
      )}

      <ChatFooter />
    </div>
  );
}
```

### 6.2 组件通信

```
ChatBox (主容器)
  ├─ 状态: messages, isLoading, error
  ├─ Props 向下: messages → MessageList
  ├─ Props 向下: onSend → MessageInput
  ├─ Callbacks 向上: sendMessage ← MessageInput
  └─ Store: useChatStore (全局状态)
```

---

## 状态管理

### 7.1 Zustand Store 设计

```typescript
interface ChatState {
  // 数据
  conversations: Conversation[];
  currentConversationId: string | null;
  messages: Message[];

  // UI 状态
  isLoading: boolean;
  error: string | null;
  inputValue: string;
  isMinimized: boolean;

  // Actions
  setCurrentConversation: (id: string) => void;
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setInputValue: (value: string) => void;
  clearMessages: () => void;

  // Selectors
  getCurrentConversation: () => Conversation | null;
  getMessages: () => Message[];
}
```

### 7.2 状态流

```
用户输入
  ↓
MessageInput 调用 onSend
  ↓
useChat hook 处理逻辑
  ↓
useChatStore 更新状态
  ↓
组件重新渲染
  ↓
MessageList 显示新消息
```

---

## API 集成

### 8.1 tRPC 调用

```typescript
// 发送消息
const sendMessage = trpc.aiTutor.sendMessage.useMutation({
  onSuccess: (data) => {
    // 处理成功
  },
  onError: (error) => {
    // 处理错误
  },
});

// 获取对话
const { data: conversation } = trpc.aiTutor.getConversation.useQuery(
  { conversationId }
);

// 创建对话
const createConversation = trpc.aiTutor.createConversation.useMutation();
```

### 8.2 错误处理

```typescript
function handleAPIError(error: unknown): string {
  if (error instanceof TRPCClientError) {
    switch (error.data?.code) {
      case 'UNAUTHORIZED':
        return '请先登录';
      case 'FORBIDDEN':
        return '您没有权限访问此课程';
      case 'NOT_FOUND':
        return '对话不存在';
      default:
        return error.message || '发生错误';
    }
  }
  return '网络错误，请重试';
}
```

---

## 样式设计

### 9.1 Tailwind CSS 类

```typescript
// ChatBox 容器
const chatboxClasses = 'w-full max-w-md h-96 flex flex-col rounded-lg shadow-lg';

// 消息列表
const messageListClasses = 'flex-1 overflow-y-auto p-4 space-y-4';

// 用户消息
const userMessageClasses = 'flex justify-end';
const userContentClasses = 'bg-blue-500 text-white rounded-lg p-3 max-w-xs';

// AI 消息
const assistantMessageClasses = 'flex justify-start';
const assistantContentClasses = 'bg-gray-200 text-gray-900 rounded-lg p-3 max-w-xs';

// 输入框
const inputClasses = 'border-t p-4 space-y-2';
const textareaClasses = 'w-full p-2 border rounded-lg focus:outline-none focus:ring-2';
```

### 9.2 响应式设计

```typescript
// 移动设备
'sm:max-w-sm md:max-w-md lg:max-w-lg'

// 深色模式
'dark:bg-gray-900 dark:text-white dark:border-gray-700'

// 高对比度
'contrast-more:border-2 contrast-more:text-lg'
```

---

## 测试计划

### 10.1 单元测试

```typescript
// MessageList.test.tsx
describe('MessageList', () => {
  it('应该渲染消息列表', () => {
    const messages = [
      { id: '1', role: 'user', content: 'Hello' },
      { id: '2', role: 'assistant', content: 'Hi' },
    ];
    render(<MessageList messages={messages} isLoading={false} />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hi')).toBeInTheDocument();
  });

  it('应该显示加载状态', () => {
    render(<MessageList messages={[]} isLoading={true} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('应该自动滚动到底部', () => {
    const { rerender } = render(<MessageList messages={[]} isLoading={false} />);
    const newMessages = [{ id: '1', role: 'user', content: 'Test' }];
    rerender(<MessageList messages={newMessages} isLoading={false} />);
    // 验证滚动行为
  });
});

// MessageInput.test.tsx
describe('MessageInput', () => {
  it('应该发送消息', async () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} isLoading={false} />);
    
    const input = screen.getByPlaceholderText('输入您的问题...');
    await userEvent.type(input, 'Hello');
    await userEvent.click(screen.getByText('发送'));
    
    expect(onSend).toHaveBeenCalledWith('Hello');
  });

  it('应该限制字数', async () => {
    render(<MessageInput onSend={vi.fn()} isLoading={false} maxLength={10} />);
    const input = screen.getByPlaceholderText('输入您的问题...');
    
    await userEvent.type(input, 'This is a very long message');
    expect(input).toHaveValue('This is a ');
  });
});
```

### 10.2 集成测试

```typescript
// ChatBox.integration.test.tsx
describe('ChatBox Integration', () => {
  it('应该完成完整的消息收发流程', async () => {
    const { getByPlaceholderText, getByText } = render(
      <ChatBox courseId={1} />
    );

    // 1. 输入消息
    const input = getByPlaceholderText('输入您的问题...');
    await userEvent.type(input, 'What is 2+2?');

    // 2. 发送消息
    await userEvent.click(getByText('发送'));

    // 3. 等待 AI 响应
    await waitFor(() => {
      expect(getByText(/4/)).toBeInTheDocument();
    });
  });
});
```

### 10.3 测试覆盖率目标

| 类型 | 目标 |
|------|------|
| 语句覆盖 | > 80% |
| 分支覆盖 | > 75% |
| 函数覆盖 | > 80% |
| 行覆盖 | > 80% |

---

## 性能优化

### 11.1 优化策略

| 优化项 | 方法 | 预期效果 |
|--------|------|---------|
| 消息渲染 | 虚拟滚动 | 减少 DOM 节点 80% |
| 流式响应 | 分块渲染 | 保持 60fps |
| 缓存 | React.memo | 减少重新渲染 50% |
| 代码分割 | 动态导入 | 首屏时间 -30% |

### 11.2 代码优化

```typescript
// 使用 React.memo 避免不必要的重新渲染
const MessageItem = React.memo(({ message }: MessageItemProps) => {
  return <div>{message.content}</div>;
});

// 使用 useMemo 缓存计算结果
const formattedMessages = useMemo(
  () => messages.map(formatMessage),
  [messages]
);

// 使用 useCallback 缓存函数
const handleSend = useCallback((content: string) => {
  // 发送消息
}, [dependencies]);
```

---

## 交付清单

### 12.1 代码交付物

- [ ] 所有组件文件（.tsx）
- [ ] 所有测试文件（.test.tsx）
- [ ] 所有工具函数（.ts）
- [ ] 类型定义文件（.ts）
- [ ] Store 文件（.ts）
- [ ] 样式文件（.css）

### 12.2 文档交付物

- [ ] 组件 API 文档
- [ ] 使用示例
- [ ] 集成指南
- [ ] 故障排除指南
- [ ] 性能优化指南

### 12.3 质量指标

- [ ] 测试覆盖率 > 80%
- [ ] TypeScript 无错误
- [ ] ESLint 无警告
- [ ] Lighthouse 评分 > 90
- [ ] 可访问性评分 > 90

### 12.4 验收标准

- [ ] 所有功能正常工作
- [ ] 所有测试通过
- [ ] 文档完整清晰
- [ ] 性能指标达标
- [ ] 用户体验良好

---

## 附录

### A. 常见问题

**Q1: 如何处理长对话的性能问题？**
A: 使用虚拟滚动和消息分页加载。

**Q2: 如何支持离线模式？**
A: 使用 IndexedDB 缓存消息，离线时显示缓存。

**Q3: 如何实现消息搜索？**
A: 在本地消息数组中搜索或调用后端搜索 API。

### B. 参考资源

- [React 官方文档](https://react.dev)
- [Tailwind CSS 文档](https://tailwindcss.com)
- [shadcn/ui 文档](https://ui.shadcn.com)
- [tRPC 文档](https://trpc.io)
- [Zustand 文档](https://github.com/pmndrs/zustand)

### C. 团队分工建议

| 角色 | 职责 | 周期 |
|------|------|------|
| 架构师 | 整体设计、API 设计 | 第 1 周 |
| 前端工程师 1 | 核心组件开发 | 第 2-3 周 |
| 前端工程师 2 | 高级功能开发 | 第 4 周 |
| QA | 测试和优化 | 第 4-5 周 |

---

**文档完成日期**: 2026-04-27  
**下一次审查日期**: 2026-05-04
