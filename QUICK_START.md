# 教学辅助系统 - 快速启动指南

## 项目结构说明

这是一个**全栈单一项目**，前端和后端代码都在同一个 `teaching-system-docs` 文件夹中：

```
teaching-system-docs/
├── client/                 # 前端代码（React + TypeScript）
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── components/    # UI 组件
│   │   ├── App.tsx        # 主应用
│   │   └── main.tsx       # 入口文件
│   ├── index.html         # HTML 模板
│   └── public/            # 静态文件
├── server/                # 后端代码（Express + tRPC）
│   ├── _core/            # 核心框架代码
│   │   └── index.ts      # 后端入口文件
│   ├── routers/          # API 路由定义
│   └── db.ts             # 数据库操作
├── drizzle/              # 数据库迁移文件
├── package.json          # 项目配置
├── vite.config.ts        # Vite 前端构建配置
└── tsconfig.json         # TypeScript 配置
```

## 启动方式

### 方式 1：开发环境（推荐用于开发）

这种方式会同时启动前端开发服务器和后端开发服务器，支持热重载。

#### 1.1 前置准备

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 安装依赖（如果还没安装）
pnpm install

# 初始化数据库（如果还没初始化）
pnpm db:push
```

#### 1.2 启动开发环境

```bash
# 启动开发服务器（同时启动前端和后端）
pnpm dev
```

**预期输出**：

```
> NODE_ENV=development tsx watch server/_core/index.ts

[12:34:56] 🔍 Watching for changes...
[12:34:57] ✨ Server running on port 3000
[12:34:58] 📦 Database connected successfully
[12:34:59] 🚀 Ready to accept requests

# 同时前端会在另一个终端启动
VITE v5.0.0  ready in 234 ms

➜  Local:   http://localhost:5173/
➜  Press q to quit
```

#### 1.3 访问应用

- **前端**：http://localhost:5173
- **后端 API**：http://localhost:3000/api/trpc

#### 1.4 特点

- ✅ 前端代码改动自动刷新（Hot Module Reload）
- ✅ 后端代码改动自动重启（tsx watch）
- ✅ 支持 TypeScript 类型检查
- ✅ 支持调试

---

### 方式 2：生产环境（用于部署）

这种方式会先构建项目，然后启动生产服务器。

#### 2.1 构建项目

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 构建前端和后端
pnpm build
```

**预期输出**：

```
vite v5.0.0 building for production...
✓ 1234 modules transformed.
dist/index.html                   0.50 kB │ gzip:   0.30 kB
dist/assets/index-abc123.js     123.45 kB │ gzip:  45.67 kB
✓ built in 45.23s

✓ esbuild server bundle created
dist/index.js                    234.56 kB
```

#### 2.2 启动生产服务器

```bash
# 启动生产服务器
pnpm start
```

**预期输出**：

```
> NODE_ENV=production node dist/index.js

✨ Server running on port 3000
📦 Database connected successfully
🚀 Ready to accept requests
```

#### 2.3 访问应用

- **应用**：http://localhost:3000
- **前端**：http://localhost:3000（由后端提供）
- **后端 API**：http://localhost:3000/api/trpc

#### 2.4 特点

- ✅ 前后端代码都已构建优化
- ✅ 文件大小最小化
- ✅ 性能最优
- ✅ 适合部署到生产环境

---

### 方式 3：分离启动（仅用于调试）

如果需要分别启动前端和后端，可以使用以下方式。

#### 3.1 启动后端

```bash
# 在终端 1 中
cd /home/ubuntu/teaching-system-docs
pnpm dev
```

#### 3.2 启动前端

```bash
# 在另一个终端 2 中
cd /home/ubuntu/teaching-system-docs/client
pnpm dev
```

**注意**：这种方式不推荐，因为项目已配置为全栈启动。

---

## 常用命令

| 命令 | 说明 | 用途 |
|------|------|------|
| `pnpm dev` | 启动开发服务器 | 开发环境 |
| `pnpm build` | 构建项目 | 生产部署前 |
| `pnpm start` | 启动生产服务器 | 生产环境 |
| `pnpm test` | 运行所有测试 | 测试验证 |
| `pnpm check` | 检查 TypeScript 错误 | 代码质量 |
| `pnpm format` | 格式化代码 | 代码风格 |
| `pnpm db:push` | 初始化数据库 | 数据库设置 |

---

## 前端和后端的通信方式

### 通信架构

```
前端 (React)
    ↓
tRPC Client
    ↓
HTTP POST /api/trpc
    ↓
后端 (Express)
    ↓
tRPC Router
    ↓
数据库操作
```

### 前端如何调用后端 API

前端使用 tRPC 调用后端 API，无需手动编写 HTTP 请求：

```typescript
// 前端代码示例
import { trpc } from "@/lib/trpc";

export function MyComponent() {
  // 查询数据
  const { data, isLoading } = trpc.questions.list.useQuery({ courseId: 1 });

  // 修改数据
  const mutation = trpc.questions.create.useMutation();
  
  const handleCreate = async () => {
    await mutation.mutateAsync({
      title: "新题目",
      content: "题目内容",
      courseId: 1
    });
  };

  return (
    <div>
      {isLoading ? <p>加载中...</p> : <p>{data?.length} 个题目</p>}
      <button onClick={handleCreate}>创建题目</button>
    </div>
  );
}
```

### 后端如何定义 API

后端使用 tRPC 定义 API 路由：

```typescript
// 后端代码示例
import { protectedProcedure, publicProcedure, router } from "@/server/_core/trpc";

export const questionsRouter = router({
  // 查询操作
  list: protectedProcedure
    .input(z.object({ courseId: z.number() }))
    .query(async ({ input, ctx }) => {
      return await db.select().from(questions).where(eq(questions.courseId, input.courseId));
    }),

  // 修改操作
  create: protectedProcedure
    .input(z.object({
      title: z.string(),
      content: z.string(),
      courseId: z.number()
    }))
    .mutation(async ({ input, ctx }) => {
      return await db.insert(questions).values(input);
    })
});
```

---

## 环境变量配置

### 开发环境

创建 `.env.local` 文件：

```bash
# 数据库
DATABASE_URL="mysql://teaching_user:password@localhost:3306/teaching_system"

# JWT
JWT_SECRET="your-secret-key-here"

# OAuth
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="https://oauth.example.com"
VITE_OAUTH_PORTAL_URL="https://login.example.com"

# API
BUILT_IN_FORGE_API_URL="https://api.manus.example.com"
BUILT_IN_FORGE_API_KEY="your-api-key"
```

### 验证环境变量

```bash
# 检查环境变量是否加载
source .env.local
echo $DATABASE_URL
```

---

## 故障排查

### 问题 1：端口被占用

**症状**：启动时显示 `EADDRINUSE :::3000`

**解决方案**：

```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或使用不同的端口
PORT=3001 pnpm dev
```

### 问题 2：数据库连接失败

**症状**：启动时显示 `ECONNREFUSED`

**解决方案**：

```bash
# 检查 MySQL 是否运行
sudo systemctl status mysql

# 启动 MySQL
sudo systemctl start mysql

# 检查连接字符串
echo $DATABASE_URL

# 测试连接
mysql -u teaching_user -p teaching_system -e "SELECT 1;"
```

### 问题 3：依赖安装失败

**症状**：`pnpm install` 报错

**解决方案**：

```bash
# 清除缓存
pnpm store prune

# 删除 node_modules 和 lock 文件
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

### 问题 4：TypeScript 错误

**症状**：启动时显示类型错误

**解决方案**：

```bash
# 检查 TypeScript 错误
pnpm check

# 修复错误后重新启动
pnpm dev
```

---

## 开发工作流

### 1. 创建新功能

#### 1.1 定义数据库表

编辑 `drizzle/schema.ts`：

```typescript
export const newTable = mysqlTable('new_table', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
```

#### 1.2 执行数据库迁移

```bash
pnpm db:push
```

#### 1.3 创建数据库查询函数

编辑 `server/db.ts`：

```typescript
export async function getNewItems() {
  return await db.select().from(newTable);
}
```

#### 1.4 创建 API 路由

编辑 `server/routers/newRouter.ts`：

```typescript
export const newRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await getNewItems();
  })
});
```

#### 1.5 在主路由中注册

编辑 `server/routers.ts`：

```typescript
export const appRouter = router({
  new: newRouter,
  // ... 其他路由
});
```

#### 1.6 在前端调用 API

编辑 `client/src/pages/NewPage.tsx`：

```typescript
import { trpc } from "@/lib/trpc";

export function NewPage() {
  const { data } = trpc.new.list.useQuery();
  
  return <div>{/* 使用 data */}</div>;
}
```

#### 1.7 添加路由

编辑 `client/src/App.tsx`：

```typescript
import { NewPage } from "./pages/NewPage";

export function App() {
  return (
    <Router>
      <Route path="/new" component={NewPage} />
      {/* ... 其他路由 */}
    </Router>
  );
}
```

### 2. 运行测试

```bash
# 运行所有测试
pnpm test

# 运行特定测试文件
pnpm test -- server/routers/newRouter.test.ts

# 查看覆盖率
pnpm test -- --coverage
```

### 3. 代码格式化

```bash
# 格式化所有代码
pnpm format

# 检查格式
pnpm check
```

### 4. 提交代码

```bash
# 查看改动
git status

# 添加改动
git add .

# 提交
git commit -m "feat: 添加新功能"

# 推送
git push origin main
```

---

## 性能优化建议

### 前端优化

1. **代码分割**：使用 `lazy()` 进行路由级代码分割
2. **缓存**：配置 React Query 缓存时间
3. **图片优化**：使用 WebP 格式和响应式图片
4. **CDN**：使用 CDN 加速静态资源

### 后端优化

1. **数据库索引**：为常用查询字段添加索引
2. **查询优化**：使用 SELECT 指定需要的列
3. **缓存**：实现 Redis 缓存
4. **连接池**：配置数据库连接池

---

## 部署到生产环境

### 使用 Manus 平台部署

该项目已部署在 Manus 平台上，域名为：

**https://teachdocs-eqxzesfe.manus.space**

### 本地部署

#### 1. 构建项目

```bash
pnpm build
```

#### 2. 使用 PM2 启动

```bash
npm install -g pm2
pm2 start dist/index.js --name teaching-system
pm2 save
```

#### 3. 配置 Nginx

```nginx
upstream teaching_system {
  server localhost:3000;
}

server {
  listen 80;
  server_name teachdocs-eqxzesfe.manus.space;
  
  location / {
    proxy_pass http://teaching_system;
    proxy_set_header Host $host;
  }
}
```

#### 4. 启用 HTTPS

```bash
sudo certbot certonly --nginx -d teachdocs-eqxzesfe.manus.space
```

---

## 获取帮助

- **文档**：查看项目中的 `*.md` 文件
- **测试**：运行 `pnpm test` 查看测试覆盖
- **日志**：查看 `.manus-logs/` 目录中的日志文件
- **问题**：提交 GitHub Issue

---

**最后更新**：2026-04-27  
**版本**：1.0.0
