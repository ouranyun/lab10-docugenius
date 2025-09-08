#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

// 导入模块
const FileManager = require('./file_manager');
const UserManager = require('./user_manager');

class ModuleTest {
  constructor() {
    this.fileManager = new FileManager();
    this.userManager = new UserManager();
    this.testResults = [];
  }

  /**
   * 运行所有测试
   */
  async runAllTests() {
    console.log(chalk.blue('🧪 开始模块功能测试...\n'));
    
    try {
      // 文件管理器测试
      await this.testFileManager();
      
      // 用户管理器测试
      await this.testUserManager();
      
      // 显示测试结果
      this.displayResults();
      
    } catch (error) {
      console.error(chalk.red('❌ 测试执行失败:'), error.message);
      process.exit(1);
    }
  }

  /**
   * 测试文件管理器
   */
  async testFileManager() {
    console.log(chalk.cyan('📁 测试文件管理器...'));
    
    const testDir = './test_data';
    const testFile = path.join(testDir, 'test.txt');
    const testContent = '这是一个测试文件内容';
    
    try {
      // 1. 创建测试目录和文件
      await this.fileManager.ensureDirectory(testDir);
      await this.fileManager.writeFile(testFile, testContent);
      this.recordTest('创建测试文件', true, '文件创建成功');
      
      // 2. 验证文件
      const validation = await this.fileManager.validateFile(testFile);
      if (validation.isValid) {
        this.recordTest('文件验证', true, '文件验证通过');
      } else {
        this.recordTest('文件验证', false, `验证失败: ${validation.error}`);
      }
      
      // 3. 获取文件信息
      const fileInfo = await this.fileManager.getFileInfo(testFile);
      if (fileInfo && fileInfo.name === 'test.txt') {
        this.recordTest('获取文件信息', true, '文件信息获取成功');
      } else {
        this.recordTest('获取文件信息', false, '文件信息获取失败');
      }
      
      // 4. 读取文件内容
      const content = await this.fileManager.readFile(testFile);
      if (content === testContent) {
        this.recordTest('读取文件内容', true, '文件内容读取成功');
      } else {
        this.recordTest('读取文件内容', false, '文件内容读取失败');
      }
      
      // 5. 检查文件是否存在
      const exists = await this.fileManager.fileExists(testFile);
      if (exists) {
        this.recordTest('检查文件存在', true, '文件存在检查成功');
      } else {
        this.recordTest('检查文件存在', false, '文件存在检查失败');
      }
      
      // 6. 测试文件不存在的情况
      const notExists = await this.fileManager.fileExists('./nonexistent.txt');
      if (!notExists) {
        this.recordTest('检查文件不存在', true, '文件不存在检查成功');
      } else {
        this.recordTest('检查文件不存在', false, '文件不存在检查失败');
      }
      
      // 7. 测试文件大小限制
      const largeFileTest = await this.fileManager.validateFile(testFile);
      if (largeFileTest.isValid) {
        this.recordTest('文件大小验证', true, '文件大小验证通过');
      } else {
        this.recordTest('文件大小验证', false, `文件大小验证失败: ${largeFileTest.error}`);
      }
      
      // 清理测试文件
      await this.fileManager.deleteFile(testFile);
      await fs.promises.rmdir(testDir);
      
    } catch (error) {
      this.recordTest('文件管理器测试', false, `测试失败: ${error.message}`);
    }
  }

  /**
   * 测试用户管理器
   */
  async testUserManager() {
    console.log(chalk.cyan('👥 测试用户管理器...'));
    
    try {
      // 1. 获取当前用户信息
      const currentUser = this.userManager.getCurrentUser();
      if (currentUser && currentUser.id === 'system') {
        this.recordTest('获取当前用户', true, '当前用户信息获取成功');
      } else {
        this.recordTest('获取当前用户', false, '当前用户信息获取失败');
      }
      
      // 2. 检查权限
      const hasPermission = this.userManager.hasPermission('admin');
      if (hasPermission) {
        this.recordTest('权限检查', true, '权限检查成功');
      } else {
        this.recordTest('权限检查', false, '权限检查失败');
      }
      
      // 3. 测试参会人员选择（模拟数据）
      const testAttendees = [
        { department: '信息安全部', name: '陈涛' },
        { department: '信息安全部', name: '刘鹏' },
        { department: '网络管理中心', name: '代剑兵' },
        { department: '网络管理中心', name: '张良斌' }
      ];
      
      // 设置非交互模式
      this.userManager.options.interactive = false;
      
      const selected = await this.userManager.selectAttendees(testAttendees);
      if (selected.length === testAttendees.length) {
        this.recordTest('选择参会人员', true, '参会人员选择成功');
      } else {
        this.recordTest('选择参会人员', false, '参会人员选择失败');
      }
      
      // 4. 测试角色管理
      this.userManager.addUserRole('editor');
      const hasEditorRole = this.userManager.hasRole('editor');
      if (hasEditorRole) {
        this.recordTest('添加用户角色', true, '用户角色添加成功');
      } else {
        this.recordTest('添加用户角色', false, '用户角色添加失败');
      }
      
      this.userManager.removeUserRole('editor');
      const noEditorRole = !this.userManager.hasRole('editor');
      if (noEditorRole) {
        this.recordTest('移除用户角色', true, '用户角色移除成功');
      } else {
        this.recordTest('移除用户角色', false, '用户角色移除失败');
      }
      
      // 5. 测试确认操作
      const confirmed = await this.userManager.confirmAction('确认执行此操作？');
      if (confirmed) {
        this.recordTest('确认操作', true, '操作确认成功');
      } else {
        this.recordTest('确认操作', false, '操作确认失败');
      }
      
    } catch (error) {
      this.recordTest('用户管理器测试', false, `测试失败: ${error.message}`);
    } finally {
      // 关闭读取接口
      this.userManager.close();
    }
  }

  /**
   * 记录测试结果
   */
  recordTest(name, success, message) {
    this.testResults.push({
      name,
      success,
      message,
      timestamp: new Date().toISOString()
    });
    
    const status = success ? chalk.green('✅') : chalk.red('❌');
    console.log(`  ${status} ${name}: ${message}`);
  }

  /**
   * 显示测试结果
   */
  displayResults() {
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.success).length;
    const failed = total - passed;
    
    console.log(chalk.blue('\n📊 测试结果汇总:'));
    console.log(chalk.blue('='.repeat(50)));
    console.log(`总测试数: ${total}`);
    console.log(`通过: ${chalk.green(passed)}`);
    console.log(`失败: ${failed > 0 ? chalk.red(failed) : chalk.green(failed)}`);
    console.log(`通过率: ${chalk.blue(((passed / total) * 100).toFixed(1))}%`);
    
    if (failed === 0) {
      console.log(chalk.green('\n🎉 所有测试通过! 模块功能正常。'));
    } else {
      console.log(chalk.red('\n❌ 存在测试失败，请检查模块实现。'));
      
      // 显示失败的测试
      const failedTests = this.testResults.filter(r => !r.success);
      console.log(chalk.yellow('\n失败的测试:'));
      failedTests.forEach(test => {
        console.log(chalk.red(`  ❌ ${test.name}: ${test.message}`));
      });
    }
  }
}

// 主执行逻辑
if (require.main === module) {
  const test = new ModuleTest();
  test.runAllTests().catch(error => {
    console.error(chalk.red('❌ 测试执行失败:'), error.message);
    process.exit(1);
  });
}

module.exports = ModuleTest;