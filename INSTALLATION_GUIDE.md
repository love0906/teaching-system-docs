# 教学辅助系统 - 详细安装部署指南

## 目录

1. [前置准备](#前置准备)
2. [第一步：环境检查](#第一步环境检查)
3. [第二步：系统依赖安装](#第二步系统依赖安装)
4. [第三步：项目获取](#第三步项目获取)
5. [第四步：依赖安装](#第四步依赖安装)
6. [第五步：数据库配置](#第五步数据库配置)
7. [第六步：环境变量配置](#第六步环境变量配置)
8. [第七步：应用构建](#第七步应用构建)
9. [第八步：应用启动](#第八步应用启动)
10. [第九步：功能验证](#第九步功能验证)
11. [第十步：生产部署](#第十步生产部署)

---

## 前置准备

### 需要准备的信息

在开始部署前，请准备好以下信息：

| 信息项 | 说明 | 示例 |
|--------|------|------|
| **服务器地址** | 部署服务器的 IP 或域名 | `192.168.1.100` 或 `teachdocs.example.com` |
| **SSH 密钥** | 用于连接服务器的 SSH 密钥 | `~/.ssh/id_rsa` |
| **数据库凭证** | MySQL 用户名和密码 | `user: teaching_user` |
| **OAuth 凭证** | OAuth 应用 ID 和密钥 | 从 OAuth 提供商获取 |
| **API 密钥** | Manus API 密钥 | 从 Manus 平台获取 |
| **域名** | 应用访问域名 | `teachdocs-eqxzesfe.manus.space` |
| **SSL 证书** | HTTPS 证书文件 | Let's Encrypt 或商业证书 |

### 系统要求检查

```bash
# 检查操作系统
uname -a
# 预期输出：Linux ... x86_64 ...

# 检查可用磁盘空间
df -h /
# 预期：至少 20GB 可用空间

# 检查可用内存
free -h
# 预期：至少 4GB 可用内存

# 检查网络连接
ping -c 1 8.8.8.8
# 预期：能够连接到互联网
```

---

## 第一步：环境检查

### 1.1 检查 Node.js 安装

```bash
# 检查是否已安装 Node.js
node --version

# 如果显示 "command not found"，需要安装
# 如果已安装，检查版本是否为 22.13.0 或更高
```

**预期输出**：
```
v22.13.0
```

### 1.2 检查 npm 安装

```bash
npm --version
```

**预期输出**：
```
10.5.0
```

### 1.3 检查 pnpm 安装

```bash
pnpm --version
```

**预期输出**：
```
9.0.0
```

如果未安装，请继续第二步。

---

## 第二步：系统依赖安装

### 2.1 更新系统包管理器

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get upgrade -y

# CentOS/RHEL
sudo yum update -y
```

### 2.2 安装 Node.js

#### 方法 A：使用 NVM（推荐）

```bash
# 1. 安装 NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 2. 加载 NVM
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# 3. 验证 NVM 安装
nvm --version
# 预期输出：0.39.0

# 4. 安装 Node.js 22.13.0
nvm install 22.13.0

# 5. 使用该版本
nvm use 22.13.0

# 6. 设置默认版本
nvm alias default 22.13.0

# 7. 验证安装
node --version  # v22.13.0
npm --version   # 10.5.0
```

#### 方法 B：使用官方仓库

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo yum install -y nodejs
```

### 2.3 安装 pnpm

```bash
# 使用 npm 安装 pnpm
npm install -g pnpm

# 验证安装
pnpm --version
# 预期输出：9.0.0 或更高

# 配置 pnpm 存储目录（可选）
pnpm config set store-dir ~/.pnpm-store
```

### 2.4 安装 MySQL

#### Ubuntu/Debian

```bash
# 1. 安装 MySQL 服务器
sudo apt-get install -y mysql-server

# 2. 启动 MySQL 服务
sudo systemctl start mysql

# 3. 启用开机自启
sudo systemctl enable mysql

# 4. 验证安装
mysql --version
# 预期输出：mysql  Ver 8.0.xx for Linux on x86_64

# 5. 运行安全配置脚本
sudo mysql_secure_installation
# 按提示设置 root 密码和其他安全选项
```

#### CentOS/RHEL

```bash
# 1. 安装 MySQL 仓库
sudo yum install -y https://dev.mysql.com/get/mysql80-community-release-el8-1.noarch.rpm

# 2. 安装 MySQL 服务器
sudo yum install -y mysql-community-server

# 3. 启动 MySQL 服务
sudo systemctl start mysqld

# 4. 启用开机自启
sudo systemctl enable mysqld

# 5. 获取临时密码
sudo grep 'temporary password' /var/log/mysqld.log

# 6. 运行安全配置脚本
mysql -u root -p
```

### 2.5 安装其他依赖

```bash
# Ubuntu/Debian
sudo apt-get install -y \
  git \
  curl \
  wget \
  build-essential \
  python3 \
  openssl

# CentOS/RHEL
sudo yum install -y \
  git \
  curl \
  wget \
  gcc \
  gcc-c++ \
  make \
  python3 \
  openssl
```

---

## 第三步：项目获取

### 3.1 克隆项目仓库

```bash
# 1. 创建项目目录
mkdir -p ~/projects
cd ~/projects

# 2. 克隆项目
git clone <repository-url> teaching-system

# 3. 进入项目目录
cd teaching-system

# 4. 验证项目结构
ls -la
# 预期文件：package.json, drizzle.config.ts, vite.config.ts 等
```

### 3.2 检查项目版本

```bash
# 查看项目信息
cat package.json | grep -E '"name"|"version"'

# 预期输出：
# "name": "teaching-system-docs",
# "version": "1.0.0",
```

### 3.3 查看项目结构

```bash
tree -L 2 -I 'node_modules'

# 预期输出：
# .
# ├── client/
# │   ├── public/
# │   ├── src/
# │   └── index.html
# ├── server/
# │   ├── _core/
# │   ├── routers/
# │   └── db.ts
# ├── drizzle/
# ├── e2e/
# ├── package.json
# ├── tsconfig.json
# └── vite.config.ts
```

---

## 第四步：依赖安装

### 4.1 安装项目依赖

```bash
# 1. 确保在项目根目录
cd ~/projects/teaching-system

# 2. 安装所有依赖
pnpm install

# 3. 等待安装完成（可能需要 5-10 分钟）
# 预期输出：
# Packages in scope: teaching-system-docs
# Lockfile is up-to-date
# Progress: resolved 500, reused 500, downloaded 0, added 500, done
```

### 4.2 验证依赖安装

```bash
# 检查关键依赖是否安装
pnpm list react express drizzle-orm

# 预期输出应包含：
# react@19.x.x
# express@4.x.x
# drizzle-orm@0.44.5
```

### 4.3 检查依赖安全性

```bash
# 检查已知安全漏洞
pnpm audit

# 如果有漏洞，修复
pnpm audit --fix
```

---

## 第五步：数据库配置

### 5.1 创建数据库

```bash
# 1. 连接到 MySQL
mysql -u root -p

# 2. 在 MySQL 提示符中执行以下命令
CREATE DATABASE teaching_system 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

# 3. 验证数据库创建
SHOW DATABASES;
# 预期输出应包含 teaching_system
```

### 5.2 创建数据库用户

```bash
# 在 MySQL 提示符中执行以下命令

# 创建用户
CREATE USER 'teaching_user'@'localhost' IDENTIFIED BY 'secure_password_123';

# 授予权限
GRANT ALL PRIVILEGES ON teaching_system.* TO 'teaching_user'@'localhost';

# 刷新权限
FLUSH PRIVILEGES;

# 验证用户创建
SELECT user, host FROM mysql.user WHERE user='teaching_user';

# 退出 MySQL
EXIT;
```

### 5.3 测试数据库连接

```bash
# 使用新用户连接
mysql -u teaching_user -p teaching_system -e "SELECT 1;"

# 输入密码：secure_password_123
# 预期输出：
# +---+
# | 1 |
# +---+
# | 1 |
# +---+
```

### 5.4 初始化数据库表

```bash
# 1. 返回项目目录
cd ~/projects/teaching-system

# 2. 生成迁移文件
pnpm db:push

# 3. 等待迁移完成
# 预期输出：
# ✓ Migrations applied successfully
# ✓ Tables created: users, courses, questions, assignments, ...
```

### 5.5 验证数据库表

```bash
# 查看创建的表
mysql -u teaching_user -p teaching_system -e "SHOW TABLES;"

# 输入密码：secure_password_123
# 预期输出应包含多个表：
# +---------------------------+
# | Tables_in_teaching_system |
# +---------------------------+
# | users                     |
# | courses                   |
# | questions                 |
# | assignments               |
# | submissions               |
# | ...                       |
# +---------------------------+
```

---

## 第六步：环境变量配置

### 6.1 创建环境文件

```bash
# 1. 进入项目目录
cd ~/projects/teaching-system

# 2. 创建 .env.local 文件
cat > .env.local << 'EOF'
# 数据库配置
DATABASE_URL="mysql://teaching_user:secure_password_123@localhost:3306/teaching_system"

# JWT 配置
JWT_SECRET="your-secret-key-min-32-characters-long-here-12345"

# OAuth 配置
VITE_APP_ID="your-oauth-app-id"
OAUTH_SERVER_URL="https://oauth.example.com"
VITE_OAUTH_PORTAL_URL="https://login.example.com"

# 所有者信息
OWNER_OPEN_ID="owner-id-12345"
OWNER_NAME="Teacher Name"

# Manus API 配置
BUILT_IN_FORGE_API_URL="https://api.manus.example.com"
BUILT_IN_FORGE_API_KEY="your-api-key-here"
VITE_FRONTEND_FORGE_API_URL="https://api.manus.example.com"
VITE_FRONTEND_FORGE_API_KEY="your-frontend-api-key"

# 分析配置
VITE_ANALYTICS_ENDPOINT="https://analytics.example.com"
VITE_ANALYTICS_WEBSITE_ID="website-id-12345"

# 应用配置
VITE_APP_TITLE="教学辅助系统"
VITE_APP_LOGO="https://example.com/logo.png"

# 运行环境
NODE_ENV="development"
EOF

# 3. 验证文件创建
cat .env.local
```

### 6.2 配置说明

| 环境变量 | 说明 | 获取方式 |
|---------|------|---------|
| `DATABASE_URL` | MySQL 连接字符串 | 使用第五步创建的用户和密码 |
| `JWT_SECRET` | JWT 签名密钥 | 生成 32 字符随机字符串 |
| `VITE_APP_ID` | OAuth 应用 ID | 从 OAuth 提供商获取 |
| `OAUTH_SERVER_URL` | OAuth 服务器地址 | 从 OAuth 提供商获取 |
| `VITE_OAUTH_PORTAL_URL` | OAuth 登录门户 | 从 OAuth 提供商获取 |
| `OWNER_OPEN_ID` | 所有者 ID | 用户注册后获取 |
| `OWNER_NAME` | 所有者名称 | 自定义 |
| `BUILT_IN_FORGE_API_URL` | Manus API 地址 | 从 Manus 平台获取 |
| `BUILT_IN_FORGE_API_KEY` | Manus API 密钥 | 从 Manus 平台获取 |

### 6.3 生成 JWT_SECRET

```bash
# 生成安全的 JWT_SECRET
openssl rand -base64 32

# 预期输出：
# aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890+/=

# 将输出值复制到 .env.local 的 JWT_SECRET
```

### 6.4 验证环境变量

```bash
# 检查环境变量是否正确加载
source .env.local
echo $DATABASE_URL
echo $JWT_SECRET
```

---

## 第七步：应用构建

### 7.1 检查 TypeScript 类型

```bash
# 1. 进入项目目录
cd ~/projects/teaching-system

# 2. 检查 TypeScript 编译错误
pnpm check

# 预期输出：
# ✓ No TypeScript errors found
```

### 7.2 运行测试

```bash
# 1. 运行所有单元测试
pnpm test

# 预期输出：
# ✓ Test Files  19 passed (19)
# ✓ Tests  437 passed | 1 skipped (438)
# ✓ Duration  17.24s
```

### 7.3 构建前端

```bash
# 1. 构建前端应用
pnpm build

# 2. 等待构建完成
# 预期输出：
# ✓ 1234 modules transformed.
# dist/index.html                   0.50 kB │ gzip:   0.30 kB
# dist/assets/index-abc123.js     123.45 kB │ gzip:  45.67 kB
# ✓ built in 45.23s
```

### 7.4 验证构建产物

```bash
# 检查构建输出目录
ls -la dist/

# 预期输出应包含：
# -rw-r--r-- 1 user group  512 Apr 27 12:00 index.html
# drwxr-xr-x 2 user group 4096 Apr 27 12:00 assets/
# -rw-r--r-- 1 user group 1024 Apr 27 12:00 robots.txt
```

---

## 第八步：应用启动

### 8.1 开发环境启动

```bash
# 1. 确保在项目目录
cd ~/projects/teaching-system

# 2. 启动开发服务器
pnpm dev

# 3. 等待启动完成
# 预期输出：
# VITE v5.0.0  ready in 234 ms
# ➜  Local:   http://localhost:5173/
# ➜  Press q to quit
```

### 8.2 访问应用

```bash
# 打开浏览器访问
# 前端：http://localhost:5173
# 后端：http://localhost:3000/api/trpc

# 预期：
# - 前端显示登录页面
# - 后端显示 tRPC 路由列表
```

### 8.3 生产环境构建和启动

```bash
# 1. 构建应用
pnpm build

# 2. 启动生产服务器
NODE_ENV=production pnpm start

# 预期输出：
# Server running on port 3000
# Database connected successfully
# Ready to accept requests
```

### 8.4 使用 PM2 管理进程

```bash
# 1. 安装 PM2
npm install -g pm2

# 2. 创建 PM2 配置文件
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'teaching-system',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
EOF

# 3. 启动应用
pm2 start ecosystem.config.js

# 4. 查看状态
pm2 status

# 5. 查看日志
pm2 logs teaching-system

# 6. 设置开机自启
pm2 startup
pm2 save
```

---

## 第九步：功能验证

### 9.1 健康检查

```bash
# 检查应用是否正常运行
curl -X GET http://localhost:3000/api/trpc

# 预期输出：应返回 tRPC 路由信息
```

### 9.2 数据库连接验证

```bash
# 检查数据库连接
mysql -u teaching_user -p teaching_system -e "SELECT COUNT(*) FROM users;"

# 输入密码：secure_password_123
# 预期输出：
# +----------+
# | COUNT(*) |
# +----------+
# |        0 |
# +----------+
```

### 9.3 登录功能验证

```bash
# 1. 打开浏览器访问
# http://localhost:3000

# 2. 点击登录按钮
# 预期：重定向到 OAuth 登录页面

# 3. 输入凭证登录
# 预期：重定向回应用，显示已登录状态
```

### 9.4 API 功能验证

```bash
# 测试获取用户信息
curl -X POST http://localhost:3000/api/trpc/auth.me.query \
  -H "Content-Type: application/json" \
  -d '{}'

# 预期输出：用户信息或错误消息
```

### 9.5 运行完整测试套件

```bash
# 1. 运行所有测试
pnpm test

# 2. 查看测试覆盖率
pnpm test -- --coverage

# 预期：所有测试通过，覆盖率 > 90%
```

---

## 第十步：生产部署

### 10.1 使用 Docker 部署

#### 10.1.1 创建 Dockerfile

```dockerfile
FROM node:22.13.0-alpine

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制 package 文件
COPY package.json pnpm-lock.yaml ./

# 安装依赖
RUN pnpm install --frozen-lockfile --prod

# 复制项目文件
COPY . .

# 构建应用
RUN pnpm build

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["pnpm", "start"]
```

#### 10.1.2 构建 Docker 镜像

```bash
# 1. 构建镜像
docker build -t teaching-system:1.0.0 .

# 2. 验证镜像
docker images | grep teaching-system

# 预期输出：
# teaching-system    1.0.0    abc123def456    2 minutes ago    450MB
```

#### 10.1.3 运行 Docker 容器

```bash
# 1. 运行容器
docker run -d \
  --name teaching-system \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e DATABASE_URL="mysql://teaching_user:password@db:3306/teaching_system" \
  -e JWT_SECRET="your-secret-key" \
  teaching-system:1.0.0

# 2. 查看容器状态
docker ps

# 3. 查看日志
docker logs -f teaching-system

# 4. 停止容器
docker stop teaching-system

# 5. 删除容器
docker rm teaching-system
```

### 10.2 使用 Docker Compose 部署

#### 10.2.1 创建 docker-compose.yml

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: teaching_system
      MYSQL_USER: teaching_user
      MYSQL_PASSWORD: secure_password_123
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build: .
    environment:
      NODE_ENV: production
      DATABASE_URL: mysql://teaching_user:secure_password_123@mysql:3306/teaching_system
      JWT_SECRET: your-secret-key
      VITE_APP_ID: your-app-id
      OAUTH_SERVER_URL: https://oauth.example.com
    ports:
      - "3000:3000"
    depends_on:
      mysql:
        condition: service_healthy
    volumes:
      - ./logs:/app/logs

volumes:
  mysql_data:
```

#### 10.2.2 启动 Docker Compose

```bash
# 1. 启动所有服务
docker-compose up -d

# 2. 查看服务状态
docker-compose ps

# 3. 查看日志
docker-compose logs -f app

# 4. 停止服务
docker-compose down

# 5. 删除所有数据
docker-compose down -v
```

### 10.3 配置 Nginx 反向代理

#### 10.3.1 创建 Nginx 配置

```bash
# 创建配置文件
sudo nano /etc/nginx/sites-available/teaching-system
```

#### 10.3.2 Nginx 配置内容

```nginx
upstream teaching_system {
  server localhost:3000;
  keepalive 64;
}

server {
  listen 80;
  server_name teachdocs-eqxzesfe.manus.space;
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name teachdocs-eqxzesfe.manus.space;

  ssl_certificate /etc/ssl/certs/teaching-system.crt;
  ssl_certificate_key /etc/ssl/private/teaching-system.key;

  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "SAMEORIGIN" always;

  location / {
    proxy_pass http://teaching_system;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
}
```

#### 10.3.3 启用 Nginx 配置

```bash
# 1. 创建符号链接
sudo ln -s /etc/nginx/sites-available/teaching-system /etc/nginx/sites-enabled/

# 2. 测试配置
sudo nginx -t

# 3. 重启 Nginx
sudo systemctl restart nginx

# 4. 验证状态
sudo systemctl status nginx
```

### 10.4 配置 SSL 证书

#### 使用 Let's Encrypt

```bash
# 1. 安装 Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# 2. 获取证书
sudo certbot certonly --nginx -d teachdocs-eqxzesfe.manus.space

# 3. 自动续期
sudo systemctl enable certbot.timer

# 4. 查看证书信息
sudo certbot certificates
```

### 10.5 启用监控和日志

```bash
# 1. 创建日志目录
mkdir -p ~/teaching-system/logs

# 2. 配置日志轮转
sudo cat > /etc/logrotate.d/teaching-system << 'EOF'
/home/ubuntu/teaching-system/logs/*.log {
  daily
  rotate 14
  compress
  delaycompress
  notifempty
  create 0640 ubuntu ubuntu
  sharedscripts
  postrotate
    pm2 restart teaching-system > /dev/null 2>&1 || true
  endscript
}
EOF

# 3. 启用日志轮转
sudo logrotate -f /etc/logrotate.d/teaching-system
```

---

## 部署验证清单

完成所有步骤后，请检查以下项目：

- [ ] Node.js 版本为 22.13.0 或更高
- [ ] pnpm 已安装并可用
- [ ] MySQL 数据库已创建并可连接
- [ ] 数据库用户已创建并有正确权限
- [ ] 环境变量已正确配置
- [ ] 所有依赖已安装
- [ ] TypeScript 编译无错误
- [ ] 所有测试通过（437 个测试）
- [ ] 应用可以启动并运行
- [ ] 可以访问前端页面
- [ ] 可以访问后端 API
- [ ] 登录功能正常
- [ ] 数据库连接正常
- [ ] Nginx 反向代理已配置
- [ ] SSL 证书已安装
- [ ] PM2 进程管理已配置
- [ ] 日志轮转已启用
- [ ] 监控告警已配置

---

## 常见问题解决

### 问题 1：npm 命令找不到

**症状**：`command not found: npm`

**解决方案**：
```bash
# 重新加载 shell 配置
source ~/.bashrc
source ~/.bash_profile

# 或重新打开终端
```

### 问题 2：pnpm 安装缓慢

**症状**：`pnpm install` 需要很长时间

**解决方案**：
```bash
# 配置 pnpm 使用国内镜像
pnpm config set registry https://registry.npmmirror.com

# 清除缓存后重新安装
pnpm store prune
pnpm install
```

### 问题 3：MySQL 连接拒绝

**症状**：`ERROR 1045 (28000): Access denied for user`

**解决方案**：
```bash
# 检查用户和密码
mysql -u teaching_user -p teaching_system

# 重置用户密码
mysql -u root -p
ALTER USER 'teaching_user'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
```

### 问题 4：端口被占用

**症状**：`Error: listen EADDRINUSE :::3000`

**解决方案**：
```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或使用不同的端口
PORT=3001 pnpm start
```

---

## 后续步骤

部署完成后，建议进行以下操作：

1. **配置备份策略** - 设置定期数据库备份
2. **配置监控告警** - 监控应用性能和错误
3. **设置日志分析** - 分析应用日志发现问题
4. **配置 CDN** - 加速静态资源访问
5. **性能优化** - 根据实际情况优化性能
6. **安全加固** - 加强应用和服务器安全

---

## 支持和帮助

如有问题，请参考：

- **项目文档**：查看 README.md 和其他文档
- **部署文档**：查看 DEPLOYMENT.md
- **GitHub Issues**：提交问题报告
- **邮件支持**：support@example.com

---

**最后更新**：2026-04-27  
**版本**：1.0.0  
**维护者**：教学辅助系统团队
