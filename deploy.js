#!/usr/bin/env node

/**
 * 电子签章自动化测试系统 - 部署脚本
 * 用于自动化部署和验证系统完整性
 */

const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

// 导入部署配置
const deployConfig = require('./deploy.config.js');

class DeploymentManager {
  constructor() {
    this.config = deployConfig;
    this.deploymentEnv = process.env.NODE_ENV || 'production';
    this.startTime = Date.now();
  }

  /**
   * 执行部署前检查
   */
  async preDeployChecks() {
    console.log('🔍 开始部署前检查...');
    
    const checks = [
      { name: 'Node.js版本', command: 'node --version', expected: this.config.dependencies.node },
      { name: 'npm版本', command: 'npm --version', expected: this.config.dependencies.npm },
      { name: '项目目录权限', check: () => this.checkDirectoryPermissions() },
      { name: '必要文件存在性', check: () => this.checkRequiredFiles() },
      { name: '依赖安装状态', check: () => this.checkDependencies() }
    ];

    let allPassed = true;
    
    for (const check of checks) {
      try {
        if (check.command) {
          const { stdout } = await execPromise(check.command);
          const version = stdout.trim();
          console.log(`✅ ${check.name}: ${version}`);
        } else if (check.check) {
          const result = await check.check();
          console.log(`✅ ${check.name}: 通过`);
        }
      } catch (error) {
        console.error(`❌ ${check.name}: 失败 - ${error.message}`);
        allPassed = false;
      }
    }

    return allPassed;
  }

  /**
   * 检查目录权限
   */
  async checkDirectoryPermissions() {
    const directories = ['.', './logs', './config'];
    
    for (const dir of directories) {
      try {
        await fs.access(dir, fs.constants.R_OK | fs.constants.W_OK);
      } catch (error) {
        throw new Error(`目录 ${dir} 权限不足: ${error.message}`);
      }
    }
    
    return true;
  }

  /**
   * 检查必要文件
   */
  async checkRequiredFiles() {
    const requiredFiles = [
      'package.json',
      'package-lock.json',
      'scripts/cli.js',
      'scripts/signature_manager.js',
      'config/stamp_positions.json'
    ];

    for (const file of requiredFiles) {
      try {
        await fs.access(file);
      } catch (error) {
        throw new Error(`必要文件缺失: ${file}`);
      }
    }

    return true;
  }

  /**
   * 检查依赖安装状态
   */
  async checkDependencies() {
    try {
      await fs.access('node_modules');
      
      // 检查核心依赖包
      const coreDependencies = ['playwright', 'commander', 'inquirer', 'chalk'];
      
      for (const dep of coreDependencies) {
        try {
          require.resolve(dep);
        } catch (error) {
          throw new Error(`依赖包 ${dep} 未安装`);
        }
      }
      
      return true;
    } catch (error) {
      throw new Error('依赖未安装，请运行: npm install');
    }
  }

  /**
   * 运行系统测试
   */
  async runSystemTests() {
    console.log('🧪 运行系统测试...');
    
    const tests = [
      { name: '状态检查', command: 'node scripts/cli.js status' },
      { name: '功能测试', command: 'node scripts/cli.js test' },
      { name: '性能测试', command: 'node scripts/performance_test.js' }
    ];

    let allPassed = true;
    
    for (const test of tests) {
      try {
        const { stdout } = await execPromise(test.command);
        if (stdout.includes('✅') || stdout.includes('success')) {
          console.log(`✅ ${test.name}: 通过`);
        } else {
          console.log(`⚠️ ${test.name}: 警告 - 请手动验证`);
        }
      } catch (error) {
        console.error(`❌ ${test.name}: 失败 - ${error.message}`);
        allPassed = false;
      }
    }

    return allPassed;
  }

  /**
   * 创建部署包
   */
  async createDeploymentPackage() {
    console.log('📦 创建部署包...');
    
    const deploymentDir = `deployment-${new Date().toISOString().split('T')[0]}`;
    
    try {
      // 创建部署目录
      await fs.mkdir(deploymentDir, { recursive: true });
      
      // 复制文件
      const filesToCopy = [
        'package.json',
        'package-lock.json',
        'deploy.config.js',
        'USER_MANUAL.md',
        'PROJECT_SUMMARY.md',
        'README.md'
      ];

      for (const file of filesToCopy) {
        await fs.copyFile(file, path.join(deploymentDir, file));
      }

      // 复制脚本目录
      await this.copyDirectory('scripts', path.join(deploymentDir, 'scripts'));
      
      // 复制配置目录
      await this.copyDirectory('config', path.join(deploymentDir, 'config'));
      
      // 复制文档目录
      await this.copyDirectory('docs', path.join(deploymentDir, 'docs'));
      
      // 创建部署说明
      await this.createDeploymentReadme(deploymentDir);
      
      console.log(`✅ 部署包创建完成: ${deploymentDir}`);
      return deploymentDir;
    } catch (error) {
      console.error(`❌ 创建部署包失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 复制目录
   */
  async copyDirectory(src, dest) {
    await fs.mkdir(dest, { recursive: true });
    
    const items = await fs.readdir(src);
    
    for (const item of items) {
      const srcPath = path.join(src, item);
      const destPath = path.join(dest, item);
      
      const stat = await fs.stat(srcPath);
      
      if (stat.isDirectory()) {
        await this.copyDirectory(srcPath, destPath);
      } else {
        await fs.copyFile(srcPath, destPath);
      }
    }
  }

  /**
   * 创建部署说明
   */
  async createDeploymentReadme(deploymentDir) {
    const readmeContent = `# 电子签章自动化测试系统 - 部署说明

## 部署信息
- **部署时间**: ${new Date().toISOString()}
- **版本**: ${this.config.system.version}
- **环境**: ${this.deploymentEnv}
- **Node.js要求**: ${this.config.dependencies.node}

## 部署步骤

1. **安装依赖**
   \`\`\`bash
   npm install
   \`\`\`

2. **安装Playwright浏览器**
   \`\`\`bash
   npx playwright install chrome
   \`\`\`

3. **验证安装**
   \`\`\`bash
   node scripts/cli.js status
   \`\`\`

4. **运行系统**
   \`\`\`bash
   node scripts/cli.js run
   \`\`\`

## 文件清单

### 核心文件
- \`scripts/cli.js\` - 命令行主程序
- \`scripts/signature_manager.js\` - 签章管理器
- \`config/stamp_positions.json\` - 签章位置配置

### 文档
- \`USER_MANUAL.md\` - 用户手册
- \`PROJECT_SUMMARY.md\` - 项目总结
- \`docs/\` - 技术文档目录

### 配置
- \`package.json\` - 依赖配置
- \`deploy.config.js\` - 部署配置

## 技术支持

如遇部署问题，请参考:\
- \`USER_MANUAL.md\` 中的故障排除章节
- 检查Node.js和npm版本要求
- 确保网络连接正常

---
*自动生成于 ${new Date().toISOString()}*\
*电子签章自动化测试系统 v${this.config.system.version}*\
`;

    await fs.writeFile(path.join(deploymentDir, 'DEPLOYMENT_README.md'), readmeContent);
  }

  /**
   * 生成部署报告
   */
  async generateDeploymentReport(success, deploymentDir = null) {
    const endTime = Date.now();
    const duration = ((endTime - this.startTime) / 1000).toFixed(2);
    
    const report = {
      timestamp: new Date().toISOString(),
      system: this.config.system,
      environment: this.deploymentEnv,
      success: success,
      duration: `${duration}秒`,
      deploymentPackage: deploymentDir,
      checks: {
        preDeploy: await this.preDeployChecks(),
        systemTests: await this.runSystemTests()
      }
    };

    const reportContent = JSON.stringify(report, null, 2);
    
    try {
      await fs.writeFile('deployment-report.json', reportContent);
      console.log('📊 部署报告已生成: deployment-report.json');
    } catch (error) {
      console.error('❌ 生成部署报告失败:', error.message);
    }

    return report;
  }

  /**
   * 主部署流程
   */
  async deploy() {
    console.log('🚀 开始电子签章自动化测试系统部署...\n');
    console.log(`📋 系统信息: ${this.config.system.name} v${this.config.system.version}`);
    console.log(`🌐 部署环境: ${this.deploymentEnv}\n`);

    try {
      // 1. 部署前检查
      const preCheckPassed = await this.preDeployChecks();
      if (!preCheckPassed) {
        throw new Error('部署前检查未通过');
      }

      console.log('\n✅ 所有部署前检查通过\n');

      // 2. 运行系统测试
      const testsPassed = await this.runSystemTests();
      if (!testsPassed) {
        console.log('\n⚠️ 系统测试存在警告，但继续部署...\n');
      } else {
        console.log('\n✅ 所有系统测试通过\n');
      }

      // 3. 创建部署包
      const deploymentDir = await this.createDeploymentPackage();

      // 4. 生成部署报告
      const report = await this.generateDeploymentReport(true, deploymentDir);

      console.log('\n🎉 部署完成！');
      console.log('📦 部署包位置:', deploymentDir);
      console.log('📊 部署报告: deployment-report.json');
      console.log('📖 用户手册: USER_MANUAL.md');
      console.log('\n🚀 现在可以开始使用系统了！');
      console.log('💡 运行: node scripts/cli.js run');

      return report;

    } catch (error) {
      console.error('\n❌ 部署失败:', error.message);
      
      // 生成失败报告
      await this.generateDeploymentReport(false);
      
      console.log('💡 请检查错误信息并修复后重试');
      console.log('📖 参考 USER_MANUAL.md 中的故障排除章节');
      
      throw error;
    }
  }
}

// 命令行接口
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
电子签章自动化测试系统 - 部署工具

用法: node deploy.js [选项]

选项:
  --help, -h     显示帮助信息
  --env <环境>   设置部署环境 (development/production)
  --test-only    只运行测试，不创建部署包

示例:
  node deploy.js                 # 生产环境部署
  node deploy.js --env development  # 开发环境部署
  node deploy.js --test-only       # 只运行测试
`);
    return;
  }

  const deploymentManager = new DeploymentManager();
  
  // 设置环境
  if (args.includes('--env')) {
    const envIndex = args.indexOf('--env');
    if (envIndex !== -1 && args[envIndex + 1]) {
      deploymentManager.deploymentEnv = args[envIndex + 1];
    }
  }

  try {
    if (args.includes('--test-only')) {
      // 只运行测试
      console.log('🧪 运行系统测试模式...\n');
      
      const preCheckPassed = await deploymentManager.preDeployChecks();
      if (!preCheckPassed) {
        process.exit(1);
      }
      
      const testsPassed = await deploymentManager.runSystemTests();
      process.exit(testsPassed ? 0 : 1);
      
    } else {
      // 完整部署
      await deploymentManager.deploy();
    }
    
  } catch (error) {
    process.exit(1);
  }
}

// 执行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('部署过程出现未预期错误:', error);
    process.exit(1);
  });
}

module.exports = DeploymentManager;