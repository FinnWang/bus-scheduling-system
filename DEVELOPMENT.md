# 開發指南

## 開發環境設定

### 1. 環境需求
- Node.js 18 或更高版本
- npm 或 yarn
- PostgreSQL 資料庫或 Supabase 帳號

### 2. 本地開發設定

#### 安裝依賴
```bash
# 安裝根目錄依賴
npm install

# 安裝所有子專案依賴
npm run install:all
```

#### 環境變數設定
```bash
# 後端環境變數
cd backend
cp .env.example .env
# 編輯 .env 檔案，設定 DATABASE_URL

# 前端環境變數
cd ../frontend
cp .env.example .env
# 編輯 .env 檔案，設定 API 端點
```

#### 資料庫設定
```bash
cd backend

# 生成 Prisma 客戶端
npm run db:generate

# 推送資料庫結構到開發資料庫
npm run db:push

# 建立測試資料
npm run db:seed
```

#### 啟動開發伺服器
```bash
# 同時啟動前後端 (推薦)
npm run dev

# 或分別啟動
npm run dev:backend  # 後端: http://localhost:3000
npm run dev:frontend # 前端: http://localhost:5173
```

## 專案架構

### 前端架構 (frontend/)
```
src/
├── components/          # 可重用組件
│   ├── ui/             # 基礎 UI 組件
│   ├── scheduling/     # 排班相關組件
│   └── forms/          # 表單組件
├── pages/              # 頁面組件
├── stores/             # Zustand 狀態管理
├── types/              # TypeScript 類型定義
├── utils/              # 工具函數
└── hooks/              # 自定義 React Hooks
```

### 後端架構 (backend/)
```
src/
├── router/             # tRPC 路由定義
│   ├── drivers.ts      # 司機管理 API
│   ├── buses.ts        # 公車管理 API
│   ├── shifts.ts       # 班次管理 API
│   └── schedules.ts    # 排班管理 API
├── lib/                # 共用函式庫
│   ├── prisma.ts       # Prisma 客戶端
│   └── trpc.ts         # tRPC 設定
├── context.ts          # tRPC 上下文
└── index.ts            # 應用程式入口
```

## 開發工作流程

### 1. 功能開發
1. 從 `main` 分支建立功能分支
2. 實作功能 (前端 + 後端)
3. 測試功能
4. 提交 Pull Request

### 2. 資料庫變更
```bash
# 修改 schema.prisma 後
npm run db:generate  # 重新生成客戶端
npm run db:push      # 推送變更到開發資料庫

# 生產環境使用遷移
npm run db:migrate   # 建立遷移檔案
```

### 3. API 開發
1. 在對應的路由檔案中新增 tRPC 程序
2. 使用 Zod 定義輸入驗證
3. 前端會自動獲得型別安全的 API 呼叫

### 4. 前端組件開發
1. 建立組件在適當的目錄
2. 使用 TypeScript 定義 props
3. 使用 Tailwind CSS 進行樣式設計
4. 使用 tRPC hooks 進行 API 呼叫

## 程式碼規範

### TypeScript
- 使用嚴格模式
- 為所有函數和組件定義型別
- 避免使用 `any` 型別

### React
- 使用函數組件和 Hooks
- 組件名稱使用 PascalCase
- 檔案名稱使用 PascalCase (組件) 或 camelCase (工具)

### CSS
- 優先使用 Tailwind CSS 類別
- 自定義樣式放在 `index.css` 的 `@layer` 中
- 響應式設計優先考慮桌面 (1920x1080)

### API
- 使用 tRPC 進行型別安全的 API 開發
- 所有輸入使用 Zod 驗證
- 錯誤處理要提供有意義的訊息

## 測試

### 單元測試
```bash
# 前端測試 (未來實作)
cd frontend
npm run test

# 後端測試 (未來實作)
cd backend
npm run test
```

### 手動測試
1. 啟動開發伺服器
2. 測試各項功能
3. 檢查瀏覽器控制台是否有錯誤
4. 測試不同螢幕解析度

## 除錯

### 常見問題

#### 1. 資料庫連線失敗
- 檢查 `DATABASE_URL` 是否正確
- 確認資料庫服務是否運行
- 檢查網路連線

#### 2. tRPC 型別錯誤
- 確認後端 API 已啟動
- 重新啟動前端開發伺服器
- 檢查 import 路徑是否正確

#### 3. Prisma 錯誤
```bash
# 重新生成客戶端
npm run db:generate

# 重置資料庫 (開發環境)
npm run db:push --force-reset
npm run db:seed
```

### 開發工具

#### Prisma Studio
```bash
cd backend
npm run db:studio
# 開啟 http://localhost:5555 查看資料庫
```

#### API 測試
- 健康檢查: http://localhost:3000/health
- tRPC 端點: http://localhost:3000/api/trpc

## 效能最佳化

### 前端
- 使用 React.memo 避免不必要的重新渲染
- 使用 useMemo 和 useCallback 最佳化計算
- 圖片使用適當的格式和大小

### 後端
- 資料庫查詢使用適當的索引
- 使用 Prisma 的 include 和 select 最佳化查詢
- 實作適當的快取策略

## 部署準備

### 環境變數檢查
- 所有必要的環境變數都已設定
- 生產環境使用安全的密鑰
- 資料庫連線字串正確

### 建置測試
```bash
# 測試前端建置
cd frontend
npm run build

# 測試後端建置
cd ../backend
npm run build
```

### 資料庫遷移
```bash
# 生產環境部署前執行
npm run db:migrate
```