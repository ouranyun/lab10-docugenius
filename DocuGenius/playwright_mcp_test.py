#!/usr/bin/env python3
"""
IT工作量评估系统 - Playwright MCP测试脚本
直接在Trae AI环境中执行，使用正确的MCP工具调用语法
"""

import asyncio

async def run_mcp_it_workload_test():
    """运行IT工作量评估系统的MCP测试"""
    print("🚀 开始IT工作量评估系统MCP测试...")
    
    try:
        # 1. 首先设置事件监听
        print("🔍 设置页面和窗口事件监听...")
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
            
            console.log('事件监听器设置完成');
            """
        )
        print("✅ 事件监听器设置完成")
        
        # 2. 填写基本信息
        print("📋 填写基本信息表单...")
        
        # 填写文本字段
        await mcp_playwright_chrome_browser_type(
            element="标题字段",
            ref="e23",
            text="IT系统工作量评估申请"
        )
        
        await mcp_playwright_chrome_browser_type(
            element="合同名称字段",
            ref="e43",
            text="2025年度IT系统开发合同"
        )
        
        await mcp_playwright_chrome_browser_type(
            element="项目编号字段",
            ref="e48",
            text="IT202506001"
        )
        
        # 选择下拉框选项
        await mcp_playwright_chrome_browser_select_option(
            element="费用类型下拉框",
            ref="e53",
            values=["资本"]
        )
        
        await mcp_playwright_chrome_browser_select_option(
            element="评估阶段下拉框",
            ref="e58",
            values=["结算阶段"]
        )
        
        print("✅ 基本信息表单填写完成")
        
        # 3. 填写开发阶段占比
        print("📊 填写开发阶段占比...")
        
        await mcp_playwright_chrome_browser_type(
            element="需求分析占比字段",
            ref="e117",
            text="0.3"
        )
        
        await mcp_playwright_chrome_browser_type(
            element="设计占比字段",
            ref="e122",
            text="0.2"
        )
        
        await mcp_playwright_chrome_browser_type(
            element="开发占比字段",
            ref="e127",
            text="0.25"
        )
        
        print("✅ 开发阶段占比填写完成")
        
        # 4. 填写送审信息
        print("📨 填写送审信息...")
        
        await mcp_playwright_chrome_browser_select_option(
            element="是否送三方机构评估",
            ref="e149",
            values=["是"]
        )
        
        await mcp_playwright_chrome_browser_type(
            element="功能点数量字段",
            ref="e154",
            text="150"
        )
        
        await mcp_playwright_chrome_browser_type(
            element="送审工作量字段",
            ref="e159",
            text="120"
        )
        
        print("✅ 送审信息填写完成")
        
        # 5. 检查控制台消息
        print("🔍 检查控制台消息...")
        console_messages = await mcp_playwright_chrome_browser_console_messages()
        if console_messages:
            print("📊 控制台消息:", console_messages)
        
        # 6. 截图记录当前状态
        print("📷 截图记录测试状态...")
        await mcp_playwright_chrome_browser_take_screenshot(
            filename="it_workload_test_completed.png"
        )
        
        print("✅ 所有测试步骤完成！")
        print("📋 表单已填写完成，可以手动点击提交按钮")
        
    except Exception as e:
        print(f"❌ 测试执行失败: {e}")
        # 出错时截图
        try:
            await mcp_playwright_chrome_browser_take_screenshot(
                filename="it_workload_test_error.png"
            )
        except:
            pass

# 主执行函数
async def main():
    print("=" * 70)
    print("🎯 IT工作量评估系统 - Playwright MCP测试")
    print("=" * 70)
    print("📋 测试将在当前已打开的浏览器页面上执行")
    print("🔧 使用正确的MCP工具调用语法")
    print("=" * 70)
    
    await run_mcp_it_workload_test()

# 如果直接运行此脚本
if __name__ == "__main__":
    asyncio.run(main())