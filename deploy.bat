@echo off
REM ============================================================
REM 教学辅助系统 - Windows 自动化部署脚本
REM 
REM 功能：一键完成所有环境配置和应用启动
REM 用法：
REM   开发环境：deploy.bat dev
REM   生产环境：deploy.bat prod
REM
REM 作者：Manus Team
REM 日期：2026-04-27
REM ============================================================

setlocal enabledelayedexpansion

REM 颜色定义
set "GREEN=[92m"
set "RED=[91m"
set "YELLOW=[93m"
set "BLUE=[94m"
set "NC=[0m"

REM 脚本配置
set "PROJECT_PATH=%CD%"
set "PROJECT_NAME=teaching-system-docs"
set "LOG_FILE=%PROJECT_PATH%\deploy.log"

REM 获取部署模式
set "DEPLOY_MODE=%1"
if "%DEPLOY_MODE%"=="" set "DEPLOY_MODE=dev"

if not "%DEPLOY_MODE%"=="dev" if not "%DEPLOY_MODE%"=="prod" (
    echo %RED%[错误]%NC% 无效的部署模式: %DEPLOY_MODE%
    echo 用法: deploy.bat [dev^|prod]
    exit /b 1
)

REM ============================================================
REM 日志函数
REM ============================================================

:log
echo [%date% %time%] %~1 >> "%LOG_FILE%"
echo %BLUE%[%date% %time%]%NC% %~1
exit /b 0

:success
echo [%date% %time%] [SUCCESS] %~1 >> "%LOG_FILE%"
echo %GREEN%[✓]%NC% %~1
exit /b 0

:error
echo [%date% %time%] [ERROR] %~1 >> "%LOG_FILE%"
echo %RED%[✗]%NC% %~1
exit /b 1

REM ============================================================
REM 检查函数
REM ============================================================

:check_prerequisites
echo.
call :log "检查系统依赖..."

REM 检查 Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    call :error "Node.js 未安装"
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set "NODE_VERSION=%%i"
call :success "Node.js: %NODE_VERSION%"

REM 检查 npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    call :error "npm 未安装"
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set "NPM_VERSION=%%i"
call :success "npm: %NPM_VERSION%"

REM 检查 pnpm
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    call :log "pnpm 未安装，正在安装..."
    call npm install -g pnpm
    if %ERRORLEVEL% NEQ 0 (
        call :error "pnpm 安装失败"
        exit /b 1
    )
)
for /f "tokens=*" %%i in ('pnpm --version') do set "PNPM_VERSION=%%i"
call :success "pnpm: %PNPM_VERSION%"

exit /b 0

:check_project_structure
echo.
call :log "检查项目结构..."

if not exist "%PROJECT_PATH%\client" (
    call :error "缺少 client 目录"
    exit /b 1
)
if not exist "%PROJECT_PATH%\server" (
    call :error "缺少 server 目录"
    exit /b 1
)
if not exist "%PROJECT_PATH%\drizzle" (
    call :error "缺少 drizzle 目录"
    exit /b 1
)
if not exist "%PROJECT_PATH%\shared" (
    call :error "缺少 shared 目录"
    exit /b 1
)

call :success "项目结构检查通过"
exit /b 0

:check_port_availability
setlocal
set "PORT=%~1"
set "PORT_NAME=%~2"

netstat -ano | findstr ":%PORT%" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    call :error "端口 %PORT% (%PORT_NAME%) 已被占用"
    exit /b 1
)

call :success "端口 %PORT% (%PORT_NAME%) 可用"
exit /b 0

REM ============================================================
REM 环境配置函数
REM ============================================================

:setup_env_file
echo.
call :log "设置环境变量..."

set "ENV_FILE=%PROJECT_PATH%\.env.local"

if exist "%ENV_FILE%" (
    echo %YELLOW%[!]%NC% 环境变量文件已存在，跳过创建
    exit /b 0
)

(
    echo # ============================================================
    echo # 数据库配置
    echo # ============================================================
    echo DATABASE_URL=mysql://root:password@localhost:3306/teaching_system
    echo.
    echo # ============================================================
    echo # JWT 和会话配置
    echo # ============================================================
    echo JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-here-12345678
    echo SESSION_EXPIRY=604800000
    echo.
    echo # ============================================================
    echo # OAuth 配置
    echo # ============================================================
    echo VITE_APP_ID=test-app-id-12345
    echo OAUTH_SERVER_URL=http://localhost:3000
    echo VITE_OAUTH_PORTAL_URL=http://localhost:3000
    echo.
    echo # ============================================================
    echo # 所有者信息
    echo # ============================================================
    echo OWNER_OPEN_ID=test-owner-id
    echo OWNER_NAME=Admin User
    echo.
    echo # ============================================================
    echo # Manus API 配置
    echo # ============================================================
    echo BUILT_IN_FORGE_API_URL=http://localhost:3000
    echo BUILT_IN_FORGE_API_KEY=test-api-key
    echo VITE_FRONTEND_FORGE_API_URL=http://localhost:3000
    echo VITE_FRONTEND_FORGE_API_KEY=test-frontend-api-key
    echo.
    echo # ============================================================
    echo # 分析配置
    echo # ============================================================
    echo VITE_ANALYTICS_ENDPOINT=http://localhost:3000
    echo VITE_ANALYTICS_WEBSITE_ID=test-website-id
    echo.
    echo # ============================================================
    echo # 应用配置
    echo # ============================================================
    echo VITE_APP_TITLE=教学辅助系统
    echo VITE_APP_LOGO=https://example.com/logo.png
    echo.
    echo # ============================================================
    echo # 运行环境
    echo # ============================================================
    echo NODE_ENV=development
    echo DEBUG=true
    echo.
    echo # ============================================================
    echo # 服务器配置
    echo # ============================================================
    echo PORT=3000
    echo VITE_PORT=5173
    echo HOST=0.0.0.0
) > "%ENV_FILE%"

call :success "环境变量文件已创建: %ENV_FILE%"
echo %YELLOW%[!]%NC% 请编辑 %ENV_FILE% 修改敏感信息
exit /b 0

REM ============================================================
REM 依赖安装函数
REM ============================================================

:install_dependencies
echo.
call :log "安装项目依赖..."

cd /d "%PROJECT_PATH%"

if not exist "node_modules" (
    call :log "node_modules 不存在，正在安装..."
    call pnpm install --frozen-lockfile
    if %ERRORLEVEL% NEQ 0 (
        call :log "使用备选方式安装..."
        call pnpm install
    )
) else (
    call :log "node_modules 已存在，检查更新..."
    call pnpm install
)

if %ERRORLEVEL% NEQ 0 (
    call :error "依赖安装失败"
    exit /b 1
)

call :success "依赖安装完成"
exit /b 0

REM ============================================================
REM 数据库迁移函数
REM ============================================================

:migrate_database
echo.
call :log "执行数据库迁移..."

cd /d "%PROJECT_PATH%"

call pnpm db:push
if %ERRORLEVEL% NEQ 0 (
    call :error "数据库迁移失败"
    exit /b 1
)

call :success "数据库迁移完成"
exit /b 0

REM ============================================================
REM 构建函数
REM ============================================================

:build_project
echo.
call :log "构建项目..."

cd /d "%PROJECT_PATH%"

call pnpm build
if %ERRORLEVEL% NEQ 0 (
    call :error "项目构建失败"
    exit /b 1
)

call :success "项目构建完成"
exit /b 0

REM ============================================================
REM 启动函数
REM ============================================================

:start_dev_server
echo.
call :log "启动开发服务器..."

cd /d "%PROJECT_PATH%"

call :check_port_availability 3000 "后端"
if %ERRORLEVEL% NEQ 0 exit /b 1

call :check_port_availability 5173 "前端"
if %ERRORLEVEL% NEQ 0 exit /b 1

call :success "所有端口可用"
call :log "启动应用..."
echo.

call pnpm dev
exit /b %ERRORLEVEL%

:start_prod_server
echo.
call :log "启动生产服务器..."

cd /d "%PROJECT_PATH%"

call :check_port_availability 3000 "应用"
if %ERRORLEVEL% NEQ 0 exit /b 1

call :success "端口可用"
call :log "启动应用..."
echo.

set NODE_ENV=production
call pnpm start
exit /b %ERRORLEVEL%

REM ============================================================
REM 打印摘要函数
REM ============================================================

:print_summary
echo.
echo %GREEN%================================%NC%
echo %GREEN%教学辅助系统 - 部署成功%NC%
echo %GREEN%================================%NC%
echo.

if "%DEPLOY_MODE%"=="dev" (
    echo 📍 前端地址: http://localhost:5173
    echo 📍 后端地址: http://localhost:3000
    echo 📍 API 地址: http://localhost:3000/api/trpc
) else (
    echo 📍 应用地址: http://localhost:3000
    echo 📍 API 地址: http://localhost:3000/api/trpc
)

echo.
echo 📋 日志文件: %LOG_FILE%
echo.
echo 🛑 停止应用: 按 Ctrl+C
echo.
exit /b 0

REM ============================================================
REM 主程序
REM ============================================================

:main
REM 初始化日志
if not exist "%LOG_FILE%" (
    echo 部署日志 - %date% %time% > "%LOG_FILE%"
)

echo.
call :log "================================"
call :log "教学辅助系统 - 自动化部署脚本"
call :log "================================"
call :log "部署模式: %DEPLOY_MODE%"
call :log "项目路径: %PROJECT_PATH%"
call :log ""

REM 执行部署步骤
call :check_prerequisites
if %ERRORLEVEL% NEQ 0 exit /b 1

call :check_project_structure
if %ERRORLEVEL% NEQ 0 exit /b 1

call :setup_env_file
if %ERRORLEVEL% NEQ 0 exit /b 1

call :install_dependencies
if %ERRORLEVEL% NEQ 0 exit /b 1

call :migrate_database
if %ERRORLEVEL% NEQ 0 exit /b 1

if "%DEPLOY_MODE%"=="prod" (
    call :build_project
    if %ERRORLEVEL% NEQ 0 exit /b 1
)

REM 启动应用
echo.
call :log "启动应用..."
echo.

if "%DEPLOY_MODE%"=="dev" (
    call :start_dev_server
) else (
    call :start_prod_server
)

exit /b %ERRORLEVEL%

REM 执行主程序
call :main %*
