# 电子签章自动化测试系统 - 部署指南

## 系统概述
电子签章自动化测试系统是一个基于Playwright的自动化测试框架，专门用于电子文档签章功能的自动化测试。

## 部署要求
- Node.js 16.0.0 或更高版本
- npm 8.0.0 或更高版本
- 支持Playwright的浏览器环境

## 安装步骤

### 1. 解压部署包
```bash
tar -xzf electronic-signature-automation-1.0.0.tar.gz
cd electronic-signature-automation-1.0.0
```

### 2. 安装依赖
```bash
npm install
```

### 3. 安装Playwright浏览器
```bash
npx playwright install
```

### 4. 验证安装
```bash
npm test
```

## 使用说明

### 启动系统
```bash
npm start
```

### 运行测试
```bash
npm test
```

### 部署到生产环境
```bash
npm run deploy
```

## 目录结构
```
deployment/
├── config/           # 配置文件
├── scripts/          # 脚本文件
├── docs/            # 文档
├── test_files/      # 测试文件
├── logs/            # 日志目录
├── package.json     # 依赖配置
└── README.md        # 本文件
```

## 配置说明

### 主要配置文件
- `config/stamp_positions.json` - 签章位置配置
- `config/integration_test_positions.json` - 集成测试配置
- `config/temp_stamp_config.json` - 临时签章配置

## 故障排除

### 常见问题
1. **依赖安装失败**: 检查网络连接，使用国内镜像源
2. **浏览器安装失败**: 手动运行 `npx playwright install chromium`
3. **权限问题**: 确保对部署目录有读写权限

### 日志文件
- 系统日志: `logs/automation.log`
- 测试报告: `logs/test-report.json`
- 性能报告: `logs/performance_report.json`

## 技术支持
如有问题，请参考 `docs/USER_MANUAL.md` 用户手册或联系开发团队。

---
**版本**: 1.0.0  
**发布日期**: 2025/9/4
