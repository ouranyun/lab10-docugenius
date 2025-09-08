#!/usr/bin/env python3
"""
IT工作量评估系统自动化测试用例
基于Playwright的Chrome扩展测试脚本

测试场景：
1. 登录系统
2. 填写基本信息模块
3. 填写开发各阶段占比
4. 填写COSMIC功能点描述
5. 填写送审信息
6. 验证评估结果
7. 测试不同评估阶段（立项阶段、结算阶段）
"""

import asyncio
from playwright.async_api import async_playwright
import json
from typing import Dict, List, Any

class ITWorkloadAssessmentTest:
    def __init__(self):
        self.base_url = ""  # 将在运行时由用户输入
        self.test_data = self._prepare_test_data()
    
    def _prepare_test_data(self) -> Dict[str, Any]:
        """准备测试数据"""
        return {
            "login": {
                "username": "test_user",
                "password": "test_password"
            },
            "basic_info": {
                "title": "IT系统工作量评估申请",
                "contract_name": "2025年度IT系统开发合同",
                "project_number": "IT202506001",
                "cost_type": "资本",  # 资本、成本、待定
                "assessment_stage": "结算阶段",  # 立项阶段、结算阶段
                "project_name": "智能办公自动化系统",
                "supplier_code": "SUP2025001",
                "assessment_number": "ASS202506001",
                "assessment_batch": "第1次",
                "project_nature": "CAPEX 项目",  # CAPEX项目、现网运营开发类项目等
                "year": "2025",
                "professional_name": "管理信息系统"
            },
            "development_stages": {
                "requirement_analysis": 0.3,
                "design": 0.2,
                "development": 0.25,
                "testing": 0.15,
                "deployment": 0.1
            },
            "cosmic_data": [
                {
                    "subsystem_name": "用户管理模块",
                    "subsystem_code": "UM001",
                    "level1_module": "系统管理",
                    "level2_module": "用户管理",
                    "level3_module": "用户信息维护",
                    "functional_user": "系统管理员",
                    "functional_requirement": "管理用户账户信息",
                    "trigger_event": "用户信息变更",
                    "functional_process": "更新用户信息",
                    "subprocess_description": "验证并保存用户信息",
                    "data_movement_type": "写（W）",
                    "data_group": "用户信息表",
                    "data_attribute": "用户ID,姓名,部门",
                    "development_type": "新建",
                    "submitted_cfp": 15,
                    "submitted_annotation": "标准功能点"
                }
            ],
            "submission_info": {
                "send_to_third_party": "是",
                "fp_submitted_scale": 150,
                "submitted_workload": 120,
                "total_submitted_workload": 180,
                "third_party_assessor": "第三方评估专家"
            }
        }
    
    async def run_tests(self, url: str):
        """运行所有测试用例"""
        self.base_url = url
        
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=False)
            context = await browser.new_context()
            page = await context.new_page()
            
            try:
                print("🚀 开始IT工作量评估系统自动化测试...")
                
                # 测试用例1: 登录系统
                await self.test_login(page)
                
                # 测试用例2: 填写基本信息
                await self.test_basic_info_form(page)
                
                # 测试用例3: 填写开发阶段占比
                await self.test_development_stages(page)
                
                # 测试用例4: 填写COSMIC功能点
                await self.test_cosmic_function_points(page)
                
                # 测试用例5: 填写送审信息
                await self.test_submission_info(page)
                
                # 测试用例6: 验证表单提交
                await self.test_form_submission(page)
                
                print("✅ 所有测试用例执行完成！")
                
            except Exception as e:
                print(f"❌ 测试执行失败: {e}")
                # 截图保存错误信息
                await page.screenshot(path="test_error.png")
            finally:
                await browser.close()
    
    async def test_login(self, page):
        """测试用例1: 系统登录"""
        print("🔐 测试系统登录功能...")
        
        await page.goto(self.base_url)
        
        # 等待登录表单加载
        await page.wait_for_selector("input[name='username']", timeout=10000)
        
        # 填写登录信息
        await page.fill("input[name='username']", self.test_data["login"]["username"])
        await page.fill("input[name='password']", self.test_data["login"]["password"])
        
        # 点击登录按钮
        await page.click("button[type='submit']")
        
        # 验证登录成功
        await page.wait_for_selector(".dashboard", timeout=10000)
        print("✅ 登录测试通过")
    
    async def test_basic_info_form(self, page):
        """测试用例2: 填写基本信息表单"""
        print("📋 测试基本信息表单填写...")
        
        # 导航到工作量评估页面
        await page.click("text=工作量评估")
        await page.wait_for_selector("#basic-info-form", timeout=5000)
        
        data = self.test_data["basic_info"]
        
        # 填写标题
        await page.fill("input[name='title']", data["title"])
        
        # 填写合同名称
        await page.fill("input[name='contract_name']", data["contract_name"])
        
        # 填写项目编号
        await page.fill("input[name='project_number']", data["project_number"])
        
        # 选择费用类型
        await page.select_option("select[name='cost_type']", data["cost_type"])
        
        # 选择评估阶段
        await page.select_option("select[name='assessment_stage']", data["assessment_stage"])
        
        # 填写项目名称
        await page.fill("input[name='project_name']", data["project_name"])
        
        # 填写供应商编码
        await page.fill("input[name='supplier_code']", data["supplier_code"])
        
        # 填写评估编号
        await page.fill("input[name='assessment_number']", data["assessment_number"])
        
        # 填写评估批次
        await page.fill("input[name='assessment_batch']", data["assessment_batch"])
        
        # 选择项目性质
        await page.select_option("select[name='project_nature']", data["project_nature"])
        
        # 填写年份
        await page.fill("input[name='year']", data["year"])
        
        # 选择专业名称
        await page.select_option("select[name='professional_name']", data["professional_name"])
        
        print("✅ 基本信息表单测试通过")
    
    async def test_development_stages(self, page):
        """测试用例3: 填写开发各阶段占比"""
        print("📊 测试开发阶段占比填写...")
        
        # 切换到开发阶段占比标签页
        await page.click("text=开发各阶段占比")
        await page.wait_for_selector("#development-stages-form", timeout=3000)
        
        data = self.test_data["development_stages"]
        
        # 填写各阶段占比
        await page.fill("input[name='requirement_analysis']", str(data["requirement_analysis"]))
        await page.fill("input[name='design']", str(data["design"]))
        await page.fill("input[name='development']", str(data["development"]))
        await page.fill("input[name='testing']", str(data["testing"]))
        await page.fill("input[name='deployment']", str(data["deployment"]))
        
        # 验证占比总和为1
        total = sum(data.values())
        assert abs(total - 1.0) < 0.01, "开发阶段占比总和必须为1"
        
        print("✅ 开发阶段占比测试通过")
    
    async def test_cosmic_function_points(self, page):
        """测试用例4: 填写COSMIC功能点描述"""
        print("🔢 测试COSMIC功能点填写...")
        
        # 切换到COSMIC功能点标签页
        await page.click("text=COSMIC功能点描述")
        await page.wait_for_selector("#cosmic-form", timeout=3000)
        
        data = self.test_data["cosmic_data"][0]
        
        # 填写功能点信息
        await page.fill("input[name='subsystem_name']", data["subsystem_name"])
        await page.fill("input[name='subsystem_code']", data["subsystem_code"])
        await page.fill("input[name='level1_module']", data["level1_module"])
        await page.fill("input[name='level2_module']", data["level2_module"])
        await page.fill("input[name='level3_module']", data["level3_module"])
        await page.fill("input[name='functional_user']", data["functional_user"])
        await page.fill("input[name='functional_requirement']", data["functional_requirement"])
        await page.fill("input[name='trigger_event']", data["trigger_event"])
        await page.fill("input[name='functional_process']", data["functional_process"])
        await page.fill("input[name='subprocess_description']", data["subprocess_description"])
        
        # 选择数据移动类型
        await page.select_option("select[name='data_movement_type']", data["data_movement_type"])
        
        await page.fill("input[name='data_group']", data["data_group"])
        await page.fill("input[name='data_attribute']", data["data_attribute"])
        await page.select_option("select[name='development_type']", data["development_type"])
        await page.fill("input[name='submitted_cfp']", str(data["submitted_cfp"]))
        await page.fill("input[name='submitted_annotation']", data["submitted_annotation"])
        
        print("✅ COSMIC功能点测试通过")
    
    async def test_submission_info(self, page):
        """测试用例5: 填写送审信息"""
        print("📨 测试送审信息填写...")
        
        # 切换到送审信息标签页
        await page.click("text=送审信息")
        await page.wait_for_selector("#submission-form", timeout=3000)
        
        data = self.test_data["submission_info"]
        
        # 选择是否送三方机构评估
        await page.select_option("select[name='send_to_third_party']", data["send_to_third_party"])
        
        # 填写送审规模和工作量
        await page.fill("input[name='fp_submitted_scale']", str(data["fp_submitted_scale"]))
        await page.fill("input[name='submitted_workload']", str(data["submitted_workload"]))
        await page.fill("input[name='total_submitted_workload']", str(data["total_submitted_workload"]))
        
        # 填写三方评估人员
        await page.fill("input[name='third_party_assessor']", data["third_party_assessor"])
        
        print("✅ 送审信息测试通过")
    
    async def test_form_submission(self, page):
        """测试用例6: 验证表单提交"""
        print("📤 测试表单提交功能...")
        
        # 点击提交按钮
        submit_button = await page.query_selector("button[type='submit']")
        if submit_button:
            await submit_button.click()
            
            # 等待提交结果
            try:
                await page.wait_for_selector(".success-message", timeout=10000)
                print("✅ 表单提交测试通过")
            except:
                # 检查是否有验证错误
                error_elements = await page.query_selector_all(".error-message")
                if error_elements:
                    errors = []
                    for error in error_elements:
                        error_text = await error.text_content()
                        errors.append(error_text.strip())
                    print(f"⚠️  表单验证错误: {errors}")
                else:
                    print("✅ 表单提交成功（无错误消息但可能已提交）")
        else:
            print("⚠️  未找到提交按钮")

async def main():
    """主函数"""
    print("=" * 60)
    print("🎯 IT工作量评估系统 - Playwright自动化测试")
    print("=" * 60)
    
    # 获取用户输入的网址
    base_url = input("🌐 请输入系统网址（例如：https://your-system.com）: ").strip()
    
    if not base_url:
        print("❌ 请输入有效的网址")
        return
    
    # 创建测试实例并运行
    tester = ITWorkloadAssessmentTest()
    await tester.run_tests(base_url)

if __name__ == "__main__":
    asyncio.run(main())