const fs = require('fs');
const path = require('path');

class StampPositioner {
  constructor() {
    // 标准A4纸张尺寸（毫米）
    this.A4_WIDTH_MM = 210;
    this.A4_HEIGHT_MM = 297;
    
    // 转换为像素（96 DPI）
    this.A4_WIDTH_PX = Math.round(this.A4_WIDTH_MM * 3.78); // ~794px
    this.A4_HEIGHT_PX = Math.round(this.A4_HEIGHT_MM * 3.78); // ~1123px
    
    // 页边距（像素）
    this.MARGIN_TOP_PX = 100;
    this.MARGIN_BOTTOM_PX = 100;
    this.MARGIN_LEFT_PX = 80;
    this.MARGIN_RIGHT_PX = 80;
    
    // 签章尺寸（像素）
    this.STAMP_WIDTH_PX = 120;
    this.STAMP_HEIGHT_PX = 60;
    
    // 签章间距（像素）
    this.STAMP_SPACING_PX = 40;
  }

  /**
   * 计算签章位置
   * @param {Array} attendees 参会人员列表
   * @param {string} templateType 模板类型
   * @returns {Array} 签章位置坐标列表
   */
  calculateStampPositions(attendees, templateType = 'default') {
    const positions = [];
    const count = attendees.length;
    
    switch (templateType) {
      case 'meeting_minutes':
        return this._calculateMeetingMinutesLayout(attendees);
      case 'signature_page':
        return this._calculateSignaturePageLayout(attendees);
      case 'default':
      default:
        return this._calculateDefaultLayout(attendees);
    }
  }

  /**
   * 默认布局 - 底部水平排列
   */
  _calculateDefaultLayout(attendees) {
    const positions = [];
    const count = attendees.length;
    
    // 可用宽度
    const availableWidth = this.A4_WIDTH_PX - this.MARGIN_LEFT_PX - this.MARGIN_RIGHT_PX;
    
    // 计算每行最多容纳的签章数量
    const maxStampsPerRow = Math.floor(
      availableWidth / (this.STAMP_WIDTH_PX + this.STAMP_SPACING_PX)
    );
    
    // 计算需要的行数
    const rows = Math.ceil(count / maxStampsPerRow);
    
    // 底部起始Y坐标
    const startY = this.A4_HEIGHT_PX - this.MARGIN_BOTTOM_PX - (rows * (this.STAMP_HEIGHT_PX + this.STAMP_SPACING_PX));
    
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / maxStampsPerRow);
      const col = i % maxStampsPerRow;
      
      const x = this.MARGIN_LEFT_PX + col * (this.STAMP_WIDTH_PX + this.STAMP_SPACING_PX);
      const y = startY + row * (this.STAMP_HEIGHT_PX + this.STAMP_SPACING_PX);
      
      positions.push({
        name: attendees[i].name,
        department: attendees[i].department,
        x: Math.round(x),
        y: Math.round(y),
        width: this.STAMP_WIDTH_PX,
        height: this.STAMP_HEIGHT_PX,
        page: 1
      });
    }
    
    return positions;
  }

  /**
   * 会议纪要布局 - 右侧垂直排列
   */
  _calculateMeetingMinutesLayout(attendees) {
    const positions = [];
    const count = attendees.length;
    
    // 可用高度
    const availableHeight = this.A4_HEIGHT_PX - this.MARGIN_TOP_PX - this.MARGIN_BOTTOM_PX;
    
    // 右侧起始X坐标
    const startX = this.A4_WIDTH_PX - this.MARGIN_RIGHT_PX - this.STAMP_WIDTH_PX;
    
    // 计算每个签章的Y坐标
    const spacing = Math.floor(
      (availableHeight - (count * this.STAMP_HEIGHT_PX)) / (count + 1)
    );
    
    for (let i = 0; i < count; i++) {
      const y = this.MARGIN_TOP_PX + spacing + i * (this.STAMP_HEIGHT_PX + spacing);
      
      positions.push({
        name: attendees[i].name,
        department: attendees[i].department,
        x: Math.round(startX),
        y: Math.round(y),
        width: this.STAMP_WIDTH_PX,
        height: this.STAMP_HEIGHT_PX,
        page: 1
      });
    }
    
    return positions;
  }

  /**
   * 签名页布局 - 分散排列
   */
  _calculateSignaturePageLayout(attendees) {
    const positions = [];
    const count = attendees.length;
    
    // 网格布局
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    
    const cellWidth = (this.A4_WIDTH_PX - this.MARGIN_LEFT_PX - this.MARGIN_RIGHT_PX) / cols;
    const cellHeight = (this.A4_HEIGHT_PX - this.MARGIN_TOP_PX - this.MARGIN_BOTTOM_PX) / rows;
    
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      
      const x = this.MARGIN_LEFT_PX + col * cellWidth + (cellWidth - this.STAMP_WIDTH_PX) / 2;
      const y = this.MARGIN_TOP_PX + row * cellHeight + (cellHeight - this.STAMP_HEIGHT_PX) / 2;
      
      positions.push({
        name: attendees[i].name,
        department: attendees[i].department,
        x: Math.round(x),
        y: Math.round(y),
        width: this.STAMP_WIDTH_PX,
        height: this.STAMP_HEIGHT_PX,
        page: 1
      });
    }
    
    return positions;
  }

  /**
   * 导出位置配置到JSON文件
   */
  exportToJson(positions, outputPath) {
    const config = {
      metadata: {
        generatedAt: new Date().toISOString(),
        totalStamps: positions.length,
        template: 'default',
        pageSize: {
          width: this.A4_WIDTH_PX,
          height: this.A4_HEIGHT_PX,
          unit: 'px'
        }
      },
      stamps: positions
    };

    fs.writeFileSync(outputPath, JSON.stringify(config, null, 2), 'utf8');
    console.log(`✅ 签章位置配置已导出到: ${outputPath}`);
  }

  /**
   * 可视化显示位置信息
   */
  visualizePositions(positions) {
    console.log('\n📋 签章位置分布:');
    console.log('=' .repeat(60));
    
    positions.forEach((pos, index) => {
      console.log(`${index + 1}. ${pos.department} - ${pos.name}`);
      console.log(`   位置: (${pos.x}px, ${pos.y}px)`);
      console.log(`   尺寸: ${pos.width}px × ${pos.height}px`);
      console.log(`   页码: ${pos.page}`);
      console.log('─'.repeat(40));
    });
    
    console.log(`总计: ${positions.length} 个签章位置`);
  }
}

// 测试函数
async function testStampPositioner() {
  console.log('🧪 测试签章位置识别器...\n');
  
  // 模拟参会人员数据
  const testAttendees = [
    { department: '信息安全部', name: '陈涛' },
    { department: '信息安全部', name: '刘鹏' },
    { department: '网络管理中心', name: '代剑兵' },
    { department: '网络管理中心', name: '张良斌' },
    { department: '全业务支撑中心', name: '张新磊' },
    { department: '数智化部', name: '曾艺骁' },
    { department: '集成分公司', name: '刘波' },
    { department: '大数据智算中心', name: '唐振华' },
    { department: '智慧家庭中心', name: '苏凯' },
    { department: '信息安全部', name: '李觅' }
  ];

  const positioner = new StampPositioner();
  
  // 测试不同布局
  console.log('1. 默认布局 (底部水平排列):');
  const defaultPositions = positioner.calculateStampPositions(testAttendees, 'default');
  positioner.visualizePositions(defaultPositions);
  
  console.log('\n2. 会议纪要布局 (右侧垂直排列):');
  const minutesPositions = positioner.calculateStampPositions(testAttendees, 'meeting_minutes');
  positioner.visualizePositions(minutesPositions);
  
  console.log('\n3. 签名页布局 (分散排列):');
  const signaturePositions = positioner.calculateStampPositions(testAttendees, 'signature_page');
  positioner.visualizePositions(signaturePositions);
  
  // 导出配置
  const outputPath = path.join(__dirname, '..', 'config', 'stamp_positions.json');
  positioner.exportToJson(defaultPositions, outputPath);
  
  console.log('\n✅ 签章位置识别器测试完成！');
}

// 主执行逻辑
if (require.main === module) {
  testStampPositioner().catch(console.error);
}

module.exports = StampPositioner;