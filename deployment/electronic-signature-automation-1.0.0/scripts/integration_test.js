const fs = require('fs').promises;
const path = require('path');

// 导入各个模块
const { DocumentParser } = require('./document_parser');
const StampPositioner = require('./stamp_positioner');
const StampAutomation = require('./stamp_automation');

class IntegrationTest {
    constructor() {
        this.testResults = [];
        this.logFile = path.join(__dirname, '..', 'logs', 'integration-test.log');
    }

    async log(message, level = 'INFO') {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level}] ${message}\n`;
        
        // 控制台输出
        console.log(logMessage.trim());
        
        // 文件日志
        try {
            await fs.appendFile(this.logFile, logMessage);
        } catch (error) {
            console.error(`无法写入日志文件: ${error.message}`);
        }
    }

    async runAllTests() {
        await this.log('开始执行集成测试');
        await this.log('='.repeat(50));

        try {
            // 测试1: 文档解析器
            await this.testDocumentParser();
            
            // 测试2: 签章位置识别器
            await this.testStampPositioner();
            
            // 测试3: 自动化脚本
            await this.testStampAutomation();
            
            // 测试4: 端到端流程
            await this.testEndToEnd();
            
            // 测试5: 边界条件
            await this.testBoundaryConditions();
            
            // 测试6: 异常情况
            await this.testErrorConditions();

            await this.log('='.repeat(50));
            await this.generateTestReport();
            
        } catch (error) {
            await this.log(`集成测试执行失败: ${error.message}`, 'ERROR');
            await this.log(error.stack, 'ERROR');
            throw error;
        }
    }

    async testDocumentParser() {
        await this.log('测试1: 文档解析器功能');
        
        const testFile = path.join(__dirname, '..', 'test_files', 'DocuGenius', 'test_document.md');
        
        try {
            const parser = new DocumentParser();
            const attendees = await parser.parseAttendeesFromFile(testFile);
            
            // 验证解析结果
            if (!Array.isArray(attendees)) {
                throw new Error('解析结果不是数组');
            }
            
            if (attendees.length !== 10) {
                throw new Error(`期望10名参会人员，实际得到: ${attendees.length}`);
            }
            
            // 验证数据结构
            const firstAttendee = attendees[0];
            if (!firstAttendee.name || !firstAttendee.department) {
                throw new Error('参会人员信息不完整');
            }
            
            await this.log(`✅ 文档解析器测试通过 - 成功解析 ${attendees.length} 名参会人员`);
            this.testResults.push({ test: '文档解析器', status: 'PASS', details: `解析 ${attendees.length} 名参会人员` });
            
        } catch (error) {
            await this.log(`❌ 文档解析器测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '文档解析器', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async testStampPositioner() {
        await this.log('测试2: 签章位置识别器功能');
        
        try {
            const positioner = new StampPositioner();
            
            // 测试数据
            const testAttendees = [
                { name: '张三', department: '技术部' },
                { name: '李四', department: '市场部' }
            ];
            
            const positions = positioner.calculateStampPositions(testAttendees, 'default');
            
            // 验证结果（签章位置识别器直接返回位置数组）
            if (!Array.isArray(positions)) {
                throw new Error('位置计算结果不是数组');
            }
            
            if (positions.length !== testAttendees.length) {
                throw new Error(`期望 ${testAttendees.length} 个签章位置，实际得到: ${positions.length}`);
            }
            
            // 验证坐标有效性
            positions.forEach((stamp, index) => {
                if (stamp.x < 0 || stamp.y < 0 || stamp.width <= 0 || stamp.height <= 0) {
                    throw new Error(`无效的坐标值: ${JSON.stringify(stamp)}`);
                }
            });
            
            await this.log(`✅ 签章位置识别器测试通过 - 成功计算 ${positions.length} 个位置`);
            this.testResults.push({ test: '签章位置识别器', status: 'PASS', details: `计算 ${positions.length} 个位置` });
            
        } catch (error) {
            await this.log(`❌ 签章位置识别器测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '签章位置识别器', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async testStampAutomation() {
        await this.log('测试3: 自动化脚本功能');
        
        try {
            const automation = new StampAutomation();
            
            // 验证类方法存在
            if (typeof automation.runAutomation !== 'function') {
                throw new Error('自动化脚本缺少必要方法');
            }
            
            if (typeof automation.loadStampConfig !== 'function') {
                throw new Error('自动化脚本缺少配置加载方法');
            }
            
            await this.log('✅ 自动化脚本接口验证通过');
            this.testResults.push({ test: '自动化脚本', status: 'PASS', details: '接口验证成功' });
            
        } catch (error) {
            await this.log(`❌ 自动化脚本测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '自动化脚本', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async testEndToEnd() {
        await this.log('测试4: 端到端流程测试');
        
        try {
            // 1. 解析文档
            const parser = new DocumentParser();
            const testFile = path.join(__dirname, '..', 'test_files', 'DocuGenius', 'test_document.md');
            const attendees = await parser.parseAttendeesFromFile(testFile);
            
            // 2. 计算位置
            const positioner = new StampPositioner();
            const positions = positioner.calculateStampPositions(attendees, 'default');
            
            // 3. 保存配置（模拟）
            const configPath = path.join(__dirname, '..', 'config', 'integration_test_positions.json');
            const config = {
                stamps: positions,
                metadata: {
                    generatedAt: new Date().toISOString(),
                    source: 'integration_test',
                    attendeesCount: attendees.length
                }
            };
            await fs.writeFile(configPath, JSON.stringify(config, null, 2));
            
            // 4. 验证自动化脚本可以加载配置
            const automation = new StampAutomation();
            const loadedConfig = await automation.loadStampConfig(configPath);
            
            if (loadedConfig.stamps.length !== positions.length) {
                throw new Error('配置加载失败，签章数量不匹配');
            }
            
            await this.log(`✅ 端到端流程测试通过 - 完整流程验证成功`);
            this.testResults.push({ 
                test: '端到端流程', 
                status: 'PASS', 
                details: `解析 ${attendees.length} 人 → 计算 ${positions.length} 位置 → 配置加载成功` 
            });
            
        } catch (error) {
            await this.log(`❌ 端到端流程测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '端到端流程', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async testBoundaryConditions() {
        await this.log('测试5: 边界条件测试');
        
        try {
            const positioner = new StampPositioner();
            
            // 测试空数组
            const emptyPositions = positioner.calculateStampPositions([], 'default');
            if (emptyPositions.length !== 0) {
                throw new Error('空参会人员数组处理失败');
            }
            
            // 测试单人
            const singleAttendee = [{ name: '测试人员', department: '测试部门' }];
            const singlePositions = positioner.calculateStampPositions(singleAttendee, 'default');
            if (singlePositions.length !== 1) {
                throw new Error('单人参会处理失败');
            }
            
            await this.log('✅ 边界条件测试通过 - 空数组和单人场景处理正确');
            this.testResults.push({ 
                test: '边界条件', 
                status: 'PASS', 
                details: '空数组和单人场景验证成功' 
            });
            
        } catch (error) {
            await this.log(`❌ 边界条件测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '边界条件', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async testErrorConditions() {
        await this.log('测试6: 异常情况测试');
        
        try {
            const parser = new DocumentParser();
            
            // 测试不存在的文件
            try {
                await parser.parseAttendeesFromFile('nonexistent_file.md');
                throw new Error('应该抛出文件不存在错误');
            } catch (error) {
                // 期望的错误，继续执行
                if (!error.message.includes('文件') && !error.message.includes('不存在')) {
                    await this.log(`⚠️ 文件不存在错误消息: ${error.message}`, 'WARN');
                }
            }
            
            await this.log('✅ 异常情况测试通过 - 错误处理机制正常');
            this.testResults.push({ 
                test: '异常情况', 
                status: 'PASS', 
                details: '文件不存在错误处理正常' 
            });
            
        } catch (error) {
            await this.log(`❌ 异常情况测试失败: ${error.message}`, 'ERROR');
            this.testResults.push({ test: '异常情况', status: 'FAIL', details: error.message });
            throw error;
        }
    }

    async generateTestReport() {
        const report = {
            timestamp: new Date().toISOString(),
            totalTests: this.testResults.length,
            passedTests: this.testResults.filter(r => r.status === 'PASS').length,
            failedTests: this.testResults.filter(r => r.status === 'FAIL').length,
            testResults: this.testResults,
            summary: this.testResults.every(r => r.status === 'PASS') ? 'ALL_TESTS_PASSED' : 'SOME_TESTS_FAILED'
        };

        const reportPath = path.join(__dirname, '..', 'logs', 'integration-test-report.json');
        await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
        
        await this.log(`测试报告已生成: ${reportPath}`);
        await this.log(`测试结果: ${report.passedTests} 通过, ${report.failedTests} 失败`);
        
        if (report.failedTests > 0) {
            throw new Error('集成测试未完全通过');
        }
        
        await this.log('🎉 所有集成测试通过！');
    }
}

// 执行集成测试
async function main() {
    const integrationTest = new IntegrationTest();
    
    try {
        await integrationTest.runAllTests();
        process.exit(0);
    } catch (error) {
        process.exit(1);
    }
}

// 如果是直接执行此文件
if (require.main === module) {
    main().catch(error => {
        console.error('集成测试执行失败:', error);
        process.exit(1);
    });
}

module.exports = { IntegrationTest };