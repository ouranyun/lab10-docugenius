# 电子签章自动化测试 - 架构设计文档

## 1. 整体架构图

```mermaid
graph TB
    subgraph "用户交互层"
        UI[交互式控制台]
    end
    
    subgraph "业务逻辑层"
        CM[签章管理器]
        FM[文件管理器]
        UM[用户管理器]
        EM[错误处理器]
    end
    
    subgraph "数据访问层"
        DP[文档解析器]
        BR[浏览器控制器]
        FS[文件系统]
    end
    
    subgraph "基础设施层"
        PW[Playwright引擎]
        LOG[日志系统]
        CFG[配置管理]
    end
    
    UI --> CM
    UI --> FM
    UI --> UM
    
    CM --> DP
    CM --> BR
    CM --> EM
    
    FM --> FS
    FM --> DP
    
    UM --> DP
    
    EM --> LOG
    
    BR --> PW
    LOG --> FS
    CFG --> FS
```

## 2. 分层设计和核心组件

### 2.1 用户交互层
- **交互式控制台 (UI)**: 提供命令行交互界面，支持签章方式选择、人员顺序输入等

### 2.2 业务逻辑层
- **签章管理器 (CM)**: 核心业务流程控制，协调各模块完成签章任务
- **文件管理器 (FM)**: 处理文件上传、格式验证、大小检查
- **用户管理器 (UM)**: 处理参会人员识别、选择、顺序设置
- **错误处理器 (EM)**: 实现重试机制和错误处理策略

### 2.3 数据访问层
- **文档解析器 (DP)**: 解析签章纪要文档，提取参会人员信息
- **浏览器控制器 (BR)**: 封装Playwright浏览器操作，提供稳定可靠的浏览器控制
- **文件系统 (FS)**: 文件读写操作封装

### 2.4 基础设施层
- **Playwright引擎 (PW)**: 底层浏览器自动化框架
- **日志系统 (LOG)**: 记录操作日志和错误信息
- **配置管理 (CFG)**: 管理脚本配置和参数

## 3. 模块依赖关系图

```mermaid
graph LR
    PW --> BR
    BR --> CM
    FS --> FM
    FS --> LOG
    DP --> UM
    DP --> FM
    UM --> CM
    FM --> CM
    EM --> CM
    LOG --> EM
    CFG --> FS
    CFG --> BR
```

## 4. 接口契约定义

### 4.1 签章管理器接口
```javascript
class SignManager {
  // 初始化签章流程
  async initialize()
  
  // 执行签章流程
  async executeSignProcess(filePath, signType, signOrder)
  
  // 处理签章结果
  async handleSignResult(result)
}
```

### 4.2 文件管理器接口
```javascript
class FileManager {
  // 验证文件格式和大小
  async validateFile(filePath)
  
  // 上传文件到签章系统
  async uploadFile(filePath)
  
  // 支持的文件格式列表
  getSupportedFormats()
}
```

### 4.3 用户管理器接口
```javascript
class UserManager {
  // 从文档解析参会人员
  async parseAttendeesFromDocument(docPath)
  
  // 显示人员选择界面
  async showUserSelection(users)
  
  // 处理顺序输入
  async processSignOrder(input, users)
}
```

### 4.4 错误处理器接口
```javascript
class ErrorHandler {
  // 带重试的执行
  async executeWithRetry(operation, maxRetries = 5, delay = 5000)
  
  // 记录错误日志
  async logError(error, context)
  
  // 处理最终失败
  async handleFinalFailure(error)
}
```

## 5. 数据流向图

```mermaid
sequenceDiagram
    participant User
    participant Console
    participant SignManager
    participant FileManager
    participant UserManager
    participant BrowserCtrl
    participant ErrorHandler
    
    User->>Console: 选择文件
    Console->>FileManager: validateFile()
    FileManager-->>Console: 验证结果
    
    User->>Console: 选择签章方式
    Console->>UserManager: showUserSelection()
    UserManager-->>Console: 人员列表
    
    User->>Console: 输入顺序(可选)
    Console->>UserManager: processSignOrder()
    UserManager-->>Console: 顺序数组
    
    Console->>SignManager: executeSignProcess()
    SignManager->>ErrorHandler: executeWithRetry()
    ErrorHandler->>BrowserCtrl: 执行浏览器操作
    BrowserCtrl-->>ErrorHandler: 操作结果
    ErrorHandler-->>SignManager: 最终结果
    SignManager-->>Console: 签章结果
```

## 6. 异常处理策略

### 6.1 重试机制
- **重试次数**: 5次
- **重试间隔**: 5秒
- **重试错误类型**: 网络错误、超时、系统繁忙、元素未找到等

### 6.2 错误分类处理
```javascript
// 可重试错误
const retryableErrors = [
  'net::ERR_INTERNET_DISCONNECTED',
  'TimeoutError', 
  'ElementNotVisibleError',
  'NetworkError'
];

// 不可重试错误
const nonRetryableErrors = [
  'InvalidFileFormatError',
  'FileTooLargeError',
  'InvalidSignOrderError'
];
```

### 6.3 最终失败处理
- 记录详细错误日志到文件
- 抛出清晰的异常信息
- 提供手动处理建议
- 保持浏览器状态供人工干预

## 7. 技术约束

- **浏览器**: Chrome with Playwright extension
- **文件格式**: .docx, .xlsx, .pptx, .pdf
- **文件大小**: ≤ 50MB
- **重试机制**: 5次重试，5秒间隔
- **日志记录**: 文件日志和终端输出

## 8. 集成方案

- 基于现有 Playwright MCP 脚本架构
- 复用浏览器连接和页面操作逻辑
- 扩展错误处理和重试机制
- 新增文档解析和用户管理功能
- 保持与现有测试文件的兼容性