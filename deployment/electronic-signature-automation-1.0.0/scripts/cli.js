#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs');
const inquirer = require('inquirer');

// 导入签名管理器
const SignatureManager = require('./signature_manager');

class ElectronicSignatureCLI {
  constructor() {
    this.program = new Command();
    this.signatureManager = null;
    this.setupProgram();
  }

  /**
   * 设置命令行程序
   */
  setupProgram() {
    this.program
      .name('electronic-signature')
      .description('电子签章自动化工具 - 自动处理会议纪要签章流程')
      .version('1.0.0');

    // 执行签章命令
    this.program
      .command('run')
      .description('执行完整的签章流程')
      .argument('<document>', '会议纪要文档路径')
      .option('-u, --url <url>', '签章系统URL', 'http://portal.cqmc.com/sigil-web/view/desktop/005')
      .option('-h, --headless', '无头模式运行', false)
      .option('-v, --verbose', '详细输出模式', false)
      .option('-l, --log-level <level>', '日志级别', 'info')
      .action(async (document, options) => {
        await this.executeSignatureProcess(document, options);
      });

    // 状态检查命令
    this.program
      .command('status')
      .description('检查系统状态和配置')
      .action(() => {
        this.checkSystemStatus();
      });

    // 测试命令
    this.program
      .command('test')
      .description('运行测试验证系统功能')
      .argument('[document]', '测试文档路径（可选）')
      .action(async (document) => {
        await this.runTests(document);
      });

    // 帮助命令
    this.program
      .command('help')
      .description('显示详细帮助信息')
      .action(() => {
        this.showDetailedHelp();
      });

    // 错误处理
    this.program.showHelpAfterError('(使用 --help 查看可用选项)');
  }

  /**
   * 初始化签名管理器
   */
  async initializeSignatureManager(options = {}) {
    if (!this.signatureManager) {
      this.signatureManager = new SignatureManager({
        headless: options.headless,
        logLevel: options.verbose ? 'debug' : options.logLevel,
        timeout: 60000
      });
    }
    return this.signatureManager;
  }

  /**
   * 执行签章流程
   */
  async executeSignatureProcess(documentPath, options) {
    try {
      console.log(chalk.blue('🚀 开始执行电子签章流程...'));
      
      // 验证文档路径
      const resolvedPath = path.resolve(documentPath);
      if (!fs.existsSync(resolvedPath)) {
        throw new Error(`文档不存在: ${resolvedPath}`);
      }

      console.log(chalk.green(`📄 文档: ${resolvedPath}`));
      console.log(chalk.green(`🌐 URL: ${options.url}`));
      if (options.headless) {
        console.log(chalk.yellow('👻 无头模式: 启用'));
      }

      // 初始化管理器
      const manager = await this.initializeSignatureManager(options);
      
      // 显示进度提示
      this.setupProgressMonitoring(manager);

      // 执行签章流程
      const result = await manager.executeSignatureProcess(resolvedPath, {
        testUrl: options.url
      });

      console.log(chalk.green('✅ 签章流程完成!'));
      console.log(chalk.blue(`⏱️  耗时: ${result.duration}`));
      console.log(chalk.blue(`👥 处理人员: ${result.attendees.length}人`));
      console.log(chalk.blue(`🖊️  签章数量: ${result.stampCount}个`));

      // 显示处理的人员列表
      if (result.attendees && result.attendees.length > 0) {
        console.log(chalk.cyan('\n📋 处理人员列表:'));
        result.attendees.forEach((attendee, index) => {
          console.log(chalk.cyan(`  ${index + 1}. ${attendee.department} - ${attendee.name}`));
        });
      }

    } catch (error) {
      this.handleError(error, '签章流程执行失败');
      process.exit(1);
    }
  }

  /**
   * 设置进度监控
   */
  setupProgressMonitoring(manager) {
    const steps = {
      'initializing': '初始化模块',
      'validating_file': '验证文档',
      'parsing_document': '解析内容',
      'user_selection': '选择人员',
      'calculating_positions': '计算位置',
      'executing_automation': '执行签章',
      'completed': '完成'
    };

    // 模拟进度显示（实际应该使用事件监听）
    const progressInterval = setInterval(() => {
      const state = manager.getState();
      if (state.currentStep && state.currentStep !== 'idle') {
        const stepName = steps[state.currentStep] || state.currentStep;
        const progressBar = this.createProgressBar(state.progress || 0);
        process.stdout.write(`\r${progressBar} ${stepName} (${state.progress || 0}%)`);
      }
      
      if (state.currentStep === 'completed' || state.currentStep === 'failed') {
        clearInterval(progressInterval);
        process.stdout.write('\n');
      }
    }, 500);
  }

  /**
   * 创建进度条
   */
  createProgressBar(percentage) {
    const width = 20;
    const filled = Math.round((percentage / 100) * width);
    const empty = width - filled;
    return chalk.green('[') + 
           chalk.green('='.repeat(filled)) + 
           chalk.gray('-'.repeat(empty)) + 
           chalk.green(']');
  }

  /**
   * 检查系统状态
   */
  async checkSystemStatus() {
    console.log(chalk.blue('🔍 检查系统状态...'));
    
    try {
      // 检查必要文件
      const requiredFiles = [
        './scripts/signature_manager.js',
        './scripts/document_parser.js',
        './scripts/stamp_automation.js',
        './scripts/stamp_positioner.js',
        './scripts/file_manager.js',
        './scripts/user_manager.js'
      ];

      let allFilesExist = true;
      requiredFiles.forEach(file => {
        if (fs.existsSync(file)) {
          console.log(chalk.green(`✅ ${file}`));
        } else {
          console.log(chalk.red(`❌ ${file} - 文件缺失`));
          allFilesExist = false;
        }
      });

      // 检查日志目录
      const logDir = './logs';
      if (fs.existsSync(logDir)) {
        console.log(chalk.green(`✅ 日志目录: ${logDir}`));
      } else {
        console.log(chalk.yellow(`⚠️  日志目录: ${logDir} - 将自动创建`));
      }

      // 检查配置目录
      const configDir = './config';
      if (fs.existsSync(configDir)) {
        console.log(chalk.green(`✅ 配置目录: ${configDir}`));
      } else {
        console.log(chalk.yellow(`⚠️  配置目录: ${configDir} - 将自动创建`));
      }

      if (allFilesExist) {
        console.log(chalk.green('\n🎉 系统状态正常，可以开始使用!'));
      } else {
        console.log(chalk.red('\n❌ 系统状态异常，请检查缺失的文件!'));
      }

    } catch (error) {
      this.handleError(error, '系统状态检查失败');
    }
  }

  /**
   * 运行测试
   */
  async runTests(testDocument) {
    console.log(chalk.blue('🧪 运行系统测试...'));
    
    try {
      const testPath = testDocument || './test_document.txt';
      const resolvedPath = path.resolve(testPath);
      
      if (!fs.existsSync(resolvedPath)) {
        console.log(chalk.yellow(`⚠️  测试文档不存在: ${resolvedPath}`));
        console.log(chalk.blue('使用内置测试流程...'));
        
        // 运行集成测试
        const { execSync } = require('child_process');
        execSync('node scripts/integration_test.js', { 
          stdio: 'inherit',
          cwd: path.join(__dirname, '..')
        });
        return;
      }

      console.log(chalk.green(`📄 使用测试文档: ${resolvedPath}`));
      
      // 使用签名管理器执行测试
      const manager = await this.initializeSignatureManager({ verbose: true });
      
      // 确保模块已初始化
      await manager.initializeModules();
      
      console.log(chalk.blue('\n1. 验证文档...'));
      const validation = await manager.validateDocument(resolvedPath);
      if (!validation.isValid) {
        throw new Error(`文档验证失败: ${validation.error}`);
      }
      console.log(chalk.green('✅ 文档验证通过'));

      console.log(chalk.blue('\n2. 解析文档...'));
      const attendees = await manager.parseDocument(resolvedPath);
      console.log(chalk.green(`✅ 解析成功: ${attendees.length}名参会人员`));

      console.log(chalk.blue('\n3. 计算签章位置...'));
      const positions = await manager.calculateStampPositions(attendees);
      console.log(chalk.green(`✅ 位置计算完成: ${positions.length}个签章位置`));

      console.log(chalk.green('\n🎉 所有测试通过! 系统功能正常。'));

    } catch (error) {
      this.handleError(error, '测试执行失败');
    }
  }

  /**
   * 显示详细帮助
   */
  showDetailedHelp() {
    console.log(chalk.blue('\n📖 电子签章自动化工具 - 详细帮助\n'));
    
    console.log(chalk.bold('可用命令:'));
    console.log('  run <document>     执行完整的签章流程');
    console.log('  status             检查系统状态和配置');
    console.log('  test [document]    运行测试验证系统功能');
    console.log('  help               显示此帮助信息');
    
    console.log(chalk.bold('\n示例用法:'));
    console.log(chalk.gray('  # 执行签章流程'));
    console.log('  electronic-signature run meeting_minutes.txt');
    
    console.log(chalk.gray('  # 使用自定义URL'));
    console.log('  electronic-signature run document.txt --url http://example.com/sign');
    
    console.log(chalk.gray('  # 无头模式运行'));
    console.log('  electronic-signature run document.txt --headless');
    
    console.log(chalk.gray('  # 详细输出模式'));
    console.log('  electronic-signature run document.txt --verbose');
    
    console.log(chalk.bold('\n文件要求:'));
    console.log('  • 支持文本文件格式 (.txt, .md)');
    console.log('  • 文件大小不超过10MB');
    console.log('  • 包含标准的参会人员格式');
    
    console.log(chalk.bold('\n日志文件:'));
    console.log('  • 日志位置: ./logs/signature_manager.log');
    console.log('  • 包含详细的操作记录和错误信息');
  }

  /**
   * 处理错误
   */
  handleError(error, context = '操作失败') {
    console.log(chalk.red(`\n❌ ${context}:`));
    console.log(chalk.red(`   ${error.message}`));
    
    if (error.stack && process.env.DEBUG) {
      console.log(chalk.gray('\n堆栈跟踪:'));
      console.log(chalk.gray(error.stack));
    }
    
    // 提供修复建议
    this.showErrorSuggestions(error);
  }

  /**
   * 显示错误修复建议
   */
  showErrorSuggestions(error) {
    const suggestions = {
      '文档不存在': '请检查文件路径是否正确',
      '文件验证失败': '请确保文件格式正确且大小不超过10MB',
      '未找到参会人员信息': '请检查文档格式是否符合要求',
      '网络': '请检查网络连接和URL是否正确',
      '超时': '尝试增加超时时间或检查系统响应'
    };

    for (const [keyword, suggestion] of Object.entries(suggestions)) {
      if (error.message.includes(keyword)) {
        console.log(chalk.yellow(`\n💡 建议: ${suggestion}`));
        break;
      }
    }

    console.log(chalk.blue('\n🛠️  如需更多帮助，请运行: electronic-signature help'));
  }

  /**
   * 启动CLI
   */
  async start() {
    try {
      await this.program.parseAsync(process.argv);
    } catch (error) {
      this.handleError(error, '命令行解析失败');
      process.exit(1);
    }
  }
}

// 主执行逻辑
if (require.main === module) {
  const cli = new ElectronicSignatureCLI();
  cli.start().catch(error => {
    console.error(chalk.red('❌ CLI启动失败:'), error.message);
    process.exit(1);
  });
}

module.exports = ElectronicSignatureCLI;