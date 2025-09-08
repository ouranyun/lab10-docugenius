const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');

class FileManager {
  constructor(options = {}) {
    this.options = {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedExtensions: ['.txt', '.md'],
      ...options
    };
    
    this.logger = options.logger || console;
  }

  /**
   * 验证文件
   * @param {string} filePath 文件路径
   * @returns {Promise<{isValid: boolean, error?: string, fileInfo?: object}>}
   */
  async validateFile(filePath) {
    try {
      // 检查文件是否存在
      await fsp.access(filePath);
      
      // 获取文件信息
      const stats = await fsp.stat(filePath);
      
      // 验证文件大小
      if (stats.size > this.options.maxFileSize) {
        return {
          isValid: false,
          error: `文件大小超过限制 (${this.options.maxFileSize / 1024 / 1024}MB)`
        };
      }
      
      // 验证文件扩展名
      const ext = path.extname(filePath).toLowerCase();
      if (!this.options.allowedExtensions.includes(ext)) {
        return {
          isValid: false,
          error: `不支持的文件格式: ${ext}. 支持格式: ${this.options.allowedExtensions.join(', ')}`
        };
      }
      
      // 验证文件内容（基本文本文件验证）
      const content = await fsp.readFile(filePath, 'utf8');
      if (content.trim().length === 0) {
        return {
          isValid: false,
          error: '文件内容为空'
        };
      }
      
      return {
        isValid: true,
        fileInfo: await this.getFileInfo(filePath)
      };
      
    } catch (error) {
      if (error.code === 'ENOENT') {
        return {
          isValid: false,
          error: '文件不存在'
        };
      }
      
      return {
        isValid: false,
        error: error.message
      };
    }
  }

  /**
   * 获取文件详细信息
   * @param {string} filePath 文件路径
   * @returns {Promise<{name: string, size: number, modified: Date, path: string, extension: string}>}
   */
  async getFileInfo(filePath) {
    try {
      const stats = await fsp.stat(filePath);
      
      return {
        name: path.basename(filePath),
        size: stats.size,
        modified: stats.mtime,
        path: filePath,
        extension: path.extname(filePath).toLowerCase()
      };
    } catch (error) {
      throw new Error(`获取文件信息失败: ${error.message}`);
    }
  }

  /**
   * 读取文件内容
   * @param {string} filePath 文件路径
   * @param {string} encoding 编码格式，默认utf8
   * @returns {Promise<string>}
   */
  async readFile(filePath, encoding = 'utf8') {
    try {
      return await fsp.readFile(filePath, encoding);
    } catch (error) {
      throw new Error(`读取文件失败: ${error.message}`);
    }
  }

  /**
   * 检查文件是否存在
   * @param {string} filePath 文件路径
   * @returns {Promise<boolean>}
   */
  async fileExists(filePath) {
    try {
      await fsp.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 创建目录（如果不存在）
   * @param {string} dirPath 目录路径
   * @returns {Promise<void>}
   */
  async ensureDirectory(dirPath) {
    try {
      await fsp.mkdir(dirPath, { recursive: true });
    } catch (error) {
      throw new Error(`创建目录失败: ${error.message}`);
    }
  }

  /**
   * 写入文件
   * @param {string} filePath 文件路径
   * @param {string} content 文件内容
   * @param {string} encoding 编码格式，默认utf8
   * @returns {Promise<void>}
   */
  async writeFile(filePath, content, encoding = 'utf8') {
    try {
      await this.ensureDirectory(path.dirname(filePath));
      await fsp.writeFile(filePath, content, encoding);
    } catch (error) {
      throw new Error(`写入文件失败: ${error.message}`);
    }
  }

  /**
   * 删除文件
   * @param {string} filePath 文件路径
   * @returns {Promise<void>}
   */
  async deleteFile(filePath) {
    try {
      await fsp.unlink(filePath);
    } catch (error) {
      throw new Error(`删除文件失败: ${error.message}`);
    }
  }

  /**
   * 复制文件
   * @param {string} sourcePath 源文件路径
   * @param {string} targetPath 目标文件路径
   * @returns {Promise<void>}
   */
  async copyFile(sourcePath, targetPath) {
    try {
      await this.ensureDirectory(path.dirname(targetPath));
      await fsp.copyFile(sourcePath, targetPath);
    } catch (error) {
      throw new Error(`复制文件失败: ${error.message}`);
    }
  }

  /**
   * 移动文件
   * @param {string} sourcePath 源文件路径
   * @param {string} targetPath 目标文件路径
   * @returns {Promise<void>}
   */
  async moveFile(sourcePath, targetPath) {
    try {
      await this.ensureDirectory(path.dirname(targetPath));
      await fsp.rename(sourcePath, targetPath);
    } catch (error) {
      throw new Error(`移动文件失败: ${error.message}`);
    }
  }

  /**
   * 列出目录中的文件
   * @param {string} dirPath 目录路径
   * @param {string[]} extensions 过滤扩展名
   * @returns {Promise<string[]>}
   */
  async listFiles(dirPath, extensions = []) {
    try {
      const files = await fsp.readdir(dirPath);
      
      if (extensions.length === 0) {
        return files;
      }
      
      return files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return extensions.includes(ext);
      });
    } catch (error) {
      throw new Error(`列出文件失败: ${error.message}`);
    }
  }
}

module.exports = FileManager;