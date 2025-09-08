#!/usr/bin/env python3
"""
简单MCP工具调用测试
验证MCP工具调用语法是否正确
"""

import asyncio

async def test_mcp_tools():
    """测试MCP工具调用"""
    print("🧪 开始MCP工具调用测试...")
    
    try:
        # 1. 测试页面导航
        print("🌐 导航到测试页面...")
        await mcp_playwright_chrome_browser_navigate(url="about:blank")
        print("✅ 页面导航成功")
        
        # 2. 测试执行JavaScript
        print("⚡ 执行JavaScript测试...")
        result = await mcp_playwright_chrome_browser_evaluate(
            function="""
            // 设置页面标题
            document.title = "MCP工具测试页面";
            
            // 创建测试元素
            const testDiv = document.createElement('div');
            testDiv.id = 'test-element';
            testDiv.textContent = '这是一个测试元素';
            testDiv.style.padding = '20px';
            testDiv.style.backgroundColor = '#f0f0f0';
            document.body.appendChild(testDiv);
            
            return 'JavaScript执行成功';
            """
        )
        print(f"✅ JavaScript执行结果: {result}")
        
        # 3. 测试截图功能
        print("📷 测试截图功能...")
        await mcp_playwright_chrome_browser_take_screenshot(filename="mcp_test_screenshot.png")
        print("✅ 截图成功")
        
        # 4. 测试控制台消息
        print("🔍 检查控制台消息...")
        messages = await mcp_playwright_chrome_browser_console_messages()
        print(f"📊 控制台消息: {messages}")
        
        # 5. 测试网络请求
        print("🌐 检查网络请求...")
        requests = await mcp_playwright_chrome_browser_network_requests()
        print(f"📡 网络请求数量: {len(requests) if requests else 0}")
        
        print("🎉 MCP工具调用测试全部成功！")
        
    except Exception as e:
        print(f"❌ MCP工具调用测试失败: {e}")
        print("💡 可能的原因:")
        print("   - MCP服务未正确安装或配置")
        print("   - 浏览器未启动")
        print("   - MCP工具调用语法不正确")
        
        # 尝试安装浏览器
        try:
            print("🔧 尝试安装浏览器...")
            await mcp_playwright_chrome_browser_install()
            print("✅ 浏览器安装完成，请重新运行测试")
        except Exception as install_error:
            print(f"❌ 浏览器安装失败: {install_error}")

async def main():
    """主函数"""
    print("=" * 60)
    print("🔧 MCP工具调用语法验证测试")
    print("=" * 60)
    print("📋 测试内容:")
    print("   - 页面导航 (mcp_playwright_chrome_browser_navigate)")
    print("   - JavaScript执行 (mcp_playwright_chrome_browser_evaluate)")
    print("   - 截图功能 (mcp_playwright_chrome_browser_take_screenshot)")
    print("   - 控制台消息 (mcp_playwright_chrome_browser_console_messages)")
    print("   - 网络请求 (mcp_playwright_chrome_browser_network_requests)")
    print("=" * 60)
    
    await test_mcp_tools()

# 运行测试
if __name__ == "__main__":
    asyncio.run(main())