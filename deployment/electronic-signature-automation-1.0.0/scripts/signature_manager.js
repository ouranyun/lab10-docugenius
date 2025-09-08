const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');

class SignatureManager {
  constructor(options = {}) {
    // 配置选项
    this.options = {
      maxRetries: 3,
      retryDelay: 2000,
      logLevel: 'info',
      headless: false,
      timeout: 30000,
      ...options
    };
    
    // 模块实例
    this.documentParser = null;
    this.fileManager = null;
    this.userManager = null;
    this.stampPositioner = null;
    this.stampAutomation = null;
    this.errorHandler = null;
    
    // 状态管理
    this.state = {
      currentStep: 'idle',
      progress: 0,
      errors: [],
      warnings: [],
      startTime: null,
      endTime: null
    };
    
    // 日志配置
    this.logFile = path.join(__dirname, '..', 'logs', 'signature_manager.log');
    this._ensureLogDirectorySync();
    
    this.log('SignatureManager initialized', 'info');
  }
  
  /**
   * 确保日志目录存在（同步版本，用于构造函数）
   */
  _ensureLogDirectorySync() {
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  /**
   * 确保日志目录存在（异步版本）
   */
  async ensureLogDirectory() {
    const logDir = path.dirname(this.logFile);
    try {
      await fsp.access(logDir);
    } catch (error) {
      await fsp.mkdir(logDir, { recursive: true });
    }
  }
  
  /**
   * 记录日志
   */
  log(message, level = 'info') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    
    // 控制台输出
    if (level === 'error') {
      console.error(logMessage);
    } else if (level === 'warn') {
      console.warn(logMessage);
    } else if (this.options.logLevel === 'debug' || level === 'info') {
      console.log(logMessage);
    }
    
    // 文件日志
    fs.appendFileSync(this.logFile, logMessage + '\n', 'utf8');
  }
  
  /**
   * 更新状态
   */
  updateState(newState) {
    this.state = { ...this.state, ...newState };
    this.log(`State updated: ${JSON.stringify(newState)}`, 'debug');
  }
  
  /**
   * 延迟函数
   */
  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  /**
   * 初始化模块
   */
  async initializeModules() {
    try {
      this.updateState({ currentStep: 'initializing' });
      
      // 导入所有模块
      const { DocumentParser } = require('./document_parser');
      const StampPositioner = require('./stamp_positioner');
      const StampAutomation = require('./stamp_automation');
      const FileManager = require('./file_manager');
      const UserManager = require('./user_manager');
      
      // 初始化模块实例
      this.documentParser = new DocumentParser();
      this.stampPositioner = new StampPositioner();
      this.stampAutomation = new StampAutomation();
      this.fileManager = new FileManager({ logger: this.log.bind(this) });
      this.userManager = new UserManager({ logger: this.log.bind(this) });
      
      // 错误处理器（保持原有实现）
      this.errorHandler = {
        handleError: (error, context = {}) => {
          const errorInfo = {
            timestamp: new Date().toISOString(),
            message: error.message,
            stack: error.stack,
            context
          };
          
          this.log('INFO', JSON.stringify(errorInfo));
          
          // 根据错误类型决定是否重试
          if (error.message.includes('网络') || error.message.includes('超时')) {
            return { shouldRetry: true, delay: 5000 };
          }
          return { shouldRetry: false };
        }
      };
      
      this.log('INFO', '所有模块初始化完成');
      this.updateState({ currentStep: 'ready' });
      
    } catch (error) {
      this.log('ERROR', `模块初始化失败: ${error.message}`);
      throw new Error(`模块初始化失败: ${error.message}`);
    }
  }
  
  /**
   * 执行完整签章流程
   */
  async executeSignatureProcess(documentPath, processOptions = {}) {
    const startTime = Date.now();
    this.updateState({ 
      currentStep: 'starting',
      startTime: new Date().toISOString(),
      progress: 0
    });
    
    try {
      // 初始化模块
      await this.initializeModules();
      
      // 1. 验证文件
      this.updateState({ currentStep: 'validating_file', progress: 10 });
      const validationResult = await this.validateDocument(documentPath);
      if (!validationResult.isValid) {
        throw new Error(`文件验证失败: ${validationResult.error || '未知错误'}`);
      }
      
      // 2. 解析文档
      this.updateState({ currentStep: 'parsing_document', progress: 30 });
      const attendees = await this.parseDocument(documentPath);
      if (!attendees || attendees.length === 0) {
        throw new Error('未找到参会人员信息');
      }
      
      // 3. 用户确认选择
      this.updateState({ currentStep: 'user_selection', progress: 50 });
      const selectedAttendees = await this.userManager.selectAttendees(attendees);
      
      // 4. 计算签章位置
      this.updateState({ currentStep: 'calculating_positions', progress: 70 });
      const stampPositions = await this.calculateStampPositions(selectedAttendees);
      
      // 5. 执行自动化
      this.updateState({ currentStep: 'executing_automation', progress: 90 });
      const automationResult = await this.executeAutomation(stampPositions, processOptions);
      
      // 完成
      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      this.updateState({
        currentStep: 'completed',
        progress: 100,
        endTime: new Date().toISOString(),
        duration: `${duration}s`
      });
      
      this.log(`✅ 签章流程完成! 耗时: ${duration}秒`, 'info');
      
      return {
        success: true,
        duration: `${duration}s`,
        attendees: selectedAttendees,
        stampCount: stampPositions.length,
        automationResult
      };
      
    } catch (error) {
      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      this.updateState({
        currentStep: 'failed',
        progress: 0,
        endTime: new Date().toISOString(),
        duration: `${duration}s`
      });
      
      // 处理错误
      const handleResult = await this.errorHandler.handleError(error, {
        step: this.state.currentStep,
        documentPath
      });
      
      this.log(`❌ 签章流程失败! 耗时: ${duration}秒`, 'error');
      
      throw new Error(`签章流程执行失败: ${error.message}`);
    }
  }
  
  /**
   * 验证文档文件
   */
  async validateDocument(filePath) {
    try {
      this.log(`Validating document: ${filePath}`, 'info');
      
      const validationResult = await this.fileManager.validateFile(filePath);
      
      if (!validationResult.isValid) {
        this.log(`Document validation failed: ${validationResult.error}`, 'warn');
        return validationResult;
      }
      
      this.log(`Document validation passed: ${filePath}`, 'info');
      return validationResult;
      
    } catch (error) {
      this.log(`Document validation error: ${error.message}`, 'error');
      return { isValid: false, error: error.message };
    }
  }
  
  /**
   * 解析文档内容
   */
  async parseDocument(filePath) {
    try {
      this.log(`Parsing document: ${filePath}`, 'info');
      
      const attendees = await this.documentParser.parseAttendeesFromFile(filePath);
      
      this.log(`Parsed ${attendees.length} attendees from document`, 'info');
      return attendees;
      
    } catch (error) {
      this.log(`Document parsing error: ${error.message}`, 'error');
      throw new Error(`文档解析失败: ${error.message}`);
    }
  }
  
  /**
   * 计算签章位置
   */
  async calculateStampPositions(attendees) {
    try {
      this.log(`Calculating stamp positions for ${attendees.length} attendees`, 'info');
      
      const positions = this.stampPositioner.calculateStampPositions(attendees);
      
      this.log(`Calculated ${positions.length} stamp positions`, 'info');
      return positions;
      
    } catch (error) {
      this.log(`Stamp position calculation error: ${error.message}`, 'error');
      throw new Error(`签章位置计算失败: ${error.message}`);
    }
  }
  
  /**
   * 执行自动化操作
   */
  async executeAutomation(stampPositions, options = {}) {
    try {
      this.log(`Executing automation for ${stampPositions.length} stamps`, 'info');
      
      // 创建配置对象
      const config = {
        metadata: {
          generatedAt: new Date().toISOString(),
          totalStamps: stampPositions.length
        },
        stamps: stampPositions
      };
      
      // 创建临时配置文件
      const configDir = path.join(__dirname, '..', 'config');
      if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir, { recursive: true });
      }
      
      const configPath = path.join(configDir, 'temp_stamp_config.json');
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
      
      this.log(`临时配置文件已创建: ${configPath}`, 'info');
      
      // 执行自动化
      const result = await this.stampAutomation.runAutomation(
        options.testUrl || 'http://portal.cqmc.com/sigil-web/view/desktop/005',
        configPath
      );
      
      this.log('Automation execution completed', 'info');
      return result;
      
    } catch (error) {
      this.log(`Automation execution error: ${error.message}`, 'error');
      throw new Error(`自动化执行失败: ${error.message}`);
    }
  }
  
  /**
   * 获取当前状态
   */
  getState() {
    return { ...this.state };
  }
  
  /**
   * 获取错误信息
   */
  getErrors() {
    return [...this.state.errors];
  }
  
  /**
   * 清空状态
   */
  clearState() {
    this.state = {
      currentStep: 'idle',
      progress: 0,
      errors: [],
      warnings: [],
      startTime: null,
      endTime: null
    };
    this.log('State cleared', 'info');
  }
}

module.exports = SignatureManager;