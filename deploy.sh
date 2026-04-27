#!/bin/bash

################################################################################
# 教学辅助系统 - 自动化部署脚本
# 
# 功能：一键完成所有环境配置和应用启动
# 用法：
#   开发环境：./deploy.sh dev
#   生产环境：./deploy.sh prod
#   Docker：./deploy.sh docker
#
# 作者：Manus Team
# 日期：2026-04-27
################################################################################

set -e  # 任何命令失败都退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 脚本配置
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="teaching-system-docs"
PROJECT_PATH="/home/ubuntu/teaching-system-docs"
LOG_FILE="$PROJECT_PATH/deploy.log"

################################################################################
# 日志函数
################################################################################

log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[✓]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[✗]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[!]${NC} $1" | tee -a "$LOG_FILE"
}

################################################################################
# 检查函数
################################################################################

check_prerequisites() {
    log "检查系统依赖..."
    
    # 检查 Node.js
    if ! command -v node &> /dev/null; then
        error "Node.js 未安装"
        return 1
    fi
    success "Node.js: $(node --version)"
    
    # 检查 npm
    if ! command -v npm &> /dev/null; then
        error "npm 未安装"
        return 1
    fi
    success "npm: $(npm --version)"
    
    # 检查 pnpm
    if ! command -v pnpm &> /dev/null; then
        log "pnpm 未安装，正在安装..."
        npm install -g pnpm
    fi
    success "pnpm: $(pnpm --version)"
    
    # 检查 MySQL（如果不使用 Docker）
    if [ "$DEPLOY_MODE" != "docker" ]; then
        if ! command -v mysql &> /dev/null; then
            error "MySQL 未安装"
            return 1
        fi
        success "MySQL: $(mysql --version | awk '{print $5}')"
    fi
    
    return 0
}

check_project_structure() {
    log "检查项目结构..."
    
    if [ ! -d "$PROJECT_PATH" ]; then
        error "项目目录不存在: $PROJECT_PATH"
        return 1
    fi
    
    local required_dirs=("client" "server" "drizzle" "shared")
    for dir in "${required_dirs[@]}"; do
        if [ ! -d "$PROJECT_PATH/$dir" ]; then
            error "缺少必需目录: $dir"
            return 1
        fi
    done
    
    success "项目结构检查通过"
    return 0
}

check_port_availability() {
    local port=$1
    local port_name=$2
    
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        error "端口 $port ($port_name) 已被占用"
        return 1
    fi
    
    success "端口 $port ($port_name) 可用"
    return 0
}

################################################################################
# 环境配置函数
################################################################################

setup_env_file() {
    log "设置环境变量..."
    
    local env_file="$PROJECT_PATH/.env.local"
    
    if [ -f "$env_file" ]; then
        warning "环境变量文件已存在，跳过创建"
        return 0
    fi
    
    cat > "$env_file" << 'EOF'
# ============================================================
# 数据库配置
# ============================================================
DATABASE_URL="mysql://root:password@localhost:3306/teaching_system"

# ============================================================
# JWT 和会话配置
# ============================================================
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-long-here-12345678"
SESSION_EXPIRY="604800000"

# ============================================================
# OAuth 配置
# ============================================================
VITE_APP_ID="test-app-id-12345"
OAUTH_SERVER_URL="http://localhost:3000"
VITE_OAUTH_PORTAL_URL="http://localhost:3000"

# ============================================================
# 所有者信息
# ============================================================
OWNER_OPEN_ID="test-owner-id"
OWNER_NAME="Admin User"

# ============================================================
# Manus API 配置
# ============================================================
BUILT_IN_FORGE_API_URL="http://localhost:3000"
BUILT_IN_FORGE_API_KEY="test-api-key"
VITE_FRONTEND_FORGE_API_URL="http://localhost:3000"
VITE_FRONTEND_FORGE_API_KEY="test-frontend-api-key"

# ============================================================
# 分析配置
# ============================================================
VITE_ANALYTICS_ENDPOINT="http://localhost:3000"
VITE_ANALYTICS_WEBSITE_ID="test-website-id"

# ============================================================
# 应用配置
# ============================================================
VITE_APP_TITLE="教学辅助系统"
VITE_APP_LOGO="https://example.com/logo.png"

# ============================================================
# 运行环境
# ============================================================
NODE_ENV="development"
DEBUG="true"

# ============================================================
# 服务器配置
# ============================================================
PORT="3000"
VITE_PORT="5173"
HOST="0.0.0.0"
EOF
    
    success "环境变量文件已创建: $env_file"
    
    # 提示用户修改敏感信息
    warning "请编辑 $env_file 修改以下敏感信息："
    warning "  - DATABASE_URL: 数据库连接字符串"
    warning "  - JWT_SECRET: JWT 签名密钥"
    warning "  - OAuth 相关配置"
    
    return 0
}

setup_database() {
    log "设置数据库..."
    
    if [ "$DEPLOY_MODE" = "docker" ]; then
        log "使用 Docker 模式，跳过本地数据库设置"
        return 0
    fi
    
    # 检查 MySQL 是否运行
    if ! mysql -u root -e "SELECT 1" >/dev/null 2>&1; then
        warning "MySQL 未运行，尝试启动..."
        
        if command -v systemctl &> /dev/null; then
            sudo systemctl start mysql || sudo systemctl start mariadb || true
            sleep 3
        elif command -v brew &> /dev/null; then
            brew services start mysql || true
            sleep 3
        else
            error "无法启动 MySQL，请手动启动"
            return 1
        fi
    fi
    
    # 创建数据库
    log "创建数据库..."
    mysql -u root -e "CREATE DATABASE IF NOT EXISTS teaching_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" || true
    success "数据库创建完成"
    
    return 0
}

################################################################################
# 依赖安装函数
################################################################################

install_dependencies() {
    log "安装项目依赖..."
    
    cd "$PROJECT_PATH"
    
    if [ ! -d "node_modules" ]; then
        log "node_modules 不存在，正在安装..."
        pnpm install --frozen-lockfile || pnpm install
    else
        log "node_modules 已存在，检查更新..."
        pnpm install
    fi
    
    success "依赖安装完成"
    return 0
}

################################################################################
# 数据库迁移函数
################################################################################

migrate_database() {
    log "执行数据库迁移..."
    
    cd "$PROJECT_PATH"
    
    if [ "$DEPLOY_MODE" = "docker" ]; then
        log "使用 Docker 模式，跳过本地数据库迁移"
        return 0
    fi
    
    pnpm db:push || {
        error "数据库迁移失败"
        return 1
    }
    
    success "数据库迁移完成"
    return 0
}

################################################################################
# 构建函数
################################################################################

build_project() {
    log "构建项目..."
    
    cd "$PROJECT_PATH"
    
    pnpm build || {
        error "项目构建失败"
        return 1
    }
    
    success "项目构建完成"
    return 0
}

################################################################################
# 测试函数
################################################################################

run_tests() {
    log "运行测试..."
    
    cd "$PROJECT_PATH"
    
    pnpm test || {
        warning "测试失败，但继续部署"
    }
    
    success "测试完成"
    return 0
}

################################################################################
# 启动函数
################################################################################

start_dev_server() {
    log "启动开发服务器..."
    
    cd "$PROJECT_PATH"
    
    check_port_availability 3000 "后端" || return 1
    check_port_availability 5173 "前端" || return 1
    
    success "所有端口可用"
    log "启动应用..."
    
    pnpm dev
}

start_prod_server() {
    log "启动生产服务器..."
    
    cd "$PROJECT_PATH"
    
    check_port_availability 3000 "应用" || return 1
    
    success "端口可用"
    log "启动应用..."
    
    NODE_ENV=production pnpm start
}

start_docker_containers() {
    log "启动 Docker 容器..."
    
    cd "$PROJECT_PATH"
    
    if ! command -v docker &> /dev/null; then
        error "Docker 未安装"
        return 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose 未安装"
        return 1
    fi
    
    docker-compose up -d || {
        error "Docker Compose 启动失败"
        return 1
    }
    
    success "Docker 容器已启动"
    log "等待服务启动..."
    sleep 5
    
    docker-compose ps
    
    return 0
}

################################################################################
# 验证函数
################################################################################

verify_deployment() {
    log "验证部署..."
    
    local max_attempts=30
    local attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            success "应用已启动并响应请求"
            return 0
        fi
        
        attempt=$((attempt + 1))
        log "等待应用启动... ($attempt/$max_attempts)"
        sleep 1
    done
    
    error "应用启动超时"
    return 1
}

print_summary() {
    log "部署完成！"
    echo ""
    echo -e "${GREEN}================================${NC}"
    echo -e "${GREEN}教学辅助系统 - 部署成功${NC}"
    echo -e "${GREEN}================================${NC}"
    echo ""
    
    case "$DEPLOY_MODE" in
        dev)
            echo "📍 前端地址: http://localhost:5173"
            echo "📍 后端地址: http://localhost:3000"
            echo "📍 API 地址: http://localhost:3000/api/trpc"
            ;;
        prod)
            echo "📍 应用地址: http://localhost:3000"
            echo "📍 API 地址: http://localhost:3000/api/trpc"
            ;;
        docker)
            echo "📍 应用地址: http://localhost:3000"
            echo "📍 API 地址: http://localhost:3000/api/trpc"
            echo "📍 MySQL 地址: localhost:3306"
            ;;
    esac
    
    echo ""
    echo "📋 日志文件: $LOG_FILE"
    echo ""
    echo "🛑 停止应用:"
    case "$DEPLOY_MODE" in
        dev|prod)
            echo "   按 Ctrl+C 停止"
            ;;
        docker)
            echo "   docker-compose down"
            ;;
    esac
    echo ""
}

################################################################################
# 清理函数
################################################################################

cleanup() {
    log "清理资源..."
    
    case "$DEPLOY_MODE" in
        docker)
            log "停止 Docker 容器..."
            docker-compose down || true
            ;;
    esac
    
    success "清理完成"
}

################################################################################
# 主函数
################################################################################

main() {
    # 获取部署模式
    DEPLOY_MODE="${1:-dev}"
    
    # 验证部署模式
    if [[ ! "$DEPLOY_MODE" =~ ^(dev|prod|docker)$ ]]; then
        error "无效的部署模式: $DEPLOY_MODE"
        echo "用法: $0 [dev|prod|docker]"
        exit 1
    fi
    
    # 初始化日志
    mkdir -p "$(dirname "$LOG_FILE")"
    echo "部署日志 - $(date)" > "$LOG_FILE"
    
    log "================================"
    log "教学辅助系统 - 自动化部署脚本"
    log "================================"
    log "部署模式: $DEPLOY_MODE"
    log "项目路径: $PROJECT_PATH"
    log ""
    
    # 执行部署步骤
    check_prerequisites || exit 1
    check_project_structure || exit 1
    setup_env_file || exit 1
    
    if [ "$DEPLOY_MODE" != "docker" ]; then
        setup_database || exit 1
    fi
    
    install_dependencies || exit 1
    
    if [ "$DEPLOY_MODE" != "docker" ]; then
        migrate_database || exit 1
    fi
    
    if [ "$DEPLOY_MODE" = "prod" ] || [ "$DEPLOY_MODE" = "docker" ]; then
        build_project || exit 1
    fi
    
    # 可选：运行测试
    if [ "$DEPLOY_MODE" = "dev" ]; then
        read -p "是否运行测试? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            run_tests || true
        fi
    fi
    
    # 启动应用
    echo ""
    log "启动应用..."
    echo ""
    
    case "$DEPLOY_MODE" in
        dev)
            start_dev_server
            ;;
        prod)
            start_prod_server
            ;;
        docker)
            start_docker_containers
            verify_deployment || exit 1
            print_summary
            ;;
    esac
}

# 捕获 Ctrl+C 信号
trap cleanup EXIT

# 运行主函数
main "$@"
