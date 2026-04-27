# 教学辅助系统 - 完整配置指南

## 概述

本文档提供所有必需的配置文件示例和详细说明。所有配置文件都应该放在项目根目录 `/home/ubuntu/teaching-system-docs/` 中。

---

## 1. 环境变量配置 (.env.local)

### 文件位置
```
/home/ubuntu/teaching-system-docs/.env.local
```

### 完整配置示例

```bash
# ============================================================
# 数据库配置
# ============================================================

# MySQL 连接字符串格式：mysql://用户名:密码@主机:端口/数据库名
# 本地开发环境
DATABASE_URL="mysql://root:password@localhost:3306/teaching_system"

# 生产环境示例（使用环境变量）
# DATABASE_URL="mysql://prod_user:${DB_PASSWORD}@db.example.com:3306/teaching_system"


# ============================================================
# JWT 和会话配置
# ============================================================

# JWT 签名密钥 - 用于生成和验证 JWT 令牌
# 必须至少 32 个字符，建议使用随机字符串
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-long-here-12345678"

# 会话过期时间（毫秒）- 默认 7 天
SESSION_EXPIRY="604800000"


# ============================================================
# OAuth 配置 - 用户身份认证
# ============================================================

# OAuth 应用 ID - 从 OAuth 提供商获取
VITE_APP_ID="your-oauth-app-id-12345"

# OAuth 服务器地址 - OAuth 提供商的服务器地址
OAUTH_SERVER_URL="https://oauth.example.com"

# OAuth 登录门户地址 - 用户重定向到此地址进行登录
VITE_OAUTH_PORTAL_URL="https://login.example.com"

# OAuth 回调地址 - OAuth 提供商会重定向到此地址
# 通常不需要配置，系统会自动生成
# OAUTH_CALLBACK_URL="http://localhost:3000/api/oauth/callback"


# ============================================================
# 所有者信息
# ============================================================

# 所有者的 OpenID - 用于识别应用所有者
OWNER_OPEN_ID="owner-open-id-12345"

# 所有者名称
OWNER_NAME="Admin User"


# ============================================================
# Manus 内置 API 配置
# ============================================================

# Manus API 基础 URL - 用于访问 LLM、存储等服务
BUILT_IN_FORGE_API_URL="https://api.manus.example.com"

# Manus API 密钥 - 服务端使用，用于认证
BUILT_IN_FORGE_API_KEY="your-server-side-api-key-here"

# 前端 Manus API URL - 前端使用
VITE_FRONTEND_FORGE_API_URL="https://api.manus.example.com"

# 前端 Manus API 密钥 - 前端使用
VITE_FRONTEND_FORGE_API_KEY="your-frontend-api-key-here"


# ============================================================
# 分析和监控配置
# ============================================================

# 分析服务端点 - 用于收集用户行为数据
VITE_ANALYTICS_ENDPOINT="https://analytics.example.com"

# 分析网站 ID - 用于区分不同的网站
VITE_ANALYTICS_WEBSITE_ID="teaching-system-001"


# ============================================================
# 应用配置
# ============================================================

# 应用标题 - 显示在浏览器标签和页面标题
VITE_APP_TITLE="教学辅助系统"

# 应用 Logo URL - 显示在应用各处
VITE_APP_LOGO="https://example.com/logo.png"

# 应用描述
VITE_APP_DESCRIPTION="一个全面的教学辅助平台"


# ============================================================
# 运行环境
# ============================================================

# 环境类型：development（开发）、production（生产）
NODE_ENV="development"

# 调试模式 - 开发环境设置为 true
DEBUG="true"


# ============================================================
# 服务器配置
# ============================================================

# 服务器端口 - 后端运行的端口
PORT="3000"

# 前端开发服务器端口
VITE_PORT="5173"

# 服务器主机 - 0.0.0.0 表示监听所有网卡
HOST="0.0.0.0"


# ============================================================
# 邮件配置（可选）
# ============================================================

# SMTP 服务器地址
SMTP_HOST="smtp.example.com"

# SMTP 端口
SMTP_PORT="587"

# SMTP 用户名
SMTP_USER="your-email@example.com"

# SMTP 密码
SMTP_PASSWORD="your-email-password"

# 发件人地址
MAIL_FROM="noreply@example.com"


# ============================================================
# 文件存储配置
# ============================================================

# S3 存储桶名称
AWS_S3_BUCKET="teaching-system-files"

# AWS 区域
AWS_REGION="us-east-1"

# AWS 访问密钥 ID
AWS_ACCESS_KEY_ID="your-access-key-id"

# AWS 秘密访问密钥
AWS_SECRET_ACCESS_KEY="your-secret-access-key"


# ============================================================
# 日志配置
# ============================================================

# 日志级别：error、warn、info、debug
LOG_LEVEL="info"

# 日志文件路径
LOG_FILE="/home/ubuntu/teaching-system-docs/.manus-logs/app.log"
```

### 环境变量说明

| 变量名 | 类型 | 必需 | 说明 | 示例 |
|--------|------|------|------|------|
| `DATABASE_URL` | String | ✅ | MySQL 连接字符串 | `mysql://root:pass@localhost:3306/teaching_system` |
| `JWT_SECRET` | String | ✅ | JWT 签名密钥（≥32字符） | `your-secret-key-here-min-32-chars` |
| `VITE_APP_ID` | String | ✅ | OAuth 应用 ID | `app-id-12345` |
| `OAUTH_SERVER_URL` | String | ✅ | OAuth 服务器地址 | `https://oauth.example.com` |
| `VITE_OAUTH_PORTAL_URL` | String | ✅ | OAuth 登录门户 | `https://login.example.com` |
| `OWNER_OPEN_ID` | String | ✅ | 所有者 ID | `owner-id-123` |
| `OWNER_NAME` | String | ✅ | 所有者名称 | `Admin` |
| `NODE_ENV` | String | ✅ | 运行环境 | `development` 或 `production` |
| `VITE_APP_TITLE` | String | ❌ | 应用标题 | `教学辅助系统` |
| `VITE_APP_LOGO` | String | ❌ | 应用 Logo | `https://example.com/logo.png` |
| `PORT` | Number | ❌ | 服务器端口 | `3000` |

---

## 2. Vite 配置 (vite.config.ts)

### 文件位置
```
/home/ubuntu/teaching-system-docs/vite.config.ts
```

### 当前配置内容

```typescript
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },

  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },

  build: {
    outDir: "dist/client",
    sourcemap: false,
    minify: "terser",
  },
});
```

### 配置说明

- **plugins**：启用 React 和 Tailwind CSS 支持
- **resolve.alias**：配置路径别名，方便导入
- **server.proxy**：代理 `/api` 请求到后端
- **build**：生产构建配置

---

## 3. TypeScript 配置 (tsconfig.json)

### 文件位置
```
/home/ubuntu/teaching-system-docs/tsconfig.json
```

### 完整配置

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,

    /* Path mapping */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./client/src/*"],
      "@shared/*": ["./shared/*"]
    }
  },
  "include": ["client/src", "server", "shared"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

---

## 4. Drizzle 数据库配置 (drizzle.config.ts)

### 文件位置
```
/home/ubuntu/teaching-system-docs/drizzle.config.ts
```

### 完整配置

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  driver: "mysql2",
  dbCredentials: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "teaching_system",
  },
  verbose: true,
  strict: true,
});
```

### 使用说明

```bash
# 生成迁移文件
pnpm exec drizzle-kit generate

# 执行迁移
pnpm exec drizzle-kit migrate

# 推送到数据库（生成 + 迁移）
pnpm db:push
```

---

## 5. Prettier 代码格式化配置 (.prettierrc)

### 文件位置
```
/home/ubuntu/teaching-system-docs/.prettierrc
```

### 完整配置

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "bracketSpacing": true,
  "endOfLine": "lf"
}
```

---

## 6. ESLint 代码检查配置 (.eslintrc.cjs)

### 文件位置
```
/home/ubuntu/teaching-system-docs/.eslintrc.cjs
```

### 完整配置

```javascript
module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended",
  ],
  ignorePatterns: ["dist", ".eslintrc.cjs"],
  parser: "@typescript-eslint/parser",
  plugins: ["react-refresh", "@typescript-eslint"],
  rules: {
    "react-refresh/only-export-components": [
      "warn",
      { allowConstantExport: true },
    ],
    "@typescript-eslint/no-explicit-any": "warn",
  },
};
```

---

## 7. Vitest 测试配置 (vitest.config.ts)

### 文件位置
```
/home/ubuntu/teaching-system-docs/vitest.config.ts
```

### 完整配置

```typescript
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "dist/",
        "**/*.test.ts",
        "**/*.spec.ts",
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
});
```

---

## 8. Playwright E2E 测试配置 (playwright.config.ts)

### 文件位置
```
/home/ubuntu/teaching-system-docs/playwright.config.ts
```

### 完整配置

```typescript
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],

  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

---

## 9. Nginx 反向代理配置 (nginx.conf)

### 文件位置
```
/etc/nginx/sites-available/teaching-system
```

### 完整配置

```nginx
# 上游服务器定义
upstream teaching_system_backend {
  server localhost:3000;
  keepalive 64;
}

# HTTP 重定向到 HTTPS
server {
  listen 80;
  server_name teachdocs-eqxzesfe.manus.space;
  
  location /.well-known/acme-challenge/ {
    root /var/www/certbot;
  }
  
  location / {
    return 301 https://$server_name$request_uri;
  }
}

# HTTPS 服务器
server {
  listen 443 ssl http2;
  server_name teachdocs-eqxzesfe.manus.space;

  # SSL 证书配置
  ssl_certificate /etc/letsencrypt/live/teachdocs-eqxzesfe.manus.space/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/teachdocs-eqxzesfe.manus.space/privkey.pem;

  # SSL 安全配置
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;
  ssl_session_cache shared:SSL:10m;
  ssl_session_timeout 10m;

  # 安全头
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "SAMEORIGIN" always;
  add_header X-XSS-Protection "1; mode=block" always;

  # 日志
  access_log /var/log/nginx/teaching-system-access.log;
  error_log /var/log/nginx/teaching-system-error.log;

  # 代理设置
  location / {
    proxy_pass http://teaching_system_backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
    proxy_request_buffering off;
  }

  # 静态文件缓存
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    proxy_pass http://teaching_system_backend;
    proxy_cache_valid 200 30d;
    proxy_cache_bypass $http_pragma $http_authorization;
    add_header Cache-Control "public, max-age=2592000";
  }

  # WebSocket 支持
  location /ws {
    proxy_pass http://teaching_system_backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "Upgrade";
    proxy_set_header Host $host;
    proxy_read_timeout 86400;
  }
}
```

### 启用配置

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/teaching-system /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

---

## 10. Docker 配置 (Dockerfile)

### 文件位置
```
/home/ubuntu/teaching-system-docs/Dockerfile
```

### 完整配置

```dockerfile
# 构建阶段
FROM node:22-alpine AS builder

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖文件
COPY package.json pnpm-lock.yaml ./

# 安装依赖
RUN pnpm install --frozen-lockfile

# 复制源代码
COPY . .

# 构建应用
RUN pnpm build

# 运行阶段
FROM node:22-alpine

WORKDIR /app

# 安装 pnpm
RUN npm install -g pnpm

# 复制依赖文件
COPY package.json pnpm-lock.yaml ./

# 只安装生产依赖
RUN pnpm install --prod --frozen-lockfile

# 复制构建产物
COPY --from=builder /app/dist ./dist

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# 启动应用
CMD ["node", "dist/index.js"]
```

---

## 11. Docker Compose 配置 (docker-compose.yml)

### 文件位置
```
/home/ubuntu/teaching-system-docs/docker-compose.yml
```

### 完整配置

```yaml
version: "3.8"

services:
  # MySQL 数据库
  mysql:
    image: mysql:8.0
    container_name: teaching-system-db
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: teaching_system
      MYSQL_USER: teaching_user
      MYSQL_PASSWORD: teaching_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./drizzle/migrations:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  # 应用服务
  app:
    build: .
    container_name: teaching-system-app
    environment:
      NODE_ENV: production
      DATABASE_URL: mysql://teaching_user:teaching_password@mysql:3306/teaching_system
      JWT_SECRET: ${JWT_SECRET}
      VITE_APP_ID: ${VITE_APP_ID}
      OAUTH_SERVER_URL: ${OAUTH_SERVER_URL}
      VITE_OAUTH_PORTAL_URL: ${VITE_OAUTH_PORTAL_URL}
    ports:
      - "3000:3000"
    depends_on:
      mysql:
        condition: service_healthy
    restart: unless-stopped

  # Nginx 反向代理
  nginx:
    image: nginx:alpine
    container_name: teaching-system-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
    restart: unless-stopped

volumes:
  mysql_data:
```

### 启动 Docker Compose

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

---

## 12. PM2 进程管理配置 (ecosystem.config.js)

### 文件位置
```
/home/ubuntu/teaching-system-docs/ecosystem.config.js
```

### 完整配置

```javascript
module.exports = {
  apps: [
    {
      name: "teaching-system",
      script: "./dist/index.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/error.log",
      out_file: "./logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      ignore_watch: ["node_modules", "dist"],
    },
  ],
};
```

### 使用 PM2

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start ecosystem.config.js

# 查看状态
pm2 status

# 查看日志
pm2 logs teaching-system

# 停止应用
pm2 stop teaching-system

# 重启应用
pm2 restart teaching-system
```

---

## 13. GitHub Actions CI/CD 配置 (.github/workflows/deploy.yml)

### 文件位置
```
/home/ubuntu/teaching-system-docs/.github/workflows/deploy.yml
```

### 完整配置

```yaml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: teaching_system
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        ports:
          - 3306:3306

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "22"
      
      - name: Install pnpm
        run: npm install -g pnpm
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Run tests
        run: pnpm test
        env:
          DATABASE_URL: mysql://root:root@localhost:3306/teaching_system
      
      - name: Build
        run: pnpm build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_KEY }}
          script: |
            cd /home/ubuntu/teaching-system-docs
            git pull origin main
            pnpm install
            pnpm build
            pm2 restart teaching-system
```

---

## 配置文件检查清单

在部署前，请确保所有配置文件都已正确设置：

### ✅ 环境变量配置
- [ ] `.env.local` 文件已创建
- [ ] 所有必需的环境变量都已设置
- [ ] 数据库连接字符串正确
- [ ] JWT_SECRET 至少 32 个字符

### ✅ 构建配置
- [ ] `vite.config.ts` 已配置
- [ ] `tsconfig.json` 已配置
- [ ] `package.json` 中的脚本正确

### ✅ 数据库配置
- [ ] `drizzle.config.ts` 已配置
- [ ] MySQL 已安装并运行
- [ ] 数据库已创建
- [ ] 迁移已执行

### ✅ 代码质量
- [ ] `.prettierrc` 已配置
- [ ] `.eslintrc.cjs` 已配置
- [ ] `vitest.config.ts` 已配置

### ✅ 测试配置
- [ ] `playwright.config.ts` 已配置
- [ ] E2E 测试可以运行

### ✅ 部署配置
- [ ] `Dockerfile` 已创建
- [ ] `docker-compose.yml` 已创建
- [ ] `nginx.conf` 已配置
- [ ] `ecosystem.config.js` 已创建

### ✅ CI/CD 配置
- [ ] GitHub Actions 工作流已配置
- [ ] 部署密钥已设置

---

## 常见配置问题

### 问题 1：环境变量未被加载

**症状**：应用显示 "Invalid URL" 错误

**解决方案**：
```bash
# 确保 .env.local 文件存在
ls -la .env.local

# 检查环境变量是否加载
echo $DATABASE_URL

# 重启应用
pnpm dev
```

### 问题 2：数据库连接失败

**症状**：显示 `ECONNREFUSED` 错误

**解决方案**：
```bash
# 检查 MySQL 是否运行
ps aux | grep mysql

# 检查连接字符串
cat .env.local | grep DATABASE_URL

# 测试连接
mysql -u root -p teaching_system -e "SELECT 1;"
```

### 问题 3：Nginx 配置错误

**症状**：显示 `502 Bad Gateway` 错误

**解决方案**：
```bash
# 检查 Nginx 配置
sudo nginx -t

# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log

# 重启 Nginx
sudo systemctl restart nginx
```

---

## 配置文件模板下载

所有配置文件模板都可以在项目中找到：

```bash
# 查看所有配置文件
cd /home/ubuntu/teaching-system-docs
ls -la *.config.* .env.* nginx.conf Dockerfile docker-compose.yml 2>/dev/null

# 复制配置文件到新服务器
scp -r /home/ubuntu/teaching-system-docs/*.config.* user@server:/path/to/app/
```

---

**最后更新**：2026-04-27  
**版本**：1.0.0
