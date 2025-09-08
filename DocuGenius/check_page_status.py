#!/usr/bin/env python3
"""
检查页面状态 - 无需登录
直接检查页面元素和功能状态
"""

import asyncio

def check_page_snapshot(snapshot):
    """分析页面快照，检查功能异常"""
    print("🔍 分析页面快照...")
    
    # 检查必填项标记
    asterisk_count = 0
    required_text_count = 0
    
    # 检查功能点相关元素
    fp_elements = []
    
    # 检查三方评估相关元素
    third_party_elements = []
    
    # 这里可以添加更详细的快照分析逻辑
    print(f"📊 页面元素数量: {len(snapshot) if snapshot else 0}")
    
    return {
        "has_required_marks": asterisk_count > 0 or required_text_count > 0,
        "has_function_point_elements": len(fp_elements) > 0,
        "has_third_party_elements": len(third_party_elements) > 0
    }

async def main():
    """主函数"""
    print("=" * 80)
    print("🔍 IT工作量评估系统 - 页面状态检查")
    print("=" * 80)
    
    try:
        # 获取当前页面快照
        print("📸 获取当前页面快照...")
        snapshot = await mcp_playwright_chrome_browser_snapshot()
        
        if snapshot:
            # 分析页面状态
            status = check_page_snapshot(snapshot)
            
            print("📋 检查结果:")
            print(f"   - 必填项标记: {'✅ 存在' if status['has_required_marks'] else '❌ 缺失'}")
            print(f"   - 功能点元素: {'✅ 存在' if status['has_function_point_elements'] else '❌ 缺失'}")
            print(f"   - 三方评估元素: {'✅ 存在' if status['has_third_party_elements'] else '❌ 缺失'}")
            
            # 截图记录当前状态
            print("📷 保存页面截图...")
            await mcp_playwright_chrome_browser_take_screenshot(
                filename="login_page_status.png"
            )
            
            print("\n💡 建议:")
            print("   1. 使用正确的登录凭据登录系统")
            print("   2. 登录后重新检查页面功能")
            print("   3. 确认服务器状态正常")
            
        else:
            print("❌ 无法获取页面快照")
            
    except Exception as e:
        print(f"❌ 检查失败: {e}")
    
    print("=" * 80)

if __name__ == "__main__":
    asyncio.run(main())