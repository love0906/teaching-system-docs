# 应用启动错误修复指南

## 错误现象

访问 `http://localhost:3000` 时显示：
```
TypeError: Invalid URL
at getLoginUrl (http://localhost:3000/src/const.ts:7:15)
```

## 原因分析

这个错误是由于 **环境变量配置不完整** 导致的。应用需要以下环境变量：

1. `VITE_OAUTH_PORTAL_URL` - OAuth 登录门户地址
2. `VITE_APP_ID` - OAuth 应用 ID
3. `OAUTH_SERVER_URL` - OAuth 服务器地址
4. `JWT_SECRET` - JWT 签名密钥

## 快速修复步骤

### 步骤 1：创建环境变量文件

已为您创建了 `.env.local` 文件。验证文件是否存在：

```bash
cd /home/ubuntu/teaching-system-docs
cat .env.local
```

**预期输出**：应显示类似以下内容：
```
DATABASE_URL="mysql://root:@localhost:3306/teaching_system"
JWT_SECRET="your-secret-key-min-32-characters-long-here-12345678"
VITE_APP_ID="test-app-id-12345"
...
```

### 步骤 2：停止当前运行的应用

如果应用仍在运行，请停止它：

```bash
# 按 Ctrl+C 停止应用
# 或在另一个终端中执行：
pkill -f "pnpm dev"
pkill -f "node dist/index.js"
```

### 步骤 3：重新启动应用

```bash
cd /home/ubuntu/teaching-system-docs
pnpm dev
```

**预期输出**：
```
✨ Server running on port 3000
📦 Database connected successfully
🚀 Ready to accept requests
```

### 步骤 4：访问应用

打开浏览器访问：
- **前端**：http://localhost:5173
- **后端**：http://localhost:3000

## 如果仍然出现错误

### 问题 1：仍然显示 "Invalid URL" 错误

**解决方案**：

```bash
# 1. 清除浏览器缓存
# 按 Ctrl+Shift+Delete 打开浏览器缓存清除页面

# 2. 硬刷新页面
# 按 Ctrl+Shift+R（Windows/Linux）或 Cmd+Shift+R（Mac）

# 3. 或在新的无痕窗口中访问
# 按 Ctrl+Shift+N（Windows/Linux）或 Cmd+Shift+N（Mac）
```

### 问题 2：数据库连接失败

**症状**：显示 `ECONNREFUSED` 或 `Cannot connect to database`

**解决方案**：

```bash
# 检查 MySQL 是否运行
ps aux | grep mysql

# 如果没有运行，启动 MySQL
sudo mysqld_safe &

# 等待 MySQL 启动
sleep 3

# 创建数据库
mysql -u root -e "CREATE DATABASE IF NOT EXISTS teaching_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 初始化数据库表
cd /home/ubuntu/teaching-system-docs
pnpm db:push
```

### 问题 3：端口被占用

**症状**：显示 `EADDRINUSE :::3000`

**解决方案**：

```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程（替换 PID）
kill -9 <PID>

# 或使用不同的端口
PORT=3001 pnpm dev
```

### 问题 4：依赖缺失

**症状**：显示 `Cannot find module` 错误

**解决方案**：

```bash
# 重新安装依赖
cd /home/ubuntu/teaching-system-docs
rm -rf node_modules pnpm-lock.yaml
pnpm install

# 重新启动
pnpm dev
```

## 环境变量详解

| 变量名 | 说明 | 当前值 | 是否必需 |
|--------|------|--------|---------|
| `DATABASE_URL` | MySQL 连接字符串 | `mysql://root:@localhost:3306/teaching_system` | ✅ |
| `JWT_SECRET` | JWT 签名密钥 | `your-secret-key-...` | ✅ |
| `VITE_APP_ID` | OAuth 应用 ID | `test-app-id-12345` | ✅ |
| `OAUTH_SERVER_URL` | OAuth 服务器地址 | `http://localhost:3000` | ✅ |
| `VITE_OAUTH_PORTAL_URL` | OAuth 登录门户 | `http://localhost:3000` | ✅ |
| `OWNER_OPEN_ID` | 所有者 ID | `test-owner-id` | ❌ |
| `OWNER_NAME` | 所有者名称 | `Test Owner` | ❌ |
| `NODE_ENV` | 运行环境 | `development` | ✅ |

## 验证应用是否正常运行

### 1. 检查前端是否加载

```bash
# 在浏览器中打开开发者工具（F12）
# 查看 Console 标签，应该没有红色错误

# 或在终端中测试
curl -I http://localhost:3000
# 预期：HTTP/1.1 200 OK
```

### 2. 检查后端 API 是否响应

```bash
curl -X POST http://localhost:3000/api/trpc/auth.me.query \
  -H "Content-Type: application/json" \
  -d '{}'

# 预期：返回用户信息或错误消息（不是 "Invalid URL" 错误）
```

### 3. 查看应用日志

```bash
# 查看最新的日志
tail -f /home/ubuntu/teaching-system-docs/.manus-logs/devserver.log

# 或查看浏览器控制台日志
# 打开浏览器 F12 → Console 标签
```

## 完整的启动流程

如果上述方法都不奏效，请按照以下完整流程操作：

```bash
# 1. 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 2. 停止所有运行的应用
pkill -f "pnpm dev"
pkill -f "node dist"

# 3. 清除构建产物
rm -rf dist

# 4. 检查 TypeScript 错误
pnpm check

# 5. 重新安装依赖
pnpm install

# 6. 初始化数据库
pnpm db:push

# 7. 启动应用
pnpm dev

# 8. 在浏览器中访问
# http://localhost:5173 (前端)
# http://localhost:3000 (后端)
```

## 获取帮助

如果问题仍未解决，请：

1. **查看日志**：检查 `.manus-logs/` 目录中的日志文件
2. **运行测试**：执行 `pnpm test` 验证应用功能
3. **检查配置**：确认 `.env.local` 文件中的所有变量都已设置
4. **查看文档**：参考 `INSTALLATION_GUIDE.md` 和 `QUICK_START.md`

## 常见问题 FAQ

### Q: 为什么需要 OAuth 配置？
A: OAuth 用于用户身份认证。在开发环境中，我们使用测试值。生产环境需要真实的 OAuth 凭证。

### Q: 可以跳过数据库初始化吗？
A: 不建议。数据库是应用的核心。如果 MySQL 无法启动，请参考上面的故障排查部分。

### Q: 如何修改环境变量？
A: 编辑 `.env.local` 文件，然后重启应用。不需要重新构建。

### Q: 前端和后端在同一个端口吗？
A: 开发环境中，前端在 5173，后端在 3000。生产环境中都在 3000。

### Q: 如何在生产环境中部署？
A: 参考 `DEPLOYMENT.md` 和 `INSTALLATION_GUIDE.md` 中的生产部署部分。

---

**最后更新**：2026-04-27  
**版本**：1.0.0
