const { chromium } = require('playwright');

async function main() {
  // 启动浏览器
  const browser = await chromium.launch({ 
    headless: false,
    args: ['--start-maximized']
  });

  // 创建新页面
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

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

    console.log('查找电子签章功能入口...');
    // 查找电子签章功能入口
    const signButton = await page.$('button:has-text("电子签章")') || 
                      await page.$('a:has-text("电子签章")') ||
                      await page.$('span:has-text("电子签章")') ||
                      await page.$('div:has-text("电子签章")');

    if (signButton) {
      console.log('找到电子签章入口，点击进入...');
      await signButton.click();
      await page.waitForTimeout(3000);
    } else {
      console.log('未找到明确的电子签章入口，继续在当前页面操作...');
    }

    console.log('查找文件上传功能...');
    // 查找文件上传功能
    const uploadInput = await page.$('input[type="file"]');
    
    if (uploadInput) {
      console.log('找到文件上传输入框，上传文档...');
      // 上传文件
      await uploadInput.setInputFiles('E:\\需求管理\\管理办法\\关于《中国移动IT软硬件维保需求管理办法（试行）》（数智通〔2025〕14号）的宣贯解读和讨论会议纪要 - 20250902-xtj.docx');
      console.log('文件上传成功');
      await page.waitForTimeout(3000);
    } else {
      console.log('未找到文件上传输入框，可能需要手动操作');
    }

    console.log('查找签章人员设置区域...');
    // 查找签章人员设置
    const signerSection = await page.$('div:has-text("签章人员")') || 
                          await page.$('label:has-text("签章人员")') ||
                          await page.$('span:has-text("签章人员")');

    if (signerSection) {
      console.log('找到签章人员设置区域，准备设置并发顺序签章...');
      // 点击签章人员设置
      await signerSection.click();
      await page.waitForTimeout(1000);

      // 查找并发顺序设置
      const concurrentOption = await page.$('input[value="concurrent"]') || 
                              await page.$('radio:has-text("并发顺序")') ||
                              await page.$('label:has-text("并发顺序")');

      if (concurrentOption) {
        console.log('找到并发顺序选项，选择并发顺序签章...');
        await concurrentOption.click();
      } else {
        console.log('未找到并发顺序选项，可能需要手动选择');
      }
    }

    console.log('等待用户检查确认...');
    console.log('=== 请检查以下内容 ===');
    console.log('1. 文件已上传：关于《中国移动IT软硬件维保需求管理办法（试行）》（数智通〔2025〕14号）的宣贯解读和讨论会议纪要 - 20250902-xtj.docx');
    console.log('2. 签章方式：并发顺序签章');
    console.log('3. 签章人员：需要根据文件参会人员信息手动设置');
    console.log('========================');
    console.log('请检查页面上的设置是否正确，确认无误后请输入"确认发起"继续，或输入"取消"中止操作');

    // 等待用户确认
    await page.waitForTimeout(10000); // 等待10秒让用户检查

    console.log('正在截图当前页面状态供您检查...');
    // 截图供用户检查
    await page.screenshot({ 
      path: 'signature_check.png',
      fullPage: true
    });
    console.log('页面状态截图已保存为 signature_check.png');

  } catch (error) {
    console.error('执行过程中出现错误:', error);
    
    // 出错时截图
    await page.screenshot({ 
      path: 'signature_error.png',
      fullPage: true
    });
    console.log('错误截图已保存为 signature_error.png');
  } finally {
    console.log('操作完成，浏览器将保持打开状态供您检查');
    console.log('请在浏览器中手动确认设置并发起签章');
    // 不关闭浏览器，让用户检查
  }
}

// 执行脚本
main().catch(console.error);