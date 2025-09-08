#!/usr/bin/env python3
"""
IT工作量评估系统自动化测试 - Playwright MCP版本
使用正确的MCP工具调用语法进行测试
"""

import asyncio
import json
from typing import Dict, List, Any

class MCPITWorkloadTestRunner:
    def __init__(self):
        self.test_data = self._prepare_test_data()
    
    def _prepare_test_data(self) -> Dict[str, Any]:
        """准备测试数据"""
        return {
            "basic_info": {
                "title": "IT系统工作量评估申请",
                "contract_name": "2025年度IT系统开发合同",
                "project_number": "IT202506001",
                "cost_type": "资本",
                "assessment_stage": "结算阶段",
                "project_name": "智能办公自动化系统",
                "supplier_code": "SUP2025001",
                "assessment_number": "ASS202506001",
                "assessment_batch": "第1次",
                "project_nature": "CAPEX项目",
                "year": "2025",
                "professional_name": "管理信息系统"
            },
            "development_stages": {
                "requirement_analysis": "0.3",
                "design": "0.2", 
                "development": "0.25",
                "testing": "0.15",
                "deployment": "0.1"
            },
            "submission_info": {
                "send_to_third_party": "是",
                "fp_submitted_scale": "150",
                "submitted_workload": "120", 
                "total_submitted_workload": "180",
                "third_party_assessor": "第三方评估专家"
            }
        }
    
    async def run_all_tests(self):
        """运行所有测试用例"""
        print("🚀 开始IT工作量评估系统自动化测试...")
        
        try:
            # 首先设置事件监听
            await self.setup_event_listeners()
            
            # 测试用例1: 填写基本信息
            await self.test_basic_info()
            
            # 测试用例2: 填写开发阶段占比
            await self.test_development_stages()
            
            # 测试用例3: 填写送审信息
            await self.test_submission_info()
            
            print("✅ 所有表单填写测试完成！")
            print("📋 下一步可以手动点击提交按钮完成流程")
            
        except Exception as e:
            print(f"❌ 测试执行失败: {e}")
    
    async def setup_event_listeners(self):
        """设置事件监听器"""
        print("🔍 设置页面和窗口事件监听...")
        
        # 监听页面事件
        await self.mcp_evaluate("设置页面事件监听", """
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
        """)
        
        print("✅ 事件监听器设置完成")
    
    async def test_basic_info(self):
        """测试基本信息表单填写"""
        print("📋 填写基本信息表单...")
        
        data = self.test_data["basic_info"]
        
        # 填写文本字段
        text_fields = [
            ("标题", "e23", data["title"]),
            ("合同名称", "e43", data["contract_name"]),
            ("项目编号", "e48", data["project_number"]),
            ("项目名称", "e63", data["project_name"]),
            ("供应商编码", "e68", data["supplier_code"]),
            ("评估编号", "e74", data["assessment_number"]),
            ("年份", "e89", data["year"])
        ]
        
        for label, ref, value in text_fields:
            await self.mcp_type(f"{label}字段", ref, value)
        
        # 选择下拉框选项
        select_fields = [
            ("费用类型", "e53", data["cost_type"]),
            ("评估阶段", "e58", data["assessment_stage"]),
            ("评估批次", "e79", data["assessment_batch"]),
            ("项目性质", "e84", data["project_nature"]),
            ("专业名称", "e94", data["professional_name"])
        ]
        
        for label, ref, value in select_fields:
            await self.mcp_select_option(f"{label}下拉框", ref, [value])
        
        print("✅ 基本信息表单填写完成")
    
    async def test_development_stages(self):
        """测试开发阶段占比填写"""
        print("📊 填写开发阶段占比...")
        
        data = self.test_data["development_stages"]
        
        stages = [
            ("需求分析占比", "e117", data["requirement_analysis"]),
            ("设计占比", "e122", data["design"]),
            ("开发占比", "e127", data["development"]),
            ("测试占比", "e132", data["testing"]),
            ("部署占比", "e137", data["deployment"])
        ]
        
        for label, ref, value in stages:
            await self.mcp_type(f"{label}字段", ref, value)
        
        print("✅ 开发阶段占比填写完成")
    
    async def test_submission_info(self):
        """测试送审信息填写"""
        print("📨 填写送审信息...")
        
        data = self.test_data["submission_info"]
        
        # 选择是否送三方机构评估
        await self.mcp_select_option("是否送三方机构评估", "e149", [data["send_to_third_party"]])
        
        # 填写数字字段
        number_fields = [
            ("功能点数量", "e154", data["fp_submitted_scale"]),
            ("送审工作量", "e159", data["submitted_workload"]),
            ("项目送审总工作量", "e164", data["total_submitted_workload"])
        ]
        
        for label, ref, value in number_fields:
            await self.mcp_type(f"{label}字段", ref, value)
        
        # 填写三方评估人员
        await self.mcp_type("三方机构评估人员", "e169", data["third_party_assessor"])
        
        print("✅ 送审信息填写完成")
    
    async def test_form_submission(self):
        """测试表单提交"""
        print("🚀 测试表单提交...")
        
        # 点击提交按钮
        await self.mcp_click("提交按钮", "e362")
        
        # 等待提交结果
        await asyncio.sleep(2)
        
        # 检查控制台消息
        await self.check_console_messages()
        
        print("✅ 表单提交测试完成")
    
    async def check_console_messages(self):
        """检查控制台消息"""
        print("🔍 检查控制台消息...")
        
        # 获取控制台消息
        console_messages = await self.mcp_console_messages()
        if console_messages:
            print("📊 控制台消息:", console_messages)
        else:
            print("ℹ️  无控制台消息")
    
    # MCP服务工具方法 - 使用正确的调用语法
    async def mcp_type(self, element_desc: str, element_ref: str, text: str):
        """输入文本 - 正确的MCP调用语法"""
        print(f"⌨️  输入 {element_desc}: {text}")
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_type(
            element=element_desc,
            ref=element_ref,
            text=text
        )
        return result
    
    async def mcp_select_option(self, element_desc: str, element_ref: str, values: List[str]):
        """选择下拉框选项 - 正确的MCP调用语法"""
        print(f"📝 选择 {element_desc}: {values[0]}")
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_select_option(
            element=element_desc,
            ref=element_ref,
            values=values
        )
        return result
    
    async def mcp_click(self, element_desc: str, element_ref: str):
        """点击元素 - 正确的MCP调用语法"""
        print(f"🖱️  点击: {element_desc}")
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_click(
            element=element_desc,
            ref=element_ref
        )
        return result
    
    async def mcp_evaluate(self, description: str, script: str):
        """执行JavaScript - 正确的MCP调用语法"""
        print(f"⚡ 执行JavaScript: {description}")
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_evaluate(
            function=script
        )
        return result
    
    async def mcp_console_messages(self):
        """获取控制台消息 - 正确的MCP调用语法"""
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_console_messages()
        return result
    
    async def mcp_screenshot(self, filename: str):
        """截图 - 正确的MCP调用语法"""
        print(f"📷 截图: {filename}")
        # 正确的MCP工具调用语法
        result = await mcp_playwright_chrome_browser_take_screenshot(
            filename=f"{filename}.png"
        )
        return result

async def main():
    """主函数"""
    print("=" * 70)
    print("🎯 IT工作量评估系统 - Playwright MCP自动化测试")
    print("=" * 70)
    print("📋 测试特性:")
    print("   - 使用正确的MCP工具调用语法")
    print("   - 设置页面和窗口事件监听")
    print("   - 完整的表单填写测试")
    print("   - 实时监控控制台消息")
    print("=" * 70)
    
    # 创建测试实例并运行
    tester = MCPITWorkloadTestRunner()
    await tester.run_all_tests()

if __name__ == "__main__":
    # 运行异步主函数
    asyncio.run(main())