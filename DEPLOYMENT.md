# 教学辅助系统 - 部署指南

## 目录

1. [系统要求](#系统要求)
2. [环境配置](#环境配置)
3. [数据库设置](#数据库设置)
4. [应用部署](#应用部署)
5. [性能优化](#性能优化)
6. [监控和日志](#监控和日志)
7. [故障排查](#故障排查)

## 系统要求

### 硬件要求

- **CPU**: 2核及以上
- **内存**: 4GB 及以上（推荐 8GB）
- **存储**: 50GB 及以上
- **网络**: 稳定的互联网连接

### 软件要求

- **Node.js**: v18.0.0 或更高版本
- **npm/pnpm**: 最新版本
- **MySQL**: 5.7 或更高版本（或 PostgreSQL 12+）
- **Redis**: 6.0 或更高版本（可选，用于缓存）
- **Docker**: 用于容器化部署（可选）

## 环境配置

### 1. 克隆项目

```bash
git clone <repository-url>
cd teaching-system-docs
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置环境变量

复制 `.env.example` 文件并根据实际情况修改：

```bash
cp .env.example .env
```

关键环境变量：

```env
# 数据库连接
DATABASE_URL=mysql://user:password@host:3306/teaching_system

# JWT 密钥
JWT_SECRET=your-secure-random-key

# OAuth 配置
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im

# 应用配置
NODE_ENV=production
PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com

# Redis 配置（可选）
REDIS_URL=redis://localhost:6379
```

## 数据库设置

### 1. 创建数据库

```bash
mysql -u root -p
CREATE DATABASE teaching_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 执行数据库迁移

```bash
pnpm db:push
```

### 3. 验证数据库连接

```bash
pnpm test
```

## 应用部署

### 方式 1: 直接部署

#### 开发环境

```bash
pnpm dev
```

#### 生产环境

```bash
# 构建应用
pnpm build

# 启动应用
NODE_ENV=production node dist/server.js
```

### 方式 2: Docker 部署

#### 创建 Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN pnpm install --prod

COPY . .
RUN pnpm build

EXPOSE 3000

CMD ["node", "dist/server.js"]
```

#### 构建和运行

```bash
# 构建镜像
docker build -t teaching-system:latest .

# 运行容器
docker run -d \
  --name teaching-system \
  -p 3000:3000 \
  -e DATABASE_URL=mysql://user:password@db:3306/teaching_system \
  -e JWT_SECRET=your-secret \
  teaching-system:latest
```

### 方式 3: PM2 进程管理

#### 安装 PM2

```bash
npm install -g pm2
```

#### 创建 ecosystem.config.js

```javascript
module.exports = {
  apps: [
    {
      name: "teaching-system",
      script: "dist/server.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "logs/error.log",
      out_file: "logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
```

#### 启动应用

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 性能优化

### 1. 数据库优化

```sql
-- 创建索引
CREATE INDEX idx_class_id ON class_members(class_id);
CREATE INDEX idx_student_id ON class_members(student_id);
CREATE INDEX idx_assignment_id ON assignment_submissions(assignment_id);
CREATE INDEX idx_knowledge_point_id ON questions(knowledge_point_id);

-- 启用查询缓存
SET GLOBAL query_cache_size = 268435456;
SET GLOBAL query_cache_type = 1;
```

### 2. Redis 缓存配置

```javascript
// 在应用中使用 Redis
import redis from "redis";

const client = redis.createClient({
  url: process.env.REDIS_URL,
});

// 缓存热点数据
async function getCachedData(key) {
  const cached = await client.get(key);
  if (cached) return JSON.parse(cached);

  const data = await fetchFromDB(key);
  await client.setEx(key, 3600, JSON.stringify(data));
  return data;
}
```

### 3. 应用级优化

- 启用 gzip 压缩
- 使用 CDN 分发静态资源
- 实现数据库连接池
- 使用异步处理长时间操作

## 监控和日志

### 1. 日志配置

```javascript
// 使用 Winston 进行日志管理
import winston from "winston";

const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" }),
  ],
});
```

### 2. 性能监控

```bash
# 使用 PM2 监控
pm2 monit

# 使用 New Relic
npm install newrelic
```

### 3. 健康检查

```javascript
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});
```

## 故障排查

### 常见问题

#### 1. 数据库连接失败

```bash
# 检查数据库状态
mysql -u user -p -h host -e "SELECT 1"

# 检查连接字符串
echo $DATABASE_URL
```

#### 2. 内存泄漏

```bash
# 检查内存使用
pm2 monit

# 生成堆快照
node --inspect dist/server.js
```

#### 3. 高并发性能问题

```bash
# 增加 Node.js 进程数
pnpm build
NODE_ENV=production pm2 start ecosystem.config.js -i max
```

### 日志查看

```bash
# 查看应用日志
pm2 logs teaching-system

# 查看错误日志
tail -f logs/error.log

# 查看系统日志
journalctl -u teaching-system -f
```

## 安全建议

1. **定期更新依赖**
   ```bash
   pnpm update
   ```

2. **启用 HTTPS**
   - 使用 Let's Encrypt 获取免费证书
   - 配置 Nginx 反向代理

3. **设置防火墙**
   ```bash
   sudo ufw allow 3000/tcp
   sudo ufw allow 443/tcp
   ```

4. **定期备份数据库**
   ```bash
   mysqldump -u user -p database > backup.sql
   ```

5. **监控安全日志**
   - 定期检查访问日志
   - 监控异常请求

## 扩展性

### 水平扩展

使用负载均衡器（如 Nginx）分发流量：

```nginx
upstream teaching_system {
  server 127.0.0.1:3000;
  server 127.0.0.1:3001;
  server 127.0.0.1:3002;
}

server {
  listen 80;
  server_name yourdomain.com;

  location / {
    proxy_pass http://teaching_system;
  }
}
```

### 数据库扩展

- 使用数据库复制
- 实现读写分离
- 考虑分片策略

## 支持和反馈

如有问题，请提交 Issue 或联系技术支持。

---

**最后更新**: 2026-04-27
