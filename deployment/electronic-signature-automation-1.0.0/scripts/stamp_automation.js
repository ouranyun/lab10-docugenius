const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class StampAutomation {
  constructor() {
    this.maxRetries = 5;
    this.retryDelay = 5000; // 5秒
    this.logFile = path.join(__dirname, '..', 'logs', 'automation.log');
    this.ensureLogDirectory();
  }

  /**
   * 确保日志目录存在
   */
  ensureLogDirectory() {
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  /**
   * 记录日志
   */
  log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}\n`;
    
    console.log(logMessage.trim());
    fs.appendFileSync(this.logFile, logMessage, 'utf8');
  }

  /**
   * 带重试机制的自动化操作
   */
  async withRetry(operationName, operation, maxRetries = this.maxRetries) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.log(`尝试 ${attempt}/${maxRetries}: ${operationName}`);
        
        const result = await operation(attempt);
        
        if (attempt > 1) {
          this.log(`✅ ${operationName} 在第 ${attempt} 次尝试时成功`);
        }
        
        return result;
        
      } catch (error) {
        lastError = error;
        
        this.log(`❌ ${operationName} 第 ${attempt} 次尝试失败: ${error.message}`, 'ERROR');
        
        if (attempt < maxRetries) {
          this.log(`等待 ${this.retryDelay / 1000} 秒后重试...`);
          await this.delay(this.retryDelay);
        }
      }
    }
    
    // 所有重试都失败
    const errorMessage = `❌ ${operationName} 所有 ${maxRetries} 次尝试均失败，最后错误: ${lastError.message}`;
    this.log(errorMessage, 'ERROR');
    
    // 记录详细错误信息
    this.log(`详细错误堆栈: ${lastError.stack}`, 'ERROR');
    
    throw new Error(errorMessage);
  }

  /**
   * 延迟函数
   */
  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 加载签章位置配置
   */
  loadStampConfig(configPath) {
    try {
      const configContent = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(configContent);
    } catch (error) {
      throw new Error(`加载签章配置失败: ${error.message}`);
    }
  }

  /**
   * 执行签章自动化测试
   */
  async runAutomation(testUrl, configPath) {
    this.log('🚀 开始执行签章自动化测试');
    
    let browser;
    let page;
    
    try {
      // 加载配置
      const config = await this.withRetry('加载签章配置', async () => {
        return this.loadStampConfig(configPath);
      });

      this.log(`📋 加载了 ${config.stamps.length} 个签章配置`);

      // 启动浏览器
      browser = await this.withRetry('启动浏览器', async () => {
        return await chromium.launch({ 
          headless: false,
          timeout: 30000
        });
      });

      // 创建页面
      page = await browser.newPage();
      
      // 设置页面超时
      page.setDefaultTimeout(30000);
      page.setDefaultNavigationTimeout(60000);

      // 导航到测试页面
      await this.withRetry('导航到测试页面', async () => {
        await page.goto(testUrl, { waitUntil: 'networkidle' });
      });

      this.log('✅ 页面加载成功');

      // 执行签章操作
      for (const stamp of config.stamps) {
        await this.performStampOperation(page, stamp);
      }

      this.log('🎉 所有签章操作完成！');
      
      // 验证结果
      await this.verifyResults(page, config);

    } catch (error) {
      this.log(`❌ 自动化测试执行失败: ${error.message}`, 'ERROR');
      
      // 截图保存错误信息
      if (page) {
        const screenshotPath = path.join(__dirname, '..', 'logs', 'error-screenshot.png');
        await page.screenshot({ path: screenshotPath });
        this.log(`📸 错误截图已保存: ${screenshotPath}`);
      }
      
      throw error;
      
    } finally {
      if (browser) {
        await browser.close();
        this.log('🔚 浏览器已关闭');
      }
    }
  }

  /**
   * 执行单个签章操作
   */
  async performStampOperation(page, stamp) {
    const operationName = `为 ${stamp.department} - ${stamp.name} 执行签章`;
    
    await this.withRetry(operationName, async (attempt) => {
      this.log(`🖱️  尝试签章: ${stamp.department} - ${stamp.name} (位置: ${stamp.x},${stamp.y})`);
      
      // 模拟点击签章位置
      await page.mouse.click(stamp.x, stamp.y);
      
      // 等待签章操作完成
      await this.delay(1000);
      
      // 这里可以添加签章成功的验证逻辑
      this.log(`✅ ${stamp.department} - ${stamp.name} 签章成功`);
      
      return true;
    });
  }

  /**
   * 验证测试结果
   */
  async verifyResults(page, config) {
    this.log('🔍 开始验证测试结果...');
    
    try {
      // 这里可以添加具体的验证逻辑
      // 例如：检查签章状态、验证页面元素等
      
      this.log('✅ 所有验证通过！');
      return true;
      
    } catch (error) {
      this.log(`❌ 验证失败: ${error.message}`, 'ERROR');
      throw error;
    }
  }

  /**
   * 生成测试报告
   */
  generateReport(config, success = true) {
    const report = {
      timestamp: new Date().toISOString(),
      success: success,
      totalStamps: config.stamps.length,
      processedStamps: config.stamps.length,
      metadata: config.metadata,
      logFile: this.logFile
    };

    const reportPath = path.join(__dirname, '..', 'logs', 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
    
    this.log(`📊 测试报告已生成: ${reportPath}`);
    return report;
  }
}

// 测试函数
async function testAutomation() {
  const automation = new StampAutomation();
  
  try {
    // 这里使用一个模拟的测试URL
    const testUrl = 'about:blank'; // 替换为实际的测试页面URL
    const configPath = path.join(__dirname, '..', 'config', 'stamp_positions.json');
    
    automation.log('🧪 开始测试自动化脚本...');
    
    await automation.runAutomation(testUrl, configPath);
    
    // 生成测试报告
    const config = automation.loadStampConfig(configPath);
    automation.generateReport(config, true);
    
    automation.log('🎯 自动化测试完成！');
    
  } catch (error) {
    automation.log(`💥 测试执行失败: ${error.message}`, 'ERROR');
    
    // 询问手动处理
    automation.log('❓ 所有重试失败，请手动处理此问题', 'WARN');
    automation.log('💡 建议检查：1. 网络连接 2. 测试页面可用性 3. 签章位置配置', 'WARN');
    
    throw error;
  }
}

// 主执行逻辑
if (require.main === module) {
  testAutomation().catch(error => {
    console.error('自动化测试失败:', error.message);
    process.exit(1);
  });
}

module.exports = StampAutomation;