const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class DeploymentPackageCreator {
    constructor() {
        this.packageName = 'electronic-signature-automation';
        this.version = '1.0.0';
        this.deployDir = path.join(process.cwd(), 'deployment');
        this.packageDir = path.join(this.deployDir, `${this.packageName}-${this.version}`);
    }

    // 创建部署目录结构
    createDirectoryStructure() {
        console.log('📁 创建部署目录结构...');
        
        const dirs = [
            this.deployDir,
            this.packageDir,
            path.join(this.packageDir, 'config'),
            path.join(this.packageDir, 'scripts'),
            path.join(this.packageDir, 'docs'),
            path.join(this.packageDir, 'test_files'),
            path.join(this.packageDir, 'logs')
        ];

        dirs.forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
        
        console.log('✅ 目录结构创建完成');
    }

    // 复制必要文件
    copyEssentialFiles() {
        console.log('📋 复制必要文件...');
        
        const fileMappings = [
            // 配置文件
            { src: 'config/integration_test_positions.json', dest: 'config/' },
            { src: 'config/stamp_positions.json', dest: 'config/' },
            { src: 'config/temp_stamp_config.json', dest: 'config/' },
            
            // 脚本文件
            { src: 'scripts/cli.js', dest: 'scripts/' },
            { src: 'scripts/document_parser.js', dest: 'scripts/' },
            { src: 'scripts/electronic_signature.js', dest: 'scripts/' },
            { src: 'scripts/electronic_signature_mcp.js', dest: 'scripts/' },
            { src: 'scripts/file_manager.js', dest: 'scripts/' },
            { src: 'scripts/integration_test.js', dest: 'scripts/' },
            { src: 'scripts/module_test.js', dest: 'scripts/' },
            { src: 'scripts/performance_test.js', dest: 'scripts/' },
            { src: 'scripts/signature_manager.js', dest: 'scripts/' },
            { src: 'scripts/stamp_automation.js', dest: 'scripts/' },
            { src: 'scripts/stamp_positioner.js', dest: 'scripts/' },
            { src: 'scripts/user_manager.js', dest: 'scripts/' },
            
            // 文档文件
            { src: 'PROJECT_SUMMARY.md', dest: 'docs/' },
            { src: 'USER_MANUAL.md', dest: 'docs/' },
            { src: 'docs/ACCEPTANCE_电子签章自动化测试.md', dest: 'docs/' },
            
            // 测试文件
            { src: 'test_document.txt', dest: 'test_files/' },
            { src: 'test_files/test_document.docx', dest: 'test_files/' },
            { src: 'test_files/test_document.pdf', dest: 'test_files/' }
        ];

        fileMappings.forEach(mapping => {
            const srcPath = path.join(process.cwd(), mapping.src);
            const destPath = path.join(this.packageDir, mapping.dest, path.basename(mapping.src));
            
            if (fs.existsSync(srcPath)) {
                fs.copyFileSync(srcPath, destPath);
                console.log(`✅ 复制: ${mapping.src}`);
            } else {
                console.log(`⚠️  文件不存在: ${mapping.src}`);
            }
        });

        console.log('✅ 文件复制完成');
    }

    // 创建package.json
    createPackageJson() {
        console.log('📦 创建部署包package.json...');
        
        const packageJson = {
            name: this.packageName,
            version: this.version,
            description: "电子签章自动化测试系统 - 部署包",
            main: "scripts/cli.js",
            scripts: {
                "start": "node scripts/cli.js",
                "test": "node scripts/cli.js test",
                "deploy": "node deploy.js"
            },
            dependencies: {
                "playwright": "^1.40.0",
                "mcp": "^0.6.0",
                "fs-extra": "^11.1.1",
                "archiver": "^5.3.1"
            },
            keywords: ["electronic-signature", "automation", "testing", "playwright"],
            author: "电子签章自动化团队",
            license: "MIT"
        };

        const packageJsonPath = path.join(this.packageDir, 'package.json');
        fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
        console.log('✅ package.json创建完成');
    }

    // 创建部署说明文档
    createDeploymentReadme() {
        console.log('📝 创建部署说明文档...');
        
        const readmeContent = `# 电子签章自动化测试系统 - 部署指南

## 系统概述
电子签章自动化测试系统是一个基于Playwright的自动化测试框架，专门用于电子文档签章功能的自动化测试。

## 部署要求
- Node.js 16.0.0 或更高版本
- npm 8.0.0 或更高版本
- 支持Playwright的浏览器环境

## 安装步骤

### 1. 解压部署包
\`\`\`bash
tar -xzf ${this.packageName}-${this.version}.tar.gz
cd ${this.packageName}-${this.version}
\`\`\`

### 2. 安装依赖
\`\`\`bash
npm install
\`\`\`

### 3. 安装Playwright浏览器
\`\`\`bash
npx playwright install
\`\`\`

### 4. 验证安装
\`\`\`bash
npm test
\`\`\`

## 使用说明

### 启动系统
\`\`\`bash
npm start
\`\`\`

### 运行测试
\`\`\`bash
npm test
\`\`\`

### 部署到生产环境
\`\`\`bash
npm run deploy
\`\`\`

## 目录结构
\`\`\`
deployment/
├── config/           # 配置文件
├── scripts/          # 脚本文件
├── docs/            # 文档
├── test_files/      # 测试文件
├── logs/            # 日志目录
├── package.json     # 依赖配置
└── README.md        # 本文件
\`\`\`

## 配置说明

### 主要配置文件
- \`config/stamp_positions.json\` - 签章位置配置
- \`config/integration_test_positions.json\` - 集成测试配置
- \`config/temp_stamp_config.json\` - 临时签章配置

## 故障排除

### 常见问题
1. **依赖安装失败**: 检查网络连接，使用国内镜像源
2. **浏览器安装失败**: 手动运行 \`npx playwright install chromium\`
3. **权限问题**: 确保对部署目录有读写权限

### 日志文件
- 系统日志: \`logs/automation.log\`
- 测试报告: \`logs/test-report.json\`
- 性能报告: \`logs/performance_report.json\`

## 技术支持
如有问题，请参考 \`docs/USER_MANUAL.md\` 用户手册或联系开发团队。

---
**版本**: ${this.version}  
**发布日期**: ${new Date().toLocaleDateString()}
`;

        const readmePath = path.join(this.packageDir, 'README.md');
        fs.writeFileSync(readmePath, readmeContent);
        console.log('✅ 部署说明文档创建完成');
    }

    // 创建压缩包
    createArchive() {
        console.log('🗜️ 创建部署压缩包...');
        
        try {
            const archiver = require('archiver');
            const output = fs.createWriteStream(
                path.join(this.deployDir, `${this.packageName}-${this.version}.tar.gz`)
            );
            const archive = archiver('tar', {
                gzip: true,
                gzipOptions: { level: 9 }
            });

            output.on('close', () => {
                console.log(`✅ 部署包创建完成: ${archive.pointer()} 字节`);
                console.log(`📦 部署包位置: ${path.join(this.deployDir, `${this.packageName}-${this.version}.tar.gz`)}`);
            });

            archive.on('error', (err) => {
                throw err;
            });

            archive.pipe(output);
            archive.directory(this.packageDir, this.packageName);
            archive.finalize();
            
        } catch (error) {
            console.log('⚠️  archiver模块未安装，跳过压缩包创建');
            console.log('💡 提示: 运行 npm install archiver 安装压缩功能');
        }
    }

    // 生成部署清单
    generateManifest() {
        console.log('📄 生成部署清单...');
        
        const manifest = {
            package: this.packageName,
            version: this.version,
            created: new Date().toISOString(),
            files: [],
            dependencies: ["playwright", "mcp", "fs-extra", "archiver"],
            totalSize: 0
        };

        // 计算文件大小和清单
        const calculateSize = (dir) => {
            const files = fs.readdirSync(dir, { withFileTypes: true });
            files.forEach(file => {
                const fullPath = path.join(dir, file.name);
                if (file.isDirectory()) {
                    calculateSize(fullPath);
                } else {
                    const stats = fs.statSync(fullPath);
                    manifest.files.push({
                        path: path.relative(this.packageDir, fullPath),
                        size: stats.size,
                        modified: stats.mtime.toISOString()
                    });
                    manifest.totalSize += stats.size;
                }
            });
        };

        calculateSize(this.packageDir);
        
        const manifestPath = path.join(this.deployDir, 'deployment-manifest.json');
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        console.log('✅ 部署清单生成完成');
    }

    // 主执行方法
    async run() {
        console.log('🚀 开始创建电子签章自动化测试系统部署包\n');
        
        try {
            this.createDirectoryStructure();
            this.copyEssentialFiles();
            this.createPackageJson();
            this.createDeploymentReadme();
            this.generateManifest();
            this.createArchive();
            
            console.log('\n🎉 部署包创建完成！');
            console.log('📋 下一步操作:');
            console.log('   1. 检查 deployment/deployment-manifest.json 查看文件清单');
            console.log('   2. 部署包位置: deployment/electronic-signature-automation-1.0.0.tar.gz');
            console.log('   3. 参考 deployment/README.md 进行部署');
            
        } catch (error) {
            console.error('❌ 创建部署包时发生错误:', error.message);
        }
    }
}

// 执行部署包创建
if (require.main === module) {
    const creator = new DeploymentPackageCreator();
    creator.run();
}

module.exports = DeploymentPackageCreator;