#!/usr/bin/env python3
"""
简单页面功能检查
直接使用Playwright MCP工具检查页面状态
"""

import asyncio
import time

async def check_page_functionality():
    """检查页面功能是否正常"""
    print("🔍 开始检查页面功能...")
    
    try:
        # 导航到测试页面
        test_url = "http://10.191.158.236:8081/uniflow/view/process/itWorkloadProcess/index.html"
        print(f"🌐 导航到页面: {test_url}")
        
        await mcp_playwright_chrome_browser_navigate(url=test_url)
        
        # 等待页面加载
        print("⏳ 等待页面加载...")
        await asyncio.sleep(3)
        
        # 获取页面快照来检查当前状态
        print("📸 获取页面快照...")
        snapshot = await mcp_playwright_chrome_browser_snapshot()
        
        if snapshot:
            print("✅ 页面加载成功")
            
            # 检查必填项标记
            await check_required_marks()
            
            # 检查功能点模块
            await check_function_point_module()
            
            # 检查三方评估选择器
            await check_third_party_selector()
            
            # 截图记录当前状态
            await mcp_playwright_chrome_browser_take_screenshot(
                filename=f"page_check_{int(time.time())}.png"
            )
            
            print("✅ 页面功能检查完成")
            return True
        else:
            print("❌ 无法获取页面快照")
            return False
            
    except Exception as e:
        print(f"❌ 页面检查失败: {e}")
        return False

async def check_required_marks():
    """检查必填项标记"""
    print("⭐ 检查必填项标记...")
    
    result = await mcp_playwright_chrome_browser_evaluate(
        function="""() => {
            // 查找所有包含星号(*)的元素
            const allElements = document.querySelectorAll('*');
            const asterisks = [];
            const requiredTexts = [];
            
            for (const el of allElements) {
                const text = el.textContent || '';
                
                // 查找单独的星号
                if (text.trim() === '*') {
                    asterisks.push({
                        element: el.outerHTML,
                        id: el.id,
                        class: el.className
                    });
                }
                
                // 查找包含"必填"文本的元素
                if (text.includes('必填') || text.includes('required')) {
                    requiredTexts.push({
                        element: el.outerHTML,
                        text: text.trim(),
                        id: el.id
                    });
                }
            }
            
            return {
                asteriskCount: asterisks.length,
                requiredTextCount: requiredTexts.length,
                hasRequiredMarks: asterisks.length > 0 || requiredTexts.length > 0
            };
        }"""
    )
    
    if result:
        asterisk_count = result.get('asteriskCount', 0)
        required_text_count = result.get('requiredTextCount', 0)
        has_marks = result.get('hasRequiredMarks', False)
        
        print(f"🔍 找到 {asterisk_count} 个星号标记")
        print(f"📝 找到 {required_text_count} 个必填文本")
        
        if has_marks:
            print("✅ 必填项标记存在")
        else:
            print("⚠️  未找到必填项标记")
    else:
        print("❌ 无法检查必填项标记")

async def check_function_point_module():
    """检查功能点描述模块"""
    print("📊 检查功能点描述模块...")
    
    result = await mcp_playwright_chrome_browser_evaluate(
        function="""() => {
            // 查找功能点相关元素
            const fpElements = [];
            const allElements = document.querySelectorAll('*');
            
            for (const el of allElements) {
                const text = el.textContent || '';
                const id = el.id || '';
                const className = el.className || '';
                
                if (text.includes('功能点') || 
                    text.includes('功能描述') ||
                    text.includes('Function Point') ||
                    id.includes('fp') ||
                    className.includes('fp')) {
                    fpElements.push({
                        id: id,
                        class: className,
                        text: text.trim(),
                        tagName: el.tagName
                    });
                }
            }
            
            return {
                fpElementCount: fpElements.length,
                fpElements: fpElements
            };
        }"""
    )
    
    if result:
        count = result.get('fpElementCount', 0)
        elements = result.get('fpElements', [])
        
        print(f"🔍 找到 {count} 个功能点相关元素")
        
        if count > 0:
            for i, element in enumerate(elements[:3]):  # 显示前3个
                print(f"   {i+1}. {element.get('tagName')}#{element.get('id')}: {element.get('text')}")
            print("✅ 功能点模块存在")
        else:
            print("⚠️  未找到功能点相关元素")
    else:
        print("❌ 无法检查功能点模块")

async def check_third_party_selector():
    """检查三方评估师选择功能"""
    print("👥 检查三方评估师选择功能...")
    
    result = await mcp_playwright_chrome_browser_evaluate(
        function="""() => {
            // 查找三方评估相关元素
            const thirdPartyElements = [];
            const allElements = document.querySelectorAll('*');
            
            for (const el of allElements) {
                const text = el.textContent || '';
                const id = el.id || '';
                const className = el.className || '';
                
                if (text.includes('三方') || 
                    text.includes('评估师') ||
                    text.includes('第三方') ||
                    text.includes('assessor') ||
                    id.includes('third') ||
                    className.includes('third')) {
                    thirdPartyElements.push({
                        id: id,
                        class: className,
                        text: text.trim(),
                        tagName: el.tagName,
                        type: el.type || ''
                    });
                }
            }
            
            return {
                thirdPartyElementCount: thirdPartyElements.length,
                thirdPartyElements: thirdPartyElements
            };
        }"""
    )
    
    if result:
        count = result.get('thirdPartyElementCount', 0)
        elements = result.get('thirdPartyElements', [])
        
        print(f"🔍 找到 {count} 个三方评估相关元素")
        
        if count > 0:
            for i, element in enumerate(elements[:3]):  # 显示前3个
                print(f"   {i+1}. {element.get('tagName')}#{element.get('id')}: {element.get('text')}")
            print("✅ 三方评估功能存在")
        else:
            print("⚠️  未找到三方评估相关元素")
    else:
        print("❌ 无法检查三方评估功能")

async def main():
    """主函数"""
    print("=" * 80)
    print("🔍 IT工作量评估系统 - 页面功能检查")
    print("=" * 80)
    print("📋 检查内容:")
    print("   - 必填项标记(*)")
    print("   - 功能点描述模块")
    print("   - 三方评估师选择功能")
    print("=" * 80)
    
    success = await check_page_functionality()
    
    if success:
        print("✅ 页面功能检查完成！")
        print("📋 检查结果已记录")
    else:
        print("❌ 页面功能检查失败")
        print("💡 建议:")
        print("   - 检查网络连接")
        print("   - 确认页面URL正确")
        print("   - 验证服务器状态")
    
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(main())