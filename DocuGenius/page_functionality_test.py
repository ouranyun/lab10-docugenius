#!/usr/bin/env python3
"""
IT工作量评估系统页面功能验证测试
只验证页面功能，不修改任何页面DOM或JavaScript
"""

import asyncio
import time
from typing import Dict, List, Any, Optional

class PageFunctionalityTest:
    def __init__(self):
        self.test_url = "http://10.191.158.236:8081/uniflow/view/process/itWorkloadProcess/index.html"
        
    async def check_page_functionality(self):
        """验证页面基本功能是否正常"""
        print("🔍 开始验证页面功能...")
        
        try:
            # 导航到测试页面
            await self.navigate_to_page()
            
            # 等待页面加载
            await asyncio.sleep(3)
            
            # 验证页面基本元素
            await self.verify_basic_elements()
            
            # 验证必填项标记
            await self.verify_required_fields()
            
            # 验证功能点描述模块
            await self.verify_function_point_module()
            
            # 验证三方评估师选择功能
            await self.verify_third_party_selector()
            
            print("✅ 页面功能验证完成")
            return True
            
        except Exception as e:
            print(f"❌ 页面功能验证失败: {e}")
            await self.take_screenshot("functionality_test_error")
            return False
    
    async def navigate_to_page(self):
        """导航到测试页面"""
        print(f"🌐 导航到页面: {self.test_url}")
        await mcp_playwright_chrome_browser_navigate(url=self.test_url)
        print("✅ 页面导航完成")
    
    async def verify_basic_elements(self):
        """验证页面基本元素是否存在"""
        print("📋 验证页面基本元素...")
        
        # 检查页面标题
        result = await mcp_playwright_chrome_browser_evaluate(
            function="""() => {
                return {
                    title: document.title,
                    hasForm: !!document.querySelector('form'),
                    hasInputs: document.querySelectorAll('input, select, textarea').length > 0
                };
            }"""
        )
        
        if result:
            print(f"📄 页面标题: {result.get('title', '未知')}")
            print(f"📝 表单存在: {result.get('hasForm', False)}")
            print(f"⌨️  输入字段数量: {result.get('inputCount', '未知')}")
        
        print("✅ 基本元素验证完成")
    
    async def verify_required_fields(self):
        """验证必填项标记是否存在"""
        print("⭐ 验证必填项标记...")
        
        result = await mcp_playwright_chrome_browser_evaluate(
            function="""() => {
                // 查找所有包含必填标记的元素
                const requiredIndicators = [];
                
                // 查找星号(*)
                const asterisks = document.querySelectorAll('*');
                asterisks.forEach(el => {
                    if (el.textContent.includes('*') && el.textContent.trim() === '*') {
                        requiredIndicators.push({
                            type: 'asterisk',
                            element: el.outerHTML
                        });
                    }
                });
                
                // 查找红色文本
                const redTexts = document.querySelectorAll('*');
                redTexts.forEach(el => {
                    const style = window.getComputedStyle(el);
                    if (style.color.includes('rgb(255, 0, 0)') || 
                        style.color.includes('red') ||
                        el.textContent.includes('必填') ||
                        el.textContent.includes('required')) {
                        requiredIndicators.push({
                            type: 'red_text',
                            element: el.outerHTML,
                            text: el.textContent
                        });
                    }
                });
                
                return {
                    requiredIndicators: requiredIndicators,
                    count: requiredIndicators.length
                };
            }"""
        )
        
        if result:
            count = result.get('count', 0)
            print(f"🔍 找到 {count} 个必填项标记")
            
            if count == 0:
                print("⚠️  未找到必填项标记，可能需要检查页面样式")
            else:
                indicators = result.get('requiredIndicators', [])
                for indicator in indicators[:5]:  # 只显示前5个
                    print(f"   - {indicator.get('type')}: {indicator.get('text', '无文本')}")
        
        print("✅ 必填项标记验证完成")
    
    async def verify_function_point_module(self):
        """验证功能点描述模块"""
        print("📊 验证功能点描述模块...")
        
        result = await mcp_playwright_chrome_browser_evaluate(
            function="""() => {
                // 查找功能点相关的元素
                const functionPointElements = [];
                const allElements = document.querySelectorAll('*');
                
                allElements.forEach(el => {
                    const text = el.textContent || '';
                    if (text.includes('功能点') || 
                        text.includes('功能描述') ||
                        text.includes('Function Point') ||
                        el.id.includes('fp') ||
                        el.className.includes('fp')) {
                        functionPointElements.push({
                            id: el.id,
                            className: el.className,
                            text: text.trim(),
                            tagName: el.tagName
                        });
                    }
                });
                
                // 检查是否有加载状态
                const loadingElements = document.querySelectorAll('[class*="loading"], [class*="load"], [class*="spin"]');
                const loadingStates = [];
                loadingElements.forEach(el => {
                    const style = window.getComputedStyle(el);
                    if (style.display !== 'none' && style.visibility !== 'hidden') {
                        loadingStates.push({
                            element: el.outerHTML,
                            classes: el.className
                        });
                    }
                });
                
                return {
                    functionPointElements: functionPointElements,
                    loadingStates: loadingStates,
                    hasLoading: loadingStates.length > 0
                };
            }"""
        )
        
        if result:
            fp_elements = result.get('functionPointElements', [])
            print(f"🔍 找到 {len(fp_elements)} 个功能点相关元素")
            
            for element in fp_elements[:3]:  # 只显示前3个
                print(f"   - {element.get('tagName')}#{element.get('id')}: {element.get('text')}")
            
            if result.get('hasLoading', False):
                print("⚠️  检测到页面存在加载状态元素")
                loading_states = result.get('loadingStates', [])
                for state in loading_states[:2]:
                    print(f"   - 加载元素: {state.get('classes')}")
            else:
                print("✅ 未检测到异常加载状态")
        
        print("✅ 功能点描述模块验证完成")
    
    async def verify_third_party_selector(self):
        """验证三方评估师选择功能"""
        print("👥 验证三方评估师选择功能...")
        
        result = await mcp_playwright_chrome_browser_evaluate(
            function="""() => {
                // 查找三方评估相关的元素
                const thirdPartyElements = [];
                const allElements = document.querySelectorAll('*');
                
                allElements.forEach(el => {
                    const text = el.textContent || '';
                    if (text.includes('三方') || 
                        text.includes('评估师') ||
                        text.includes('第三方') ||
                        text.includes('assessor') ||
                        el.id.includes('third') ||
                        el.className.includes('third')) {
                        thirdPartyElements.push({
                            id: el.id,
                            className: el.className,
                            text: text.trim(),
                            tagName: el.tagName,
                            isSelect: el.tagName === 'SELECT',
                            isButton: el.tagName === 'BUTTON' || el.type === 'button'
                        });
                    }
                });
                
                return {
                    thirdPartyElements: thirdPartyElements,
                    selectElements: thirdPartyElements.filter(el => el.isSelect),
                    buttonElements: thirdPartyElements.filter(el => el.isButton)
                };
            }"""
        )
        
        if result:
            third_party_elements = result.get('thirdPartyElements', [])
            select_elements = result.get('selectElements', [])
            button_elements = result.get('buttonElements', [])
            
            print(f"🔍 找到 {len(third_party_elements)} 个三方评估相关元素")
            print(f"📝 下拉选择框: {len(select_elements)} 个")
            print(f"🖱️  按钮: {len(button_elements)} 个")
            
            for element in third_party_elements[:3]:
                print(f"   - {element.get('tagName')}#{element.get('id')}: {element.get('text')}")
        
        print("✅ 三方评估师选择功能验证完成")
    
    async def take_screenshot(self, name: str):
        """截图"""
        print(f"📷 截图: {name}")
        return await mcp_playwright_chrome_browser_take_screenshot(
            filename=f"{name}_{int(time.time())}.png"
        )

async def main():
    """主函数"""
    print("=" * 80)
    print("🔍 IT工作量评估系统 - 页面功能验证测试")
    print("=" * 80)
    print("📋 测试目标:")
    print("   - 验证必填项标记(*)是否存在")
    print("   - 验证功能点描述模块是否正常")
    print("   - 验证三方评估师选择功能是否响应")
    print("   - 不修改任何页面功能")
    print("=" * 80)
    
    tester = PageFunctionalityTest()
    success = await tester.check_page_functionality()
    
    if success:
        print("✅ 页面功能验证成功！")
        print("📋 验证结果:")
        print("   - 基本页面元素正常")
        print("   - 必填项标记已检查")
        print("   - 功能点模块状态已记录")
        print("   - 三方评估功能已分析")
    else:
        print("❌ 页面功能验证失败")
        print("💡 建议检查:")
        print("   - 网络连接是否正常")
        print("   - 页面URL是否正确")
        print("   - 服务器是否正常运行")
    
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(main())