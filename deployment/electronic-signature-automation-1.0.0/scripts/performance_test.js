#!/usr/bin/env node

const { performance } = require('perf_hooks');
const fs = require('fs');
const path = require('path');

// 导入核心模块
const FileManager = require('./file_manager');
const UserManager = require('./user_manager');
const SignatureManager = require('./signature_manager');

// 性能测试配置
const TEST_DOCUMENT = './test_document.txt';
const TEST_USERS = ['user1', 'user2', 'user3'];
const ITERATIONS = 3; // 每个测试运行3次取平均值

class PerformanceTest {
    constructor() {
        this.fileManager = new FileManager();
        this.userManager = new UserManager();
        this.signatureManager = new SignatureManager();
        this.results = [];
    }

    async initialize() {
        // 初始化SignatureManager模块
        await this.signatureManager.initializeModules();
    }

    async runAllTests() {
        console.log('🚀 开始性能测试...\n');

        // 测试1: 文件读取性能
        await this.testFileReadPerformance();
        
        // 测试2: 用户信息获取性能
        await this.testUserInfoPerformance();
        
        // 测试3: 签名位置计算性能
        await this.testSignaturePositionPerformance();
        
        // 测试4: 完整流程性能
        await this.testFullWorkflowPerformance();

        // 输出性能报告
        this.generateReport();
    }

    async testFileReadPerformance() {
        console.log('📊 测试1: 文件读取性能');
        
        const times = [];
        for (let i = 0; i < ITERATIONS; i++) {
            const start = performance.now();
            
            const content = await this.fileManager.readFile(TEST_DOCUMENT);
            const info = this.fileManager.getFileInfo(TEST_DOCUMENT);
            
            const end = performance.now();
            times.push(end - start);
        }

        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        this.results.push({
            test: '文件读取',
            avgTime: avgTime,
            minTime: Math.min(...times),
            maxTime: Math.max(...times),
            iterations: ITERATIONS
        });

        console.log(`   平均时间: ${avgTime.toFixed(2)}ms`);
        console.log(`   最小时长: ${Math.min(...times).toFixed(2)}ms`);
        console.log(`   最大时长: ${Math.max(...times).toFixed(2)}ms\n`);
    }

    async testUserInfoPerformance() {
        console.log('👥 测试2: 用户信息获取性能');
        
        const times = [];
        for (let i = 0; i < ITERATIONS; i++) {
            const start = performance.now();
            
            // 使用正确的UserManager接口
            const currentUser = this.userManager.getCurrentUser();
            const hasPermission = this.userManager.hasPermission('sign_document');
            
            const end = performance.now();
            times.push(end - start);
        }

        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        this.results.push({
            test: '用户信息获取',
            avgTime: avgTime,
            minTime: Math.min(...times),
            maxTime: Math.max(...times),
            iterations: ITERATIONS
        });

        console.log(`   平均时间: ${avgTime.toFixed(2)}ms`);
        console.log(`   最小时长: ${Math.min(...times).toFixed(2)}ms`);
        console.log(`   最大时长: ${Math.max(...times).toFixed(2)}ms\n`);
    }

    async testSignaturePositionPerformance() {
        console.log('📍 测试3: 签名位置计算性能');
        
        const content = await this.fileManager.readFile(TEST_DOCUMENT);
        const times = [];
        
        for (let i = 0; i < ITERATIONS; i++) {
            const start = performance.now();
            
            const positions = this.signatureManager.calculateStampPositions(TEST_USERS);
            
            const end = performance.now();
            times.push(end - start);
        }

        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        this.results.push({
            test: '签名位置计算',
            avgTime: avgTime,
            minTime: Math.min(...times),
            maxTime: Math.max(...times),
            iterations: ITERATIONS
        });

        console.log(`   平均时间: ${avgTime.toFixed(2)}ms`);
        console.log(`   最小时长: ${Math.min(...times).toFixed(2)}ms`);
        console.log(`   最大时长: ${Math.max(...times).toFixed(2)}ms\n`);
    }

    async testFullWorkflowPerformance() {
        console.log('🔄 测试4: 完整流程性能');
        
        const times = [];
        for (let i = 0; i < ITERATIONS; i++) {
            const start = performance.now();
            
            // 完整流程: 读取文件 → 获取用户信息 → 计算签名位置
            const content = await this.fileManager.readFile(TEST_DOCUMENT);
            
            const currentUser = this.userManager.getCurrentUser();
            const hasPermission = this.userManager.hasPermission('sign_document');
            
            const positions = this.signatureManager.calculateStampPositions(TEST_USERS);
            
            const end = performance.now();
            times.push(end - start);
        }

        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        this.results.push({
            test: '完整流程',
            avgTime: avgTime,
            minTime: Math.min(...times),
            maxTime: Math.max(...times),
            iterations: ITERATIONS
        });

        console.log(`   平均时间: ${avgTime.toFixed(2)}ms`);
        console.log(`   最小时长: ${Math.min(...times).toFixed(2)}ms`);
        console.log(`   最大时长: ${Math.max(...times).toFixed(2)}ms\n`);
    }

    generateReport() {
        console.log('📈 性能测试报告');
        console.log('='.repeat(50));
        
        this.results.forEach(result => {
            console.log(`\n${result.test}:`);
            console.log(`   平均响应时间: ${result.avgTime.toFixed(2)}ms`);
            console.log(`   性能范围: ${result.minTime.toFixed(2)}ms - ${result.maxTime.toFixed(2)}ms`);
            console.log(`   测试次数: ${result.iterations}`);
        });

        // 计算总体性能指标
        const totalAvg = this.results.reduce((sum, result) => sum + result.avgTime, 0) / this.results.length;
        console.log(`\n📊 总体平均性能: ${totalAvg.toFixed(2)}ms`);
        
        // 识别性能瓶颈
        const bottleneck = this.results.reduce((max, result) => 
            result.avgTime > max.avgTime ? result : max
        );
        console.log(`🔍 性能瓶颈: ${bottleneck.test} (${bottleneck.avgTime.toFixed(2)}ms)`);

        // 保存报告到文件
        this.saveReportToFile();
    }

    saveReportToFile() {
        const report = {
            timestamp: new Date().toISOString(),
            results: this.results,
            summary: {
                totalTests: this.results.length,
                overallAvg: this.results.reduce((sum, result) => sum + result.avgTime, 0) / this.results.length,
                bottleneck: this.results.reduce((max, result) => 
                    result.avgTime > max.avgTime ? result : max
                )
            }
        };

        const reportPath = './logs/performance_report.json';
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
        console.log(`\n📁 性能报告已保存至: ${reportPath}`);
    }
}

// 执行性能测试
async function main() {
    try {
        const test = new PerformanceTest();
        await test.initialize(); // 先初始化模块
        await test.runAllTests();
        
        console.log('\n✅ 性能测试完成！');
        process.exit(0);
    } catch (error) {
        console.error('❌ 性能测试失败:', error.message);
        process.exit(1);
    }
}

// 如果是直接运行此脚本
if (require.main === module) {
    main();
}

module.exports = PerformanceTest;