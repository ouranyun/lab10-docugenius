const fs = require('fs').promises;
const path = require('path');

class DocumentParser {
  constructor() {
    this.patterns = {
      // 匹配部门+姓名格式: "部门 姓名" 或 "部门     姓名"（更精确的匹配）
      departmentName: /^([\u4e00-\u9fa5a-zA-Z0-9]+[\u4e00-\u9fa5a-zA-Z0-9\s]{1,20}?)\s{2,}([\u4e00-\u9fa5]{2,4})$/gm,
      
      // 匹配带多个姓名的部门行: "部门名称 姓名1、姓名2、姓名3"
      departmentWithMultipleNames: /^([\u4e00-\u9fa5a-zA-Z0-9]+)\s+([\u4e00-\u9fa5]{2,4}(?:\s*[、,]\s*[\u4e00-\u9fa5]{2,4})+)$/gm,
      
      // 匹配参会人员区块（会议纪要中特定的格式）
      attendeesSection: /(?:参会人员|出席人员|参加人员)[:：]?\s*\n((?:.*\n){1,10}?)(?=\n\s*[（\(]|\n\s*[一二三四五六七八九十]、|$)/g
    };
    
    // 常见部门名称关键词（用于过滤）
    this.departmentKeywords = [
      '部', '室', '中心', '公司', '院', '所', '处', '科', '组', '团队'
    ];
    
    // 常见非人名关键词（用于过滤）
    this.nonNameKeywords = [
      '会议', '纪要', '讨论', '内容', '背景', '结论', '过程', '宣贯', '解读',
      '管理办法', '试行', '云视讯', '项目', '需求', '资产', '标准', '审核'
    ];
  }

  /**
   * 解析文档中的参会人员信息
   * @param {string} content 文档内容
   * @returns {Array} 参会人员列表，包含单位和姓名
   */
  async parseAttendees(content) {
    const attendees = [];
    
    // 首先尝试提取参会人员区块
    const sectionMatches = this._extractAttendeesSection(content);
    if (sectionMatches.length > 0) {
      attendees.push(...sectionMatches);
    }
    
    // 然后匹配部门+姓名格式
    const departmentMatches = this._extractDepartmentNames(content);
    attendees.push(...departmentMatches);
    
    // 最后匹配带多个姓名的部门行
    const multiNameMatches = this._extractDepartmentWithMultipleNames(content);
    attendees.push(...multiNameMatches);
    
    // 过滤和去重
    const filteredAttendees = this._filterValidAttendees(attendees);
    const uniqueAttendees = this._deduplicateAttendees(filteredAttendees);
    
    return uniqueAttendees;
  }

  /**
   * 从文件解析参会人员
   * @param {string} filePath 文件路径
   * @returns {Array} 参会人员列表
   */
  async parseAttendeesFromFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return await this.parseAttendees(content);
    } catch (error) {
      throw new Error(`读取文件失败: ${error.message}`);
    }
  }

  /**
   * 提取参会人员区块
   */
  _extractAttendeesSection(content) {
    const matches = [];
    let match;
    
    while ((match = this.patterns.attendeesSection.exec(content)) !== null) {
      const sectionContent = match[1];
      // 在区块内容中进一步提取部门+姓名
      const departmentMatches = this._extractDepartmentNames(sectionContent);
      matches.push(...departmentMatches);
    }
    
    return matches;
  }

  /**
   * 提取部门+姓名格式的内容
   */
  _extractDepartmentNames(content) {
    const matches = [];
    let match;
    
    while ((match = this.patterns.departmentName.exec(content)) !== null) {
      const department = match[1].trim();
      const name = match[2].trim();
      
      if (name && department && this._isValidAttendee(department, name)) {
        matches.push({ department, name });
      }
    }
    
    return matches;
  }

  /**
   * 提取带多个姓名的部门行
   */
  _extractDepartmentWithMultipleNames(content) {
    const matches = [];
    let match;
    
    while ((match = this.patterns.departmentWithMultipleNames.exec(content)) !== null) {
      const department = match[1].trim();
      const namesStr = match[2].trim();
      
      // 分割姓名（支持中文顿号、逗号分隔）
      const names = namesStr.split(/[、,，\s]+/).filter(name => 
        name.trim() && this._isValidName(name.trim())
      );
      
      names.forEach(name => {
        if (name && department && this._isValidAttendee(department, name)) {
          matches.push({ department, name: name.trim() });
        }
      });
    }
    
    return matches;
  }

  /**
   * 验证是否为有效的参会人员
   */
  _isValidAttendee(department, name) {
    // 检查部门是否包含非人名关键词
    const invalidDepartmentKeywords = ['会议', '背景', '内容', '讨论', '结论', '纪要', '文档'];
    if (invalidDepartmentKeywords.some(keyword => department.includes(keyword))) {
      return false;
    }
    
    // 检查姓名是否有效
    return this._isValidName(name);
  }

  /**
   * 验证是否为有效的姓名
   */
  _isValidName(name) {
    // 过滤非人名关键词
    const invalidNameKeywords = ['会议', '背景', '内容', '讨论', '结论', '纪要', '文档', '要点', '变化'];
    if (invalidNameKeywords.some(keyword => name.includes(keyword))) {
      return false;
    }
    
    // 姓名长度检查（中文姓名通常2-4个字）
    if (name.length < 2 || name.length > 4) {
      return false;
    }
    
    // 检查是否包含数字或特殊字符
    if (/[0-9\d\s\p{P}]/u.test(name)) {
      return false;
    }
    
    return true;
  }

  /**
   * 过滤有效的参会人员
   */
  _filterValidAttendees(attendees) {
    return attendees.filter(attendee => 
      attendee.department && 
      attendee.name && 
      this._isValidAttendee(attendee.department, attendee.name)
    );
  }

  /**
   * 去重参会人员
   */
  _deduplicateAttendees(attendees) {
    const seen = new Set();
    return attendees.filter(attendee => {
      const key = `${attendee.department}-${attendee.name}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  /**
   * 格式化显示参会人员列表
   * @param {Array} attendees 参会人员列表
   * @returns {string} 格式化后的字符串
   */
  formatAttendeesList(attendees) {
    return attendees.map((attendee, index) => {
      return `${index + 1}. ${attendee.department} - ${attendee.name}`;
    }).join('\n');
  }

  /**
   * 生成用于顺序选择的编号列表
   * @param {Array} attendees 参会人员列表
   * @returns {string} 编号列表字符串
   */
  generateNumberedList(attendees) {
    return attendees.map((attendee, index) => {
      return `${index + 1} ${attendee.name}`;
    }).join(' ');
  }
}

// 测试函数
async function testParser() {
  const parser = new DocumentParser();
  
  try {
    // 测试解析示例文档
    const testFilePath = path.join(__dirname, '..', 'test_files', 'DocuGenius', 'test_document.md');
    const attendees = await parser.parseAttendeesFromFile(testFilePath);
    
    console.log('📋 解析到的参会人员:');
    console.log(parser.formatAttendeesList(attendees));
    
    console.log('\n🔢 编号列表(用于顺序选择):');
    console.log(parser.generateNumberedList(attendees));
    
    return attendees;
  } catch (error) {
    console.error('解析失败:', error.message);
    throw error;
  }
}

// 如果是直接执行此脚本
if (require.main === module) {
  testParser().catch(error => {
    console.error('测试失败:', error);
    process.exit(1);
  });
}

module.exports = { DocumentParser };