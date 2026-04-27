# 教学辅助系统 - 部署和启动脚本

本文件夹包含所有部署和启动脚本，支持 Linux、Mac、Windows 和 Docker 多种部署方式。

## 📁 文件清单

### 1. 启动脚本

#### Linux/Mac 启动脚本
- **文件名**：`start-dev.sh`（开发环境）
- **文件名**：`start-prod.sh`（生产环境）
- **用途**：一键启动应用
- **使用方法**：`./start-dev.sh` 或 `./start-prod.sh`

#### Windows 启动脚本
- **文件名**：`start-dev.bat`（开发环境）
- **文件名**：`start-prod.bat`（生产环境）
- **用途**：一键启动应用
- **使用方法**：`start-dev.bat` 或 `start-prod.bat`

### 2. 部署脚本

#### 自动化部署脚本
- **文件名**：`deploy-linux.sh`（Linux/Mac）
- **文件名**：`deploy-windows.bat`（Windows）
- **文件名**：`deploy-docker.sh`（Docker）
- **用途**：自动化部署，包含环境检查、依赖安装、数据库配置等
- **使用方法**：见下方详细说明

### 3. 配置文件

#### 环境配置
- **文件名**：`.env.example`
- **用途**：环境变量模板
- **使用方法**：复制为 `.env.local` 并修改配置

#### Docker 配置
- **文件名**：`docker-compose.yml`
- **用途**：Docker 容器编排
- **使用方法**：`docker-compose up -d`

#### Nginx 配置
- **文件名**：`nginx.conf`
- **用途**：Nginx 反向代理配置
- **使用方法**：复制到 Nginx 配置目录

---

## 🚀 快速开始

### 方式 1：Linux/Mac 开发环境

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 赋予脚本执行权限
chmod +x deployment-scripts/start-dev.sh

# 启动应用
./deployment-scripts/start-dev.sh
```

**预期输出**：
```
✓ 依赖检查完成
✓ 环境变量配置完成
✓ 应用已启动

前端地址: http://localhost:5173
后端地址: http://localhost:3000
```

### 方式 2：Linux/Mac 生产环境

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 赋予脚本执行权限
chmod +x deployment-scripts/start-prod.sh

# 启动应用
./deployment-scripts/start-prod.sh
```

**预期输出**：
```
✓ 项目构建完成
✓ 应用已启动

应用地址: http://localhost:3000
```

### 方式 3：Windows 开发环境

```cmd
cd C:\path\to\teaching-system-docs
deployment-scripts\start-dev.bat
```

### 方式 4：Windows 生产环境

```cmd
cd C:\path\to\teaching-system-docs
deployment-scripts\start-prod.bat
```

### 方式 5：Docker 部署

```bash
cd /home/ubuntu/teaching-system-docs

# 启动所有容器
docker-compose -f deployment-scripts/docker-compose.yml up -d

# 查看容器状态
docker-compose -f deployment-scripts/docker-compose.yml ps

# 查看日志
docker-compose -f deployment-scripts/docker-compose.yml logs -f
```

---

## 📋 详细使用说明

### 开发环境启动流程

```
1. 检查 Node.js 和 npm
   ↓
2. 检查 .env.local 文件
   ↓
3. 安装依赖（如需要）
   ↓
4. 启动前端开发服务器（Vite）
   ↓
5. 启动后端开发服务器（Express）
   ↓
6. 打开浏览器访问应用
```

### 生产环境启动流程

```
1. 检查 Node.js 和 npm
   ↓
2. 检查 .env.local 文件
   ↓
3. 构建前端（React）
   ↓
4. 构建后端（Express）
   ↓
5. 启动应用服务器
   ↓
6. 应用在 http://localhost:3000 运行
```

### Docker 部署流程

```
1. 检查 Docker 和 Docker Compose
   ↓
2. 构建应用镜像
   ↓
3. 启动 MySQL 容器
   ↓
4. 启动 Redis 容器
   ↓
5. 启动应用容器
   ↓
6. 启动 Nginx 容器
   ↓
7. 应用在 http://localhost 运行
```

---

## ⚙️ 环境变量配置

### 必需的环境变量

```env
# 数据库配置
DATABASE_URL=mysql://root:password@localhost:3306/teaching_system

# JWT 密钥
JWT_SECRET=your-secret-key-here

# OAuth 配置
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://oauth.example.com
VITE_OAUTH_PORTAL_URL=https://oauth-portal.example.com

# 应用配置
PORT=3000
VITE_PORT=5173
NODE_ENV=development
```

### 获取环境变量

1. 复制 `.env.example` 为 `.env.local`
2. 修改配置值
3. 保存文件

```bash
# Linux/Mac
cp deployment-scripts/.env.example .env.local
nano .env.local

# Windows
copy deployment-scripts\.env.example .env.local
notepad .env.local
```

---

## 🐳 Docker 部署详解

### 启动 Docker 容器

```bash
cd /home/ubuntu/teaching-system-docs
docker-compose -f deployment-scripts/docker-compose.yml up -d
```

### 容器说明

| 容器名 | 镜像 | 端口 | 说明 |
|--------|------|------|------|
| `mysql` | mysql:8.0 | 3306 | MySQL 数据库 |
| `redis` | redis:7-alpine | 6379 | Redis 缓存 |
| `app` | 自定义 | 3000 | 应用服务 |
| `nginx` | nginx:alpine | 80/443 | 反向代理 |

### 常用 Docker 命令

```bash
# 查看容器状态
docker-compose -f deployment-scripts/docker-compose.yml ps

# 查看日志
docker-compose -f deployment-scripts/docker-compose.yml logs -f app

# 进入容器
docker-compose -f deployment-scripts/docker-compose.yml exec app sh

# 重启容器
docker-compose -f deployment-scripts/docker-compose.yml restart app

# 停止容器
docker-compose -f deployment-scripts/docker-compose.yml down

# 查看资源使用
docker stats
```

---

## 🔧 常见问题

### Q1：端口被占用

```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或修改端口
# 编辑 .env.local，修改 PORT 值
```

### Q2：数据库连接失败

```bash
# 检查 MySQL 是否运行
mysql -u root -p

# 检查数据库连接字符串
cat .env.local | grep DATABASE_URL

# 创建数据库
mysql -u root -p -e "CREATE DATABASE teaching_system;"
```

### Q3：依赖安装失败

```bash
# 清除缓存
pnpm store prune

# 删除 node_modules
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

### Q4：应用启动失败

```bash
# 查看详细日志
cat deploy.log

# 检查环境变量
cat .env.local

# 检查端口占用
lsof -i :3000

# 检查依赖
pnpm list
```

---

## 📊 性能优化建议

### 1. 数据库优化

```sql
-- 创建索引
CREATE INDEX idx_user_id ON assignments(user_id);
CREATE INDEX idx_question_id ON question_feedback(question_id);

-- 定期分析表
ANALYZE TABLE assignments;
ANALYZE TABLE questions;
```

### 2. 应用优化

```bash
# 启用 Node.js 集群模式
NODE_ENV=production node --max-old-space-size=4096 dist/index.js

# 使用 PM2 管理进程
npm install -g pm2
pm2 start dist/index.js -i max
```

### 3. Nginx 优化

```nginx
# 已在 nginx.conf 中配置：
# - Gzip 压缩
# - 缓存策略
# - 连接保活
# - 负载均衡
```

---

## 📞 获取帮助

- 📖 查看 `DEPLOYMENT.md` - 完整部署指南
- 📋 查看 `CONFIGURATION_GUIDE.md` - 配置文件说明
- 🐛 查看 `STARTUP_TROUBLESHOOTING.md` - 故障排查
- 💬 查看项目文档中的其他指南

---

## 📝 脚本内容

### start-dev.sh（开发环境启动脚本）

```bash
#!/bin/bash

# 设置颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}教学辅助系统 - 开发环境启动${NC}"

# 检查依赖
echo "检查依赖..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js 未安装${NC}"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "安装 pnpm..."
    npm install -g pnpm
fi

# 检查环境变量
if [ ! -f .env.local ]; then
    echo -e "${YELLOW}⚠ .env.local 不存在，创建默认配置${NC}"
    cp deployment-scripts/.env.example .env.local
fi

# 安装依赖
echo "安装依赖..."
pnpm install

# 启动应用
echo -e "${GREEN}✓ 启动应用${NC}"
pnpm dev
```

### start-prod.sh（生产环境启动脚本）

```bash
#!/bin/bash

# 设置颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}教学辅助系统 - 生产环境启动${NC}"

# 检查依赖
echo "检查依赖..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js 未安装${NC}"
    exit 1
fi

# 检查环境变量
if [ ! -f .env.local ]; then
    echo -e "${RED}✗ .env.local 不存在${NC}"
    exit 1
fi

# 构建应用
echo "构建应用..."
pnpm build

# 启动应用
echo -e "${GREEN}✓ 启动应用${NC}"
NODE_ENV=production pnpm start
```

### start-dev.bat（Windows 开发环境启动脚本）

```batch
@echo off
setlocal enabledelayedexpansion

echo 教学辅助系统 - 开发环境启动

REM 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ Node.js 未安装
    exit /b 1
)

REM 检查 pnpm
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo 安装 pnpm...
    npm install -g pnpm
)

REM 检查环境变量
if not exist .env.local (
    echo ⚠ .env.local 不存在，创建默认配置
    copy deployment-scripts\.env.example .env.local
)

REM 安装依赖
echo 安装依赖...
pnpm install

REM 启动应用
echo ✓ 启动应用
pnpm dev
```

### start-prod.bat（Windows 生产环境启动脚本）

```batch
@echo off
setlocal enabledelayedexpansion

echo 教学辅助系统 - 生产环境启动

REM 检查 Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ Node.js 未安装
    exit /b 1
)

REM 检查环境变量
if not exist .env.local (
    echo ✗ .env.local 不存在
    exit /b 1
)

REM 构建应用
echo 构建应用...
pnpm build

REM 启动应用
echo ✓ 启动应用
set NODE_ENV=production
pnpm start
```

---

## ✅ 部署检查清单

- [ ] 检查 Node.js 版本（v18+）
- [ ] 检查 npm 版本（v9+）
- [ ] 检查 MySQL 是否安装（生产环境）
- [ ] 创建 `.env.local` 文件
- [ ] 配置数据库连接字符串
- [ ] 配置 OAuth 信息
- [ ] 安装项目依赖
- [ ] 初始化数据库
- [ ] 启动应用
- [ ] 验证应用是否正常运行
- [ ] 配置 Nginx（生产环境）
- [ ] 配置 SSL 证书（生产环境）

---

## 📄 许可证

本项目遵循 MIT 许可证。

