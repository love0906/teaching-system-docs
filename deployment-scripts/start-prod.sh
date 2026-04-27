#!/bin/bash

# 教学辅助系统 - 生产环境启动脚本
# 支持平台：Linux、Mac
# 用途：一键启动生产环境（前后端集成）

set -e

# 设置颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 打印带时间戳的日志
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${GREEN}✓${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# 标题
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   教学辅助系统 - 生产环境启动脚本                          ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 1. 检查系统依赖
log "第一步：检查系统依赖..."

if ! command -v node &> /dev/null; then
    log_error "Node.js 未安装"
    echo "请访问 https://nodejs.org 下载安装 Node.js v18 或更高版本"
    exit 1
fi
NODE_VERSION=$(node -v)
log_success "Node.js: $NODE_VERSION"

if ! command -v npm &> /dev/null; then
    log_error "npm 未安装"
    exit 1
fi
NPM_VERSION=$(npm -v)
log_success "npm: $NPM_VERSION"

# 2. 检查/安装 pnpm
log ""
log "第二步：检查/安装 pnpm..."

if ! command -v pnpm &> /dev/null; then
    log_warning "pnpm 未安装，正在安装..."
    npm install -g pnpm
fi
PNPM_VERSION=$(pnpm -v)
log_success "pnpm: $PNPM_VERSION"

# 3. 检查项目结构
log ""
log "第三步：检查项目结构..."

REQUIRED_DIRS=("client" "server" "drizzle" "shared")
for dir in "${REQUIRED_DIRS[@]}"; do
    if [ ! -d "$dir" ]; then
        log_error "目录 $dir 不存在"
        exit 1
    fi
    log_success "目录 $dir 存在"
done

# 4. 检查环境变量文件
log ""
log "第四步：检查环境变量文件..."

if [ ! -f .env.local ]; then
    log_error ".env.local 不存在"
    echo "请创建 .env.local 文件并配置必需的环境变量"
    echo "参考文件：deployment-scripts/.env.example"
    exit 1
fi
log_success ".env.local 已存在"

# 5. 安装依赖
log ""
log "第五步：安装项目依赖..."

if [ ! -d "node_modules" ]; then
    log_warning "node_modules 不存在，正在安装依赖..."
    pnpm install
    log_success "依赖安装完成"
else
    log_success "node_modules 已存在"
fi

# 6. 构建项目
log ""
log "第六步：构建项目..."

if [ -d "dist" ]; then
    log_warning "dist 目录已存在，正在清理..."
    rm -rf dist
fi

log "正在构建前端和后端..."
pnpm build
log_success "项目构建完成"

# 7. 启动应用
log ""
log "第七步：启动应用..."
log_success "应用正在启动..."
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    应用已启动                              ║${NC}"
echo -e "${GREEN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║ 应用地址: ${BLUE}http://localhost:3000${GREEN}                       ║${NC}"
echo -e "${GREEN}║ API 地址: ${BLUE}http://localhost:3000/api/trpc${GREEN}               ║${NC}"
echo -e "${GREEN}║                                                            ║${NC}"
echo -e "${GREEN}║ 按 Ctrl+C 停止应用                                         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 启动应用
export NODE_ENV=production
pnpm start
