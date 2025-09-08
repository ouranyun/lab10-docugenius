@echo off
chcp 65001 >nul
echo.
echo ================================================
echo             移企签标准签署流程启动器
echo ================================================
echo.

echo 📋 正在检查Node.js环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未检测到Node.js，请先安装Node.js
    pause
    exit /b 1
)

echo ✅ Node.js环境正常
echo.

echo 🚀 准备启动标准签署流程...
echo   文件: IT维保管理办法宣贯-20250902-xtj.docx
echo   签署人: 13人
echo   部门: 8个部门
echo   方式: 并行签章
echo.

set /p confirm="是否继续执行? (y/n): "
if /i "%confirm%" neq "y" (
    echo 操作已取消
    pause
    exit /b 0
)

echo.
echo ⏳ 正在启动签署流程...
node scripts/standard_sign_process.js

echo.
if errorlevel 1 (
    echo ❌ 签署流程执行失败
    echo 请检查错误信息并重试
) else (
    echo ✅ 签署流程执行成功
    echo 📋 签署详情:
    echo     - 文件: IT维保管理办法宣贯-20250902-xtj.docx  
    echo     - 签署人: 13人
    echo     - 部门: 8个部门
    echo     - 方式: 并行签章
    echo     - 状态: 已提交等待签署
)

echo.
echo 📖 相关文档:
echo    详细流程: docs\移企签签署工作流程指南.md
echo    快速指南: docs\移企签快速操作指南.md
echo.
pause