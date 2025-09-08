const readline = require('readline');
const chalk = require('chalk');

class UserManager {
  constructor(options = {}) {
    this.options = {
      interactive: true,
      defaultSelectAll: false,
      ...options
    };
    
    this.logger = options.logger || console;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    this.currentUser = {
      id: 'system',
      name: '系统用户',
      roles: ['admin']
    };
  }

  /**
   * 获取当前用户信息
   * @returns {object} 用户信息对象
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * 检查用户权限
   * @param {string} permission 权限名称
   * @returns {boolean} 是否有权限
   */
  hasPermission(permission) {
    // 系统用户默认拥有所有权限
    return this.currentUser.roles.includes('admin');
  }

  /**
   * 选择参会人员
   * @param {Array} attendees 参会人员列表
   * @returns {Promise<Array>} 选择的参会人员
   */
  async selectAttendees(attendees) {
    if (!this.options.interactive || this.options.defaultSelectAll) {
      this.logger.info(`自动选择所有 ${attendees.length} 名参会人员`);
      return attendees;
    }

    if (attendees.length === 0) {
      this.logger.warn('没有可选的参会人员');
      return [];
    }

    try {
      // 显示参会人员列表
      this.displayAttendeeList(attendees);

      // 获取用户选择
      const selectedIndices = await this.promptForSelection(attendees.length);

      if (selectedIndices.length === 0) {
        this.logger.info('用户取消了选择');
        return [];
      }

      // 根据选择索引获取参会人员
      const selectedAttendees = selectedIndices.map(index => attendees[index]);
      
      this.logger.info(`用户选择了 ${selectedAttendees.length} 名参会人员`);
      return selectedAttendees;

    } catch (error) {
      this.logger.error(`选择参会人员失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 显示参会人员列表
   * @param {Array} attendees 参会人员列表
   */
  displayAttendeeList(attendees) {
    console.log(chalk.blue('\n📋 参会人员列表:'));
    console.log(chalk.blue('='.repeat(50)));
    
    attendees.forEach((attendee, index) => {
      const number = chalk.green(`${index + 1}.`);
      const info = `${attendee.department} - ${attendee.name}`;
      console.log(`  ${number} ${info}`);
    });
    
    console.log(chalk.blue('='.repeat(50)));
    console.log(chalk.yellow('请输入要选择的人员编号（多个编号用逗号分隔，输入 all 选择全部，输入 cancel 取消）'));
  }

  /**
   * 提示用户选择
   * @param {number} maxIndex 最大索引号
   * @returns {Promise<number[]>} 选择的索引数组
   */
  promptForSelection(maxIndex) {
    return new Promise((resolve, reject) => {
      this.rl.question(chalk.cyan('请选择: '), (answer) => {
        try {
          const input = answer.trim().toLowerCase();
          
          if (input === 'cancel' || input === '') {
            resolve([]);
            return;
          }
          
          if (input === 'all') {
            // 返回所有索引
            resolve(Array.from({ length: maxIndex }, (_, i) => i));
            return;
          }
          
          // 解析逗号分隔的数字
          const indices = input.split(',')
            .map(num => num.trim())
            .filter(num => num !== '')
            .map(num => {
              const index = parseInt(num) - 1; // 转换为0-based索引
              if (isNaN(index) || index < 0 || index >= maxIndex) {
                throw new Error(`无效的选择: ${num}`);
              }
              return index;
            });
          
          // 去重
          const uniqueIndices = [...new Set(indices)];
          resolve(uniqueIndices);
          
        } catch (error) {
          console.log(chalk.red(`输入错误: ${error.message}`));
          console.log(chalk.yellow('请重新输入（格式: 1,3,5 或 all 或 cancel）'));
          // 递归调用直到获得有效输入
          this.promptForSelection(maxIndex).then(resolve).catch(reject);
        }
      });
    });
  }

  /**
   * 确认操作
   * @param {string} message 确认消息
   * @returns {Promise<boolean>} 用户是否确认
   */
  async confirmAction(message) {
    if (!this.options.interactive) {
      return true; // 非交互模式默认确认
    }

    return new Promise((resolve) => {
      this.rl.question(`${chalk.yellow(message)} (y/N): `, (answer) => {
        const confirmed = answer.trim().toLowerCase() === 'y';
        resolve(confirmed);
      });
    });
  }

  /**
   * 获取用户输入
   * @param {string} prompt 提示信息
   * @returns {Promise<string>} 用户输入
   */
  async getInput(prompt) {
    return new Promise((resolve) => {
      this.rl.question(chalk.cyan(prompt), (answer) => {
        resolve(answer.trim());
      });
    });
  }

  /**
   * 关闭读取接口
   */
  close() {
    if (this.rl) {
      this.rl.close();
    }
  }

  /**
   * 设置当前用户
   * @param {object} user 用户信息
   */
  setCurrentUser(user) {
    this.currentUser = { ...this.currentUser, ...user };
  }

  /**
   * 添加用户角色
   * @param {string} role 角色名称
   */
  addUserRole(role) {
    if (!this.currentUser.roles.includes(role)) {
      this.currentUser.roles.push(role);
    }
  }

  /**
   * 移除用户角色
   * @param {string} role 角色名称
   */
  removeUserRole(role) {
    this.currentUser.roles = this.currentUser.roles.filter(r => r !== role);
  }

  /**
   * 检查是否拥有特定角色
   * @param {string} role 角色名称
   * @returns {boolean} 是否拥有该角色
   */
  hasRole(role) {
    return this.currentUser.roles.includes(role);
  }
}

module.exports = UserManager;