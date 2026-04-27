@echo off
REM 教学辅助系统 - 生产环境启动脚本
REM 支持平台：Windows
REM 用途：一键启动生产环境（前后端集成）

setlocal enabledelayedexpansion

REM 设置代码页为 UTF-8
chcp 65001 >nul

REM 标题
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║   教学辅助系统 - 生产环境启动脚本                          ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM 1. 检查系统依赖
echo [%date% %time%] 第一步：检查系统依赖...

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ Node.js 未安装
    echo 请访问 https://nodejs.org 下载安装 Node.js v18 或更高版本
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✓ Node.js: %NODE_VERSION%

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ npm 未安装
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo ✓ npm: %NPM_VERSION%

REM 2. 检查/安装 pnpm
echo.
echo [%date% %time%] 第二步：检查/安装 pnpm...

where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠ pnpm 未安装，正在安装...
    call npm install -g pnpm
)
for /f "tokens=*" %%i in ('pnpm -v') do set PNPM_VERSION=%%i
echo ✓ pnpm: %PNPM_VERSION%

REM 3. 检查项目结构
echo.
echo [%date% %time%] 第三步：检查项目结构...

if not exist client (
    echo ✗ 目录 client 不存在
    pause
    exit /b 1
)
echo ✓ 目录 client 存在

if not exist server (
    echo ✗ 目录 server 不存在
    pause
    exit /b 1
)
echo ✓ 目录 server 存在

if not exist drizzle (
    echo ✗ 目录 drizzle 不存在
    pause
    exit /b 1
)
echo ✓ 目录 drizzle 存在

if not exist shared (
    echo ✗ 目录 shared 不存在
    pause
    exit /b 1
)
echo ✓ 目录 shared 存在

REM 4. 检查环境变量文件
echo.
echo [%date% %time%] 第四步：检查环境变量文件...

if not exist .env.local (
    echo ✗ .env.local 不存在
    echo 请创建 .env.local 文件并配置必需的环境变量
    echo 参考文件：deployment-scripts\.env.example
    pause
    exit /b 1
)
echo ✓ .env.local 已存在

REM 5. 安装依赖
echo.
echo [%date% %time%] 第五步：安装项目依赖...

if not exist node_modules (
    echo ⚠ node_modules 不存在，正在安装依赖...
    call pnpm install
    echo ✓ 依赖安装完成
) else (
    echo ✓ node_modules 已存在
)

REM 6. 构建项目
echo.
echo [%date% %time%] 第六步：构建项目...

if exist dist (
    echo ⚠ dist 目录已存在，正在清理...
    rmdir /s /q dist
)

echo 正在构建前端和后端...
call pnpm build
echo ✓ 项目构建完成

REM 7. 启动应用
echo.
echo [%date% %time%] 第七步：启动应用...
echo ✓ 应用正在启动...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                    应用已启动                              ║
echo ╠════════════════════════════════════════════════════════════╣
echo ║ 应用地址: http://localhost:3000                            ║
echo ║ API 地址: http://localhost:3000/api/trpc                   ║
echo ║                                                            ║
echo ║ 按 Ctrl+C 停止应用                                         ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set NODE_ENV=production
call pnpm start

pause
