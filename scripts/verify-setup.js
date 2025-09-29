#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

console.log('🔍 驗證專案設定...\n')

const checks = [
  {
    name: '前端 package.json',
    path: 'frontend/package.json',
    required: true
  },
  {
    name: '後端 package.json', 
    path: 'backend/package.json',
    required: true
  },
  {
    name: 'Prisma schema',
    path: 'backend/prisma/schema.prisma',
    required: true
  },
  {
    name: '前端 TypeScript 配置',
    path: 'frontend/tsconfig.json',
    required: true
  },
  {
    name: '後端 TypeScript 配置',
    path: 'backend/tsconfig.json',
    required: true
  },
  {
    name: 'Tailwind 配置',
    path: 'frontend/tailwind.config.js',
    required: true
  },
  {
    name: 'Vite 配置',
    path: 'frontend/vite.config.ts',
    required: true
  },
  {
    name: 'tRPC 路由',
    path: 'backend/src/router/index.ts',
    required: true
  },
  {
    name: '前端主要組件',
    path: 'frontend/src/App.tsx',
    required: true
  },
  {
    name: '後端伺服器',
    path: 'backend/src/index.ts',
    required: true
  }
]

let passed = 0
let failed = 0

checks.forEach(check => {
  const fullPath = path.join(process.cwd(), check.path)
  const exists = fs.existsSync(fullPath)
  
  if (exists) {
    console.log(`✅ ${check.name}`)
    passed++
  } else {
    console.log(`❌ ${check.name} - 檔案不存在: ${check.path}`)
    failed++
  }
})

console.log(`\n📊 檢查結果: ${passed} 通過, ${failed} 失敗`)

if (failed === 0) {
  console.log('\n🎉 專案設定完成！')
  console.log('\n下一步:')
  console.log('1. 設定環境變數 (.env 檔案)')
  console.log('2. 安裝依賴: npm run install:all')
  console.log('3. 設定資料庫: npm run db:setup')
  console.log('4. 啟動開發伺服器: npm run dev')
} else {
  console.log('\n⚠️  請修復上述問題後重新執行驗證')
  process.exit(1)
}