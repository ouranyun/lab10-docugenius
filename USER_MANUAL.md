# 电子签章自动化测试系统 - 用户手册

## 📖 系统概述

电子签章自动化测试系统是一个基于Playwright的自动化测试工具，专门用于模拟和执行电子文档签章操作。系统提供完整的签章流程自动化，包括文档解析、签章位置识别、自动化执行和结果验证。

### 🎯 主要功能
- ✅ **文档解析**: 自动解析会议纪要文档，提取参会人员信息
- ✅ **签章定位**: 智能识别文档中的签章位置坐标
- ✅ **自动化执行**: 使用Playwright自动执行签章点击操作
- ✅ **错误处理**: 完善的错误重试和恢复机制
- ✅ **性能监控**: 实时性能测量和瓶颈分析
- ✅ **报告生成**: 自动生成详细的测试执行报告

## 🚀 快速开始

### 环境要求
- **Node.js**: 版本 16.0.0 或更高
- **npm**: 版本 8.0.0 或更高
- **Chrome浏览器**: 最新版本

### 安装步骤

1. **克隆或下载项目**
   ```bash
   # 如果从Git仓库克隆
   git clone <repository-url>
   cd lab10-1
   
   # 或者直接使用现有项目目录
   cd f:\AI\study\lab10\lab10-1
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **安装Playwright浏览器**
   ```bash
   npx playwright install chrome
   ```

4. **验证安装**
   ```bash
   node scripts/cli.js status
   ```

### 基本使用

#### 1. 运行完整签章流程
```bash
# 使用默认配置运行
node scripts/cli.js run

# 指定文档路径运行
node scripts/cli.js run --document ./test_document.txt

# 无头模式运行（不显示浏览器界面）
node scripts/cli.js run --headless
```

#### 2. 检查系统状态
```bash
node scripts/cli.js status
```

#### 3. 运行功能测试
```bash
node scripts/cli.js test
```

#### 4. 查看帮助信息
```bash
node scripts/cli.js help
```

## 📋 命令详解

### `run` 命令 - 执行签章流程
```bash
node scripts/cli.js run [选项]
```

**选项:**
- `--document <路径>`: 指定要处理的文档文件路径
- `--headless`: 无头模式运行（不显示浏览器界面）
- `--url <URL>`: 指定目标网页URL
- `--retry <次数>`: 设置重试次数（默认: 5次）
- `--delay <毫秒>`: 设置重试延迟（默认: 5000毫秒）

**示例:**
```bash
# 使用默认文档运行
node scripts/cli.js run

# 指定文档文件运行
node scripts/cli.js run --document ./test_files/test_document.docx

# 无头模式运行指定URL
node scripts/cli.js run --url https://example.com --headless
```

### `status` 命令 - 系统状态检查
```bash
node scripts/cli.js status
```

检查项目所有核心模块的状态和配置完整性。

### `test` 命令 - 功能测试
```bash
node scripts/cli.js test
```

运行系统功能测试，验证所有模块正常工作。

### `help` 命令 - 帮助信息
```bash
node scripts/cli.js help
```

显示详细的命令使用说明和示例。

## 🗂️ 文件结构

```
lab10-1/
├── config/                 # 配置文件目录
│   ├── stamp_positions.json       # 签章位置配置
│   └── integration_test_positions.json  # 集成测试配置
├── docs/                   # 文档目录
│   ├── ACCEPTANCE_电子签章自动化测试.md  # 项目进度文档
│   ├── DESIGN_电子签章自动化测试.md     # 设计文档
│   ├── TASK_电子签章自动化测试.md      # 任务文档
│   └── USER_MANUAL.md            # 用户手册（本文档）
├── logs/                   # 日志目录
│   ├── automation.log            # 自动化执行日志
│   ├── performance_report.json   # 性能测试报告
│   └── test-report.json          # 测试报告
├── scripts/                # 脚本目录
│   ├── cli.js                   # 命令行接口主程序
│   ├── document_parser.js       # 文档解析器
│   ├── file_manager.js          # 文件管理器
│   ├── signature_manager.js     # 签章管理器
│   ├── stamp_automation.js      # 自动化执行脚本
│   ├── user_manager.js          # 用户管理器
│   ├── performance_test.js      # 性能测试脚本
│   └── integration_test.js      # 集成测试脚本
├── test_files/             # 测试文件目录
│   ├── test_document.docx       # Word测试文档
│   └── test_document.pdf        # PDF测试文档
├── package.json            # npm包配置
├── package-lock.json       # 依赖锁文件
├── deploy.config.js        # 部署配置文件
└── README.md               # 项目说明文档
```

## 🔧 配置说明

### 签章位置配置 (config/stamp_positions.json)
```json
{
  "stamps": [
    {"department": "信息安全部", "name": "陈涛", "x": 80, "y": 623},
    {"department": "信息安全部", "name": "刘鹏", "x": 240, "y": 623},
    // ... 更多签章位置
  ]
}
```

### 性能配置
系统默认配置：
- **重试次数**: 5次
- **重试间隔**: 5000毫秒（5秒）
- **超时时间**: 30000毫秒（30秒）
- **日志级别**: info

## 🐛 故障排除

### 常见问题

#### 1. 浏览器无法启动
**症状**: Playwright无法启动Chrome浏览器
**解决方案**:
```bash
# 重新安装Playwright浏览器
npx playwright install chrome

# 或者安装所有支持的浏览器
npx playwright install
```

#### 2. 模块导入错误
**症状**: "Cannot find module" 错误
**解决方案**:
```bash
# 重新安装依赖
npm install
```

#### 3. 权限问题
**症状**: 文件读写权限错误
**解决方案**:
- 确保对项目目录有读写权限
- 检查文件路径是否正确

#### 4. 网络连接问题
**症状**: 网页加载超时或失败
**解决方案**:
- 检查网络连接
- 增加超时时间：`--timeout 60000`

### 日志文件位置
- **自动化日志**: `logs/automation.log`
- **性能报告**: `logs/performance_report.json`
- **测试报告**: `logs/test-report.json`

## 📊 性能优化

### 当前性能指标
根据性能测试结果：
- **总体平均性能**: 5.31ms
- **文件读取**: 15.73ms（性能瓶颈）
- **用户信息获取**: 0.02ms
- **签名位置计算**: 2.43ms
- **完整流程**: 3.08ms

### 优化建议
1. **文件缓存**: 对重复读取的文件实现缓存机制
2. **异步处理**: 对IO密集型操作使用异步处理
3. **批量处理**: 支持批量处理多个文档
4. **内存优化**: 优化大文件处理的内存使用

## 🔒 安全注意事项

1. **API密钥**: 所有敏感信息应存储在环境变量中
2. **文件权限**: 确保配置文件有适当的访问权限
3. **网络安全**: 在使用外部URL时注意网络安全
4. **日志安全**: 日志文件中不应包含敏感信息

## 📞 技术支持

### 问题报告
如遇技术问题，请提供以下信息：
1. 错误信息和堆栈跟踪
2. 操作系统和Node.js版本
3. 执行的命令和参数
4. 相关的日志文件内容

### 联系方式
- **项目文档**: 查看 `docs/` 目录下的详细文档
- **问题追踪**: 通过项目仓库提交issue
- **技术支持**: 联系开发团队

## 📄 版本历史

### v1.0.0 (2025-09-04)
- ✅ 初始版本发布
- ✅ 完整的签章自动化流程
- ✅ 命令行控制台界面
- ✅ 性能测试和优化功能
- ✅ 详细的文档和用户手册

---

**最后更新**: 2025-09-04  
**版本**: 1.0.0  
**状态**: 生产就绪