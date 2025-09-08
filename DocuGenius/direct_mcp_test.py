#!/usr/bin/env python3
"""
IT工作量评估系统直接MCP测试
直接在Trae AI环境中执行，使用正确的MCP工具调用语法
"""

import asyncio

async def test_it_workload_system():
    """测试IT工作量评估系统"""
    print("🚀 开始IT工作量评估系统测试...")
    
    try:
        # 1. 首先设置事件监听
        print("🔍 设置页面事件监听...")
        await mcp_playwright_chrome_browser_evaluate(
            function="""
            // 监听页面加载完成事件
            window.addEventListener('load', function() {
                console.log('页面加载完成');
            });
            
            // 监听表单提交事件
            document.addEventListener('submit', function(e) {
                console.log('表单提交事件触发');
                console.log('提交表单:', e.target.id || e.target.name);
            });
            
            // 监听按钮点击事件
            document.addEventListener('click', function(e) {
                if (e.target.tagName === 'BUTTON' || e.target.type === 'submit') {
                    console.log('按钮点击:', e.target.textContent || e.target.value);
                }
            });
            
            // 监听窗口打开事件
            window.addEventListener('message', function(e) {
                if (e.data && e.data.type === 'windowOpen') {
                    console.log('新窗口打开:', e.data.url);
                }
            });
            
            // 重写window.open以捕获新窗口
            const originalOpen = window.open;
            window.open = function(url, name, features) {
                console.log('window.open调用:', url);
                window.postMessage({ type: 'windowOpen', url: url }, '*');
                return originalOpen.apply(this, arguments);
            };
            """
        )
        print("✅ 事件监听设置完成")
        
        # 2. 填写基本信息
        print("📋 填写基本信息...")
        
        # 文本字段
        await mcp_playwright_chrome_browser_type(element="标题字段", ref="e23", text="IT系统工作量评估申请")
        await mcp_playwright_chrome_browser_type(element="合同名称字段", ref="e43", text="2025年度IT系统开发合同")
        await mcp_playwright_chrome_browser_type(element="项目编号字段", ref="e48", text="IT202506001")
        await mcp_playwright_chrome_browser_type(element="项目名称字段", ref="e63", text="智能办公自动化系统")
        await mcp_playwright_chrome_browser_type(element="供应商编码字段", ref="e68", text="SUP2025001")
        await mcp_playwright_chrome_browser_type(element="评估编号字段", ref="e74", text="ASS202506001")
        await mcp_playwright_chrome_browser_type(element="年份字段", ref="e89", text="2025")
        
        # 下拉框选择
        await mcp_playwright_chrome_browser_select_option(element="费用类型下拉框", ref="e53", values=["资本"])
        await mcp_playwright_chrome_browser_select_option(element="评估阶段下拉框", ref="e58", values=["结算阶段"])
        await mcp_playwright_chrome_browser_select_option(element="评估批次下拉框", ref="e79", values=["第1次"])
        await mcp_playwright_chrome_browser_select_option(element="项目性质下拉框", ref="e84", values=["CAPEX项目"])
        await mcp_playwright_chrome_browser_select_option(element="专业名称下拉框", ref="e94", values=["管理信息系统"])
        
        print("✅ 基本信息填写完成")
        
        # 3. 填写开发阶段占比
        print("📊 填写开发阶段占比...")
        
        await mcp_playwright_chrome_browser_type(element="需求分析占比字段", ref="e117", text="0.3")
        await mcp_playwright_chrome_browser_type(element="设计占比字段", ref="e122", text="0.2")
        await mcp_playwright_chrome_browser_type(element="开发占比字段", ref="e127", text="0.25")
        await mcp_playwright_chrome_browser_type(element="测试占比字段", ref="e132", text="0.15")
        await mcp_playwright_chrome_browser_type(element="部署占比字段", ref="e137", text="0.1")
        
        print("✅ 开发阶段占比填写完成")
        
        # 4. 填写送审信息
        print("📨 填写送审信息...")
        
        await mcp_playwright_chrome_browser_select_option(element="是否送三方机构评估", ref="e149", values=["是"])
        await mcp_playwright_chrome_browser_type(element="功能点数量字段", ref="e154", text="150")
        await mcp_playwright_chrome_browser_type(element="送审工作量字段", ref="e159", text="120")
        await mcp_playwright_chrome_browser_type(element="项目送审总工作量字段", ref="e164", text="180")
        await mcp_playwright_chrome_browser_type(element="三方机构评估人员字段", ref="e169", text="第三方评估专家")
        
        print("✅ 送审信息填写完成")
        
        # 5. 检查控制台消息
        print("🔍 检查控制台消息...")
        console_messages = await mcp_playwright_chrome_browser_console_messages()
        if console_messages:
            print(f"📊 控制台消息: {console_messages}")
        else:
            print("ℹ️  无控制台消息")
        
        # 6. 截图记录
        print("📷 截图记录测试过程...")
        await mcp_playwright_chrome_browser_take_screenshot(filename="it_workload_test_completed.png")
        
        print("🎉 所有表单填写测试完成！")
        print("📋 下一步可以手动点击提交按钮完成流程")
        
    except Exception as e:
        print(f"❌ 测试执行失败: {e}")
        # 出错时截图
        await mcp_playwright_chrome_browser_take_screenshot(filename="it_workload_test_error.png")

async def main():
    """主函数"""
    print("=" * 70)
    print("🎯 IT工作量评估系统 - 直接MCP测试")
    print("=" * 70)
    print("📋 测试内容:")
    print("   - 设置页面事件监听")
    print("   - 填写基本信息表单")
    print("   - 填写开发阶段占比")
    print("   - 填写送审信息")
    print("   - 监控控制台消息")
    print("   - 截图记录测试过程")
    print("=" * 70)
    
    await test_it_workload_system()

# 运行测试
if __name__ == "__main__":
    asyncio.run(main())