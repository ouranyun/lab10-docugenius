const { chromium } = require('playwright');

async function main() {
  let browser;
  let context;
  let page;
  
  try {
    console.log('尝试连接到已运行的Chrome浏览器实例...');
    
    // 连接到已经运行的Chrome浏览器实例
    // 首先需要确保Chrome以远程调试模式启动
    // 如果没有以调试模式启动，则回退到直接启动
    
    // 尝试连接到9222端口的远程调试
    browser = await chromium.connectOverCDP({
      endpointURL: 'http://localhost:9222',
      timeout: 10000 // 10秒超时
    });
    
    console.log('成功连接到Chrome浏览器实例');
    
    // 获取第一个可用的上下文和页面
    const contexts = browser.contexts();
    if (contexts.length > 0) {
      context = contexts[0];
      const pages = context.pages();
      if (pages.length > 0) {
        page = pages[0];
        console.log('复用现有的页面:', await page.title());
      } else {
        page = await context.newPage();
        console.log('创建新的页面');
      }
    } else {
      context = await browser.newContext();
      page = await context.newPage();
      console.log('创建新的上下文和页面');
    }
    
  } catch (mcpError) {
    console.log('MCP连接失败，回退到直接启动Chrome:', mcpError.message);
    
    // 回退到直接启动Chrome浏览器
    browser = await chromium.launch({
      headless: false,
      channel: 'chrome',
      args: [
        '--start-maximized', 
        '--remote-debugging-port=9222', // 启用远程调试
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage'
      ],
      ignoreHTTPSErrors: true,
      timeout: 30000
    });
    
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 }
    });
    page = await context.newPage();
  }

  try {
    console.log('导航到电子签章系统...');
    // 导航到电子签章系统
    await page.goto('http://portal.cqmc.com/sigil-web/view/desktop/005', { 
      waitUntil: 'load',
      timeout: 30000
    });

    console.log('等待页面加载完成...');
    // 等待页面加载
    await page.waitForTimeout(5000);

    // 检查是否需要登录
    const needLogin = await page.$('input[type="password"]') || 
                     await page.$('button:has-text("登录")') ||
                     await page.$('text=请输入密码');

    if (needLogin) {
      console.log('检测到需要登录，请手动完成登录操作...');
      console.log('登录完成后，脚本将继续执行后续操作');
      
      // 等待用户手动登录
      await page.waitForTimeout(15000); // 等待15秒让用户登录
    }

    console.log('查找电子签章功能入口...');
    // 继续执行后续操作...
    const signButton = await page.$('button:has-text("电子签章")') || 
                      await page.$('a:has-text("电子签章")') ||
                      await page.$('span:has-text("电子签章")') ||
                      await page.$('div:has-text("电子签章")');

    if (signButton) {
      console.log('找到电子签章入口，点击进入...');
      await signButton.click();
      await page.waitForTimeout(3000);
    }

    // 文件上传功能
    console.log('=== 开始文件上传流程 ===');
    await handleFileUpload(page);

    // 选择参会人员
    console.log('=== 开始选择参会人员 ===');
    await selectParticipants(page);

    // 发起签章
    console.log('=== 开始发起电子签章 ===');
    await initiateSignature(page);
    
    console.log('签章流程已完成！');

  } catch (error) {
    console.error('执行过程中出现错误:', error);
  } finally {
    console.log('操作完成，浏览器保持打开状态');
    console.log('浏览器调试地址: http://localhost:9222');
    // 不关闭浏览器，保持连接状态以便复用
  }
}

// 文件上传处理函数
async function handleFileUpload(page) {
  try {
    console.log('查找文件上传按钮...');
    
    // 等待文件上传区域加载
    await page.waitForTimeout(2000);
    
    // 查找文件上传按钮或区域
    const uploadButton = await page.$('input[type="file"]') || 
                        await page.$('button:has-text("上传文件")') ||
                        await page.$('button:has-text("选择文件")') ||
                        await page.$('.upload-button') ||
                        await page.$('.file-upload');
    
    if (uploadButton) {
      console.log('找到文件上传控件');
      
      // 如果是文件输入框，直接设置文件路径
      if (await uploadButton.getAttribute('type') === 'file') {
        const filePath = 'F:\\AI\\study\\test_document.pdf'; // 使用测试文档
        await uploadButton.setInputFiles(filePath);
        console.log('文件已上传:', filePath);
      } else {
        // 点击上传按钮
        await uploadButton.click();
        await page.waitForTimeout(1000);
        
        // 处理可能的文件选择对话框
        const fileInput = await page.$('input[type="file"]');
        if (fileInput) {
          const filePath = 'F:\\AI\\study\\test_document.pdf'; // 使用测试文档
          await fileInput.setInputFiles(filePath);
          console.log('文件已上传:', filePath);
        }
      }
      
      await page.waitForTimeout(3000);
      console.log('文件上传完成');
    } else {
      console.log('未找到文件上传控件，请手动上传文件');
      console.log('等待15秒供手动操作...');
      await page.waitForTimeout(15000);
    }
    
  } catch (error) {
    console.error('文件上传过程中出错:', error);
    console.log('请手动完成文件上传操作');
  }
}

// 选择参会人员函数
async function selectParticipants(page) {
  try {
    console.log('查找参会人员选择界面...');
    
    await page.waitForTimeout(2000);
    
    // 查找参会人员选择相关元素
    const participantSection = await page.$('div:has-text("参会人员")') ||
                             await page.$('div:has-text("选择人员")') ||
                             await page.$('div:has-text("签章人员")') ||
                             await page.$('.participant-selector') ||
                             await page.$('.user-selector');
    
    if (participantSection) {
      console.log('找到参会人员选择区域');
      
      // 查找选择按钮
      const selectButton = await page.$('button:has-text("选择人员")') ||
                          await page.$('button:has-text("添加人员")') ||
                          await page.$('button:has-text("参会人")');
      
      if (selectButton) {
        await selectButton.click();
        await page.waitForTimeout(2000);
        
        // 选择具体人员（这里需要根据实际界面调整选择逻辑）
        console.log('请手动选择参会人员，等待10秒...');
        await page.waitForTimeout(10000);
        
        // 查找确认按钮
        const confirmButton = await page.$('button:has-text("确认")') ||
                            await page.$('button:has-text("确定")') ||
                            await page.$('button:has-text("完成")');
        
        if (confirmButton) {
          await confirmButton.click();
          await page.waitForTimeout(2000);
          console.log('参会人员选择完成');
        }
      }
    } else {
      console.log('未找到参会人员选择界面，请手动选择');
      console.log('等待15秒供手动操作...');
      await page.waitForTimeout(15000);
    }
    
  } catch (error) {
    console.error('选择参会人员过程中出错:', error);
    console.log('请手动完成参会人员选择');
  }
}

// 发起电子签章函数
async function initiateSignature(page) {
  try {
    console.log('查找发起签章按钮...');
    
    await page.waitForTimeout(2000);
    
    // 查找发起签章按钮
    const signButton = await page.$('button:has-text("发起签章")') ||
                      await page.$('button:has-text("开始签章")') ||
                      await page.$('button:has-text("电子签章")') ||
                      await page.$('button:has-text("确认发起")');
    
    if (signButton) {
      console.log('找到签章按钮，点击发起...');
      await signButton.click();
      await page.waitForTimeout(3000);
      
      // 处理可能的确认对话框
      const confirmDialog = await page.$('button:has-text("确认")') ||
                           await page.$('button:has-text("确定")') ||
                           await page.$('button:has-text("是")');
      
      if (confirmDialog) {
        await confirmDialog.click();
        await page.waitForTimeout(2000);
      }
      
      console.log('电子签章已成功发起！');
      
    } else {
      console.log('未找到签章按钮，请手动发起签章');
      console.log('等待15秒供手动操作...');
      await page.waitForTimeout(15000);
    }
    
  } catch (error) {
    console.error('发起签章过程中出错:', error);
    console.log('请手动完成签章发起操作');
  }
}

// 执行脚本
main().catch(console.error);