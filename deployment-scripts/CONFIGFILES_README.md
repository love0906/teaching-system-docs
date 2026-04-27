# 配置文件使用说明

本目录包含了所有部署配置文件的示例。所有配置文件都以 `.conf` 后缀命名，便于下载和管理。

## 📋 配置文件列表

| 配置文件 | 用途 | 复制为 | 说明 |
|---------|------|-------|------|
| `envexample.conf` | 环境变量配置 | `.env.local` | 数据库、OAuth、API 等配置 |
| `dockercomposeexample.conf` | Docker Compose 配置 | `docker-compose.yml` | 容器编排配置 |
| `nginxexample.conf` | Nginx 反向代理配置 | `nginx.conf` | 反向代理、SSL、缓存配置 |
| `dockerfileexample.conf` | Docker 镜像构建配置 | `Dockerfile` | 应用镜像定义 |

## 🚀 使用步骤

### 第一步：复制配置文件

#### Linux/Mac

```bash
# 复制环境变量配置
cp deployment-scripts/envexample.conf .env.local

# 复制 Docker Compose 配置
cp deployment-scripts/dockercomposeexample.conf docker-compose.yml

# 复制 Nginx 配置
cp deployment-scripts/nginxexample.conf deployment-scripts/nginx.conf

# 复制 Dockerfile 配置
cp deployment-scripts/dockerfileexample.conf Dockerfile
```

#### Windows

```cmd
# 复制环境变量配置
copy deployment-scripts\envexample.conf .env.local

# 复制 Docker Compose 配置
copy deployment-scripts\dockercomposeexample.conf docker-compose.yml

# 复制 Nginx 配置
copy deployment-scripts\nginxexample.conf deployment-scripts\nginx.conf

# 复制 Dockerfile 配置
copy deployment-scripts\dockerfileexample.conf Dockerfile
```

### 第二步：修改配置文件

根据实际情况修改配置文件中的参数：

#### .env.local 配置

```bash
# 修改数据库连接
DATABASE_URL="mysql://your_user:your_password@your_host:3306/teaching_system"

# 修改 JWT 密钥（生产环境必须更改）
JWT_SECRET="your-strong-random-secret-key"

# 修改 OAuth 配置
VITE_APP_ID="your-app-id"
OAUTH_SERVER_URL="your-oauth-server-url"
```

#### docker-compose.yml 配置

```yaml
# 修改数据库密码
environment:
  MYSQL_ROOT_PASSWORD: your_root_password
  MYSQL_PASSWORD: your_db_password

# 修改应用环境变量
app:
  environment:
    DATABASE_URL: mysql://user:password@mysql:3306/teaching_system
    JWT_SECRET: your-secret-key
```

#### nginx.conf 配置

```nginx
# 修改 SSL 证书路径
ssl_certificate /etc/nginx/ssl/your_cert.pem;
ssl_certificate_key /etc/nginx/ssl/your_key.pem;

# 修改服务器名称
server_name your-domain.com;
```

#### Dockerfile 配置

```dockerfile
# 如需修改 Node.js 版本
FROM node:18-alpine AS builder
```

### 第三步：启动应用

#### 开发环境

```bash
chmod +x deployment-scripts/start-dev.sh
./deployment-scripts/start-dev.sh
```

#### 生产环境

```bash
chmod +x deployment-scripts/start-prod.sh
./deployment-scripts/start-prod.sh
```

#### Docker 部署

```bash
docker-compose up -d
```

## ⚙️ 配置详解

### envexample.conf

**必需配置**：
- `DATABASE_URL` - MySQL 数据库连接字符串
- `JWT_SECRET` - JWT 签名密钥
- `VITE_APP_ID` - OAuth 应用 ID
- `OAUTH_SERVER_URL` - OAuth 服务器地址

**可选配置**：
- `REDIS_URL` - Redis 连接 URL
- `LOG_LEVEL` - 日志级别
- `NODE_MAX_MEMORY` - Node.js 最大内存

### dockercomposeexample.conf

**主要服务**：
- `mysql` - MySQL 数据库
- `redis` - Redis 缓存
- `app` - Node.js 应用
- `nginx` - Nginx 反向代理

**重要参数**：
- `MYSQL_ROOT_PASSWORD` - MySQL root 密码
- `MYSQL_PASSWORD` - MySQL 用户密码
- `ports` - 服务暴露的端口

### nginxexample.conf

**关键配置**：
- SSL 证书路径
- 反向代理地址
- 缓存策略
- Gzip 压缩

### dockerfileexample.conf

**构建阶段**：
- 安装依赖
- 构建应用

**运行阶段**：
- 复制构建结果
- 暴露端口
- 启动应用

## 🔒 安全建议

1. **生产环境必须修改**：
   - `JWT_SECRET` - 使用强随机字符串
   - `MYSQL_PASSWORD` - 使用强密码
   - `MYSQL_ROOT_PASSWORD` - 使用强密码

2. **启用 HTTPS**：
   - 配置 SSL 证书
   - 在 nginx.conf 中启用 HTTPS

3. **限制访问**：
   - 修改 CORS_ORIGIN
   - 配置防火墙规则

4. **定期更新**：
   - 更新依赖包
   - 更新 Docker 镜像

## ❓ 常见问题

### Q1：如何修改数据库连接？

编辑 `.env.local` 文件，修改 `DATABASE_URL`：

```bash
DATABASE_URL="mysql://user:password@host:3306/database_name"
```

### Q2：如何启用 HTTPS？

1. 获取 SSL 证书
2. 将证书放在 `deployment-scripts/ssl/` 目录
3. 修改 `nginx.conf` 中的证书路径
4. 重启 Nginx

### Q3：如何修改应用端口？

编辑 `.env.local` 文件，修改 `PORT`：

```bash
PORT=8080
```

### Q4：如何查看 Docker 日志？

```bash
docker-compose logs -f app
```

## 📞 获取帮助

- 查看完整部署指南：`README.md`
- 查看故障排查指南：`../STARTUP_TROUBLESHOOTING.md`
- 查看配置指南：`../CONFIGURATION_GUIDE.md`

---

**最后更新**：2026-04-27
**版本**：1.0.0
