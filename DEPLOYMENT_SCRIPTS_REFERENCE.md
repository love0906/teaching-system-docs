# 教学辅助系统 - 部署脚本完整参考

> **重要提示**：所有部署脚本和配置文件都位于 `deployment-scripts/` 目录中。如果您通过 Management UI 下载时没有看到这个目录，请通过 GitHub 导出功能来获取完整代码。

## 📁 部署脚本目录结构

```
deployment-scripts/
├── README.md                 # 部署使用指南（完整文档）
├── start-dev.sh             # Linux/Mac 开发环境启动脚本
├── start-prod.sh            # Linux/Mac 生产环境启动脚本
├── start-dev.bat            # Windows 开发环境启动脚本
├── start-prod.bat           # Windows 生产环境启动脚本
├── docker-compose.yml       # Docker 容器编排配置
├── Dockerfile               # 应用镜像定义
├── nginx.conf               # Nginx 反向代理配置
├── init.sql                 # MySQL 数据库初始化脚本
└── .env.example             # 环境变量配置示例
```

## 🚀 快速启动指南

### Linux/Mac 开发环境

```bash
# 1. 进入项目目录
cd /path/to/teaching-system-docs

# 2. 赋予脚本执行权限
chmod +x deployment-scripts/start-dev.sh

# 3. 运行启动脚本
./deployment-scripts/start-dev.sh
```

**预期输出**：
```
✓ Node.js: v18.x.x
✓ npm: 9.x.x
✓ pnpm: 8.x.x
✓ 依赖安装完成
✓ 应用正在启动...

前端地址: http://localhost:5173
后端地址: http://localhost:3000
```

### Linux/Mac 生产环境

```bash
# 1. 进入项目目录
cd /path/to/teaching-system-docs

# 2. 赋予脚本执行权限
chmod +x deployment-scripts/start-prod.sh

# 3. 运行启动脚本
./deployment-scripts/start-prod.sh
```

**预期输出**：
```
✓ 项目构建完成
✓ 应用已启动

应用地址: http://localhost:3000
```

### Windows 开发环境

```cmd
# 1. 进入项目目录
cd C:\path\to\teaching-system-docs

# 2. 运行启动脚本
deployment-scripts\start-dev.bat
```

### Windows 生产环境

```cmd
# 1. 进入项目目录
cd C:\path\to\teaching-system-docs

# 2. 运行启动脚本
deployment-scripts\start-prod.bat
```

### Docker 部署

```bash
# 1. 进入项目目录
cd /path/to/teaching-system-docs

# 2. 启动所有容器
docker-compose -f deployment-scripts/docker-compose.yml up -d

# 3. 查看容器状态
docker-compose -f deployment-scripts/docker-compose.yml ps

# 4. 查看日志
docker-compose -f deployment-scripts/docker-compose.yml logs -f app
```

## 📋 脚本文件详解

### start-dev.sh（Linux/Mac 开发环境）

**功能**：
- ✅ 检查 Node.js、npm、pnpm 依赖
- ✅ 验证项目目录结构
- ✅ 自动创建 .env.local 配置文件
- ✅ 安装项目依赖
- ✅ 启动前后端开发服务器

**关键步骤**：
1. 验证系统依赖
2. 检查/安装 pnpm
3. 验证项目结构
4. 创建环境变量文件
5. 安装依赖包
6. 启动开发服务器

**使用场景**：
- 本地开发
- 团队协作开发
- 快速原型开发

### start-prod.sh（Linux/Mac 生产环境）

**功能**：
- ✅ 检查系统依赖
- ✅ 验证 .env.local 存在
- ✅ 构建前端应用
- ✅ 构建后端应用
- ✅ 启动生产服务器

**关键步骤**：
1. 检查依赖
2. 验证环境配置
3. 构建前端（React）
4. 构建后端（Express）
5. 启动应用

**使用场景**：
- 生产环境部署
- 性能优化测试
- 最终验收

### docker-compose.yml（Docker 容器编排）

**包含的服务**：

| 服务名 | 镜像 | 端口 | 说明 |
|--------|------|------|------|
| `mysql` | mysql:8.0 | 3306 | MySQL 数据库 |
| `redis` | redis:7-alpine | 6379 | Redis 缓存 |
| `app` | 自定义 | 3000 | Node.js 应用 |
| `nginx` | nginx:alpine | 80/443 | 反向代理 |

**启动命令**：
```bash
docker-compose -f deployment-scripts/docker-compose.yml up -d
```

**常用命令**：
```bash
# 查看容器状态
docker-compose -f deployment-scripts/docker-compose.yml ps

# 查看日志
docker-compose -f deployment-scripts/docker-compose.yml logs -f

# 进入容器
docker-compose -f deployment-scripts/docker-compose.yml exec app sh

# 重启容器
docker-compose -f deployment-scripts/docker-compose.yml restart app

# 停止容器
docker-compose -f deployment-scripts/docker-compose.yml down
```

### Dockerfile（应用镜像定义）

**构建阶段**：
1. **构建阶段**：使用 Node.js 18 构建应用
2. **运行阶段**：使用轻量级基础镜像运行应用

**构建命令**：
```bash
docker build -f deployment-scripts/Dockerfile -t teaching-system:latest .
```

### nginx.conf（Nginx 反向代理）

**功能**：
- HTTP 重定向 HTTPS
- SSL/TLS 证书配置
- Gzip 压缩
- 缓存策略
- WebSocket 支持
- 负载均衡

**关键配置**：
```nginx
# HTTP 重定向 HTTPS
server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
}

# HTTPS 服务
server {
    listen 443 ssl http2;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # 应用代理
    location / {
        proxy_pass http://app:3000;
    }
}
```

### init.sql（MySQL 数据库初始化）

**创建的表**：
- `users` - 用户表
- `classes` - 班级表
- `class_members` - 班级成员表
- `assignments` - 作业表
- `assignment_submissions` - 作业提交表
- `questions` - 题目表
- `question_feedback` - 题目反馈表
- `student_profiles` - 学生档案表
- 以及其他 10+ 核心表

**初始化命令**：
```bash
mysql -u root -p < deployment-scripts/init.sql
```

## ⚙️ 环境变量配置

### 必需的环境变量

```env
# 数据库配置
DATABASE_URL="mysql://user:password@localhost:3306/teaching_system"

# JWT 密钥
JWT_SECRET="your-secret-key-here"

# OAuth 配置
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="https://oauth.example.com"
VITE_OAUTH_PORTAL_URL="https://oauth-portal.example.com"

# 应用配置
PORT=3000
VITE_PORT=5173
NODE_ENV=development
```

### 可选的环境变量

```env
# Redis 配置
REDIS_URL="redis://localhost:6379"

# 日志配置
LOG_LEVEL="info"

# 性能配置
NODE_MAX_MEMORY=2048
DB_POOL_SIZE=20
```

## 🔧 常见问题

### Q1：端口被占用

**错误信息**：`Error: listen EADDRINUSE :::3000`

**解决方案**：
```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或修改端口
export PORT=3001
./deployment-scripts/start-dev.sh
```

### Q2：数据库连接失败

**错误信息**：`Error: connect ECONNREFUSED 127.0.0.1:3306`

**解决方案**：
```bash
# 检查 MySQL 是否运行
mysql -u root -p

# 检查数据库连接字符串
cat .env.local | grep DATABASE_URL

# 创建数据库
mysql -u root -p -e "CREATE DATABASE teaching_system;"

# 初始化数据库
mysql -u root -p teaching_system < deployment-scripts/init.sql
```

### Q3：依赖安装失败

**错误信息**：`npm ERR! code ERESOLVE`

**解决方案**：
```bash
# 清除缓存
pnpm store prune

# 删除 node_modules 和锁文件
rm -rf node_modules pnpm-lock.yaml

# 重新安装
pnpm install
```

### Q4：Docker 构建失败

**错误信息**：`docker: command not found`

**解决方案**：
1. 安装 Docker：https://docs.docker.com/get-docker/
2. 安装 Docker Compose：https://docs.docker.com/compose/install/
3. 重新运行 Docker 命令

## 📊 性能优化

### 数据库优化

```sql
-- 创建索引
CREATE INDEX idx_user_id ON assignments(user_id);
CREATE INDEX idx_question_id ON question_feedback(question_id);

-- 定期分析表
ANALYZE TABLE assignments;
ANALYZE TABLE questions;
```

### 应用优化

```bash
# 启用 Node.js 集群模式
NODE_ENV=production node --max-old-space-size=4096 dist/index.js

# 使用 PM2 管理进程
npm install -g pm2
pm2 start dist/index.js -i max
```

### Nginx 优化

```nginx
# 启用 Gzip 压缩
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1000;

# 启用缓存
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m;
proxy_cache my_cache;
```

## 🔐 安全建议

1. **更改默认密钥**
   - 生产环境必须更改 JWT_SECRET
   - 使用强随机字符串（至少 32 字符）

2. **启用 HTTPS**
   - 配置 SSL/TLS 证书
   - 在 nginx.conf 中启用 HTTPS

3. **数据库安全**
   - 修改默认密码
   - 限制数据库访问 IP
   - 定期备份数据库

4. **应用安全**
   - 启用 CORS 限制
   - 实施速率限制
   - 定期更新依赖包

## 📞 获取帮助

- 📖 查看完整部署指南：`deployment-scripts/README.md`
- 🐛 查看故障排查指南：`STARTUP_TROUBLESHOOTING.md`
- 💬 查看配置指南：`CONFIGURATION_GUIDE.md`

## ✅ 验证清单

部署完成后，请检查以下项目：

- [ ] 前端应用可访问（http://localhost:5173）
- [ ] 后端 API 可访问（http://localhost:3000）
- [ ] 数据库连接正常
- [ ] Redis 缓存正常
- [ ] 所有环境变量已配置
- [ ] 日志没有错误信息
- [ ] 性能指标正常

---

**最后更新**：2026-04-27
**版本**：1.0.0
