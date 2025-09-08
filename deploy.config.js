// 电子签章自动化测试系统 - 部署配置文件
module.exports = {
  // 系统基本信息
  system: {
    name: '电子签章自动化测试系统',
    version: '1.0.0',
    description: '基于Playwright的电子签章自动化测试工具',
    author: '开发团队',
    license: 'MIT'
  },

  // 部署配置
  deployment: {
    // 目标环境
    environments: {
      development: {
        nodeEnv: 'development',
        debug: true,
        logLevel: 'debug'
      },
      production: {
        nodeEnv: 'production',
        debug: false,
        logLevel: 'info'
      }
    },

    // 文件包含列表
    includeFiles: [
      'package.json',
      'package-lock.json',
      'scripts/**/*.js',
      'config/**/*.json',
      'docs/**/*.md',
      'README.md',
      'LICENSE'
    ],

    // 排除文件列表
    excludeFiles: [
      'node_modules/**',
      'logs/**',
      '.git/**',
      '.DS_Store',
      '*.log',
      '*.tmp'
    ],

    // 部署前检查项
    preDeployChecks: [
      'node --version',
      'npm --version',
      'npm test',
      'node scripts/cli.js status'
    ]
  },

  // 系统依赖
  dependencies: {
    node: '>=16.0.0',
    npm: '>=8.0.0',
    browsers: ['chrome']
  },

  // 启动配置
  startup: {
    main: 'scripts/cli.js',
    commands: {
      start: 'node scripts/cli.js run',
      test: 'node scripts/cli.js test',
      status: 'node scripts/cli.js status',
      help: 'node scripts/cli.js help'
    }
  },

  // 日志配置
  logging: {
    level: 'info',
    directory: './logs',
    maxSize: '10MB',
    maxFiles: 10
  }
};