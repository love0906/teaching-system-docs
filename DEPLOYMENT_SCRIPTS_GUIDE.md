# 自动化部署脚本指南

本指南介绍如何使用自动化部署脚本快速部署教学辅助系统。

## 📋 目录

1. [脚本概览](#脚本概览)
2. [Linux/Mac 部署](#linuxmac-部署)
3. [Windows 部署](#windows-部署)
4. [Docker 部署](#docker-部署)
5. [常见问题](#常见问题)
6. [故障排查](#故障排查)

---

## 脚本概览

### 可用的部署脚本

| 脚本 | 平台 | 用途 |
|------|------|------|
| `deploy.sh` | Linux/Mac | 自动化部署脚本 |
| `deploy.bat` | Windows | 自动化部署脚本 |
| `docker-compose.yml` | 所有平台 | Docker 容器编排 |
| `Dockerfile` | 所有平台 | Docker 镜像定义 |
| `nginx.conf` | 所有平台 | Nginx 反向代理配置 |

### 部署模式

| 模式 | 说明 | 适用场景 |
|------|------|---------|
| `dev` | 开发环境 | 本地开发、测试 |
| `prod` | 生产环境 | 服务器部署 |
| `docker` | Docker 容器 | 容器化部署 |

---

## Linux/Mac 部署

### 前置条件

```bash
# 检查 Node.js
node --version  # 需要 v18 或更高

# 检查 npm
npm --version   # 需要 v9 或更高

# 检查 pnpm
pnpm --version  # 如果未安装，脚本会自动安装
```

### 快速开始

#### 方式 1：开发环境（推荐用于本地开发）

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 赋予脚本执行权限
chmod +x deploy.sh

# 运行部署脚本
./deploy.sh dev
```

**预期输出**：
```
[2026-04-27 12:00:00] 教学辅助系统 - 自动化部署脚本
[2026-04-27 12:00:01] 部署模式: dev
[✓] Node.js: v22.0.0
[✓] npm: 10.0.0
[✓] pnpm: 9.0.0
...
[✓] 依赖安装完成
[✓] 数据库迁移完成
[✓] 应用已启动

前端地址: http://localhost:5173
后端地址: http://localhost:3000
```

#### 方式 2：生产环境（用于服务器部署）

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 赋予脚本执行权限
chmod +x deploy.sh

# 运行部署脚本
./deploy.sh prod
```

**预期输出**：
```
[✓] 项目构建完成
[✓] 应用已启动

应用地址: http://localhost:3000
API 地址: http://localhost:3000/api/trpc
```

### 脚本执行流程

```
1. 检查系统依赖 (Node.js, npm, pnpm, MySQL)
   ↓
2. 检查项目结构 (client, server, drizzle, shared)
   ↓
3. 创建环境变量文件 (.env.local)
   ↓
4. 设置数据库 (创建数据库、用户)
   ↓
5. 安装项目依赖 (pnpm install)
   ↓
6. 执行数据库迁移 (pnpm db:push)
   ↓
7. 构建项目 (仅生产环境)
   ↓
8. 启动应用 (pnpm dev 或 pnpm start)
```

### 自定义配置

编辑 `.env.local` 文件修改配置：

```bash
# 打开编辑器
nano .env.local

# 修改以下内容：
DATABASE_URL="mysql://用户:密码@主机:端口/数据库"
JWT_SECRET="你的JWT密钥"
OAUTH_SERVER_URL="你的OAuth服务器地址"
```

---

## Windows 部署

### 前置条件

```cmd
# 检查 Node.js
node --version  # 需要 v18 或更高

# 检查 npm
npm --version   # 需要 v9 或更高
```

### 快速开始

#### 方式 1：开发环境

```cmd
# 进入项目目录
cd C:\path\to\teaching-system-docs

# 运行部署脚本
deploy.bat dev
```

#### 方式 2：生产环境

```cmd
# 进入项目目录
cd C:\path\to\teaching-system-docs

# 运行部署脚本
deploy.bat prod
```

### 常见问题

**问题 1**：脚本无法执行
```cmd
# 解决方案：在 PowerShell 中以管理员身份运行
powershell -ExecutionPolicy Bypass -File deploy.bat dev
```

**问题 2**：MySQL 未安装
```cmd
# 安装 MySQL
# 方式 1：使用 Chocolatey
choco install mysql

# 方式 2：使用 Docker
docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password mysql:8.0
```

---

## Docker 部署

### 前置条件

```bash
# 检查 Docker
docker --version  # 需要 v20 或更高

# 检查 Docker Compose
docker-compose --version  # 需要 v2.0 或更高
```

### 快速开始

#### 方式 1：使用 deploy.sh 脚本

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 赋予脚本执行权限
chmod +x deploy.sh

# 运行 Docker 部署
./deploy.sh docker
```

#### 方式 2：手动使用 Docker Compose

```bash
# 进入项目目录
cd /home/ubuntu/teaching-system-docs

# 创建 .env 文件（可选，使用默认值）
cat > .env << EOF
DB_ROOT_PASSWORD=password
DB_NAME=teaching_system
DB_USER=teaching
DB_PASSWORD=password
APP_PORT=3000
EOF

# 启动所有容器
docker-compose up -d

# 查看容器状态
docker-compose ps

# 查看日志
docker-compose logs -f app
```

### Docker 容器说明

| 容器 | 镜像 | 端口 | 说明 |
|------|------|------|------|
| `teaching-system-mysql` | mysql:8.0 | 3306 | MySQL 数据库 |
| `teaching-system-redis` | redis:7-alpine | 6379 | Redis 缓存 |
| `teaching-system-app` | 自定义 | 3000 | 应用服务 |
| `teaching-system-nginx` | nginx:alpine | 80/443 | 反向代理 |

### Docker 常用命令

```bash
# 启动容器
docker-compose up -d

# 停止容器
docker-compose down

# 查看日志
docker-compose logs -f [service_name]

# 进入容器
docker-compose exec app sh

# 重启容器
docker-compose restart [service_name]

# 查看容器资源使用
docker stats

# 清理未使用的资源
docker system prune -a
```

### 配置 SSL 证书

```bash
# 1. 生成自签名证书（测试用）
mkdir -p ssl
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes

# 2. 使用 Let's Encrypt（生产环境）
# 安装 Certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot certonly --standalone -d yourdomain.com

# 复制证书到 ssl 目录
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ssl/cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ssl/key.pem
```

---

## 常见问题

### Q1：如何修改应用端口？

**Linux/Mac**：
```bash
# 编辑 .env.local
nano .env.local

# 修改端口
PORT=8000
VITE_PORT=5174
```

**Docker**：
```bash
# 编辑 docker-compose.yml
nano docker-compose.yml

# 修改端口映射
ports:
  - "8000:3000"  # 外部端口:容器内端口
```

### Q2：如何连接远程数据库？

```bash
# 编辑 .env.local
DATABASE_URL="mysql://用户:密码@远程主机:3306/数据库名"

# 确保防火墙允许 3306 端口
```

### Q3：如何启用 HTTPS？

```bash
# 1. 生成 SSL 证书
mkdir -p ssl
openssl req -x509 -newkey rsa:4096 -keyout ssl/key.pem -out ssl/cert.pem -days 365 -nodes

# 2. 使用 Docker Compose（已配置）
docker-compose up -d

# 3. 访问 https://localhost
```

### Q4：如何查看应用日志？

```bash
# Linux/Mac
tail -f deploy.log

# Docker
docker-compose logs -f app

# 查看特定行数
tail -n 100 deploy.log
```

### Q5：如何重新初始化数据库？

```bash
# 1. 停止应用
docker-compose down

# 2. 删除数据库卷
docker volume rm teaching-system_mysql_data

# 3. 重新启动
docker-compose up -d
```

---

## 故障排查

### 问题：端口被占用

```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或修改应用端口
# 编辑 .env.local，修改 PORT 值
```

### 问题：数据库连接失败

```bash
# 检查 MySQL 状态
mysql -u root -p

# 检查 MySQL 是否运行
ps aux | grep mysql

# 启动 MySQL
sudo systemctl start mysql

# 检查数据库连接字符串
cat .env.local | grep DATABASE_URL
```

### 问题：依赖安装失败

```bash
# 清除缓存
pnpm store prune

# 删除 node_modules
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

### 问题：应用启动失败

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

### 问题：Docker 容器无法启动

```bash
# 查看容器日志
docker-compose logs app

# 检查容器状态
docker-compose ps

# 重建镜像
docker-compose build --no-cache

# 重启容器
docker-compose restart
```

---

## 性能优化建议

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

## 监控和维护

### 日志管理

```bash
# 查看应用日志
docker-compose logs -f app

# 查看 Nginx 日志
docker-compose logs -f nginx

# 查看 MySQL 日志
docker-compose logs -f mysql
```

### 备份和恢复

```bash
# 备份数据库
docker-compose exec mysql mysqldump -u root -ppassword teaching_system > backup.sql

# 恢复数据库
docker-compose exec -T mysql mysql -u root -ppassword teaching_system < backup.sql

# 备份数据卷
docker run --rm -v teaching-system_mysql_data:/data -v $(pwd):/backup alpine tar czf /backup/mysql_backup.tar.gz -C /data .
```

---

## 获取帮助

- 📖 查看 [DEPLOYMENT.md](./DEPLOYMENT.md)
- 📋 查看 [CONFIGURATION_GUIDE.md](./CONFIGURATION_GUIDE.md)
- 🐛 查看 [STARTUP_TROUBLESHOOTING.md](./STARTUP_TROUBLESHOOTING.md)
- 💬 查看项目文档中的其他指南

