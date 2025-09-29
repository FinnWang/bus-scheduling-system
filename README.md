# 公車排班系統 (Bus Scheduling System)

一個現代化的公車排班管理系統，提供直觀的拖曳式排班介面，專為桌面瀏覽器最佳化。

## 功能特色

- 🚌 **資源管理**: 司機、公車、班次的完整管理
- 📅 **視覺化排班**: 拖曳式排班介面，支援時間軸檢視
- ⚠️ **衝突檢測**: 即時檢測排班衝突並提供警告
- 📊 **多種檢視**: 支援按司機或公車檢視排班
- 💾 **數位化管理**: 取代傳統紙本排班作業
- 🔄 **即時同步**: 使用 tRPC 提供型別安全的 API

## 技術架構

### 前端
- **React 18** + **TypeScript** - 現代化前端框架
- **Vite** - 快速開發建置工具
- **Tailwind CSS** - 實用優先的 CSS 框架
- **tRPC Client** - 型別安全的 API 客戶端
- **Zustand** - 輕量級狀態管理
- **@dnd-kit** - 現代化拖曳功能
- **React Hook Form** + **Zod** - 表單處理和驗證

### 後端
- **Node.js** + **Express** - 後端伺服器
- **tRPC** - 型別安全的 API 框架
- **Prisma** - 現代化資料庫 ORM
- **PostgreSQL** - 關聯式資料庫
- **Zod** - 執行時型別驗證

### 資料庫
- **Supabase** (推薦) - 雲端 PostgreSQL 服務
- 支援即時訂閱和自動 API 生成

## 快速開始

### 環境需求

- Node.js 18+
- npm 或 yarn
- PostgreSQL 資料庫 (或 Supabase 帳號)

### 安裝步驟

1. **複製專案**
   ```bash
   git clone <repository-url>
   cd bus-scheduling-system
   ```

2. **安裝前端依賴**
   ```bash
   cd frontend
   npm install
   ```

3. **安裝後端依賴**
   ```bash
   cd ../backend
   npm install
   ```

4. **設定環境變數**
   ```bash
   # 後端
   cp .env.example .env
   # 編輯 .env 檔案，設定資料庫連線資訊
   
   # 前端
   cd ../frontend
   cp .env.example .env
   # 編輯 .env 檔案，設定 API 端點
   ```

5. **設定資料庫**
   ```bash
   cd ../backend
   # 生成 Prisma 客戶端
   npm run db:generate
   
   # 推送資料庫結構 (開發環境)
   npm run db:push
   
   # 或執行遷移 (生產環境)
   npm run db:migrate
   
   # 建立種子資料
   npm run db:seed
   ```

6. **啟動開發伺服器**
   ```bash
   # 啟動後端 (終端機 1)
   cd backend
   npm run dev
   
   # 啟動前端 (終端機 2)
   cd frontend
   npm run dev
   ```

7. **開啟瀏覽器**
   - 前端: http://localhost:5173
   - 後端 API: http://localhost:3000
   - 健康檢查: http://localhost:3000/health

## 開發指南

### 專案結構

```
bus-scheduling-system/
├── frontend/                 # React 前端應用
│   ├── src/
│   │   ├── components/      # 可重用組件
│   │   ├── pages/          # 頁面組件
│   │   ├── stores/         # Zustand 狀態管理
│   │   ├── types/          # TypeScript 類型定義
│   │   └── utils/          # 工具函數
│   ├── public/             # 靜態資源
│   └── package.json
├── backend/                 # Node.js 後端 API
│   ├── src/
│   │   ├── router/         # tRPC 路由定義
│   │   ├── lib/            # 共用函式庫
│   │   └── index.ts        # 應用程式入口
│   ├── prisma/             # 資料庫結構定義
│   └── package.json
└── README.md
```

### 可用指令

#### 前端
```bash
npm run dev      # 啟動開發伺服器
npm run build    # 建置生產版本
npm run preview  # 預覽生產版本
npm run lint     # 執行 ESLint 檢查
```

#### 後端
```bash
npm run dev         # 啟動開發伺服器 (熱重載)
npm run build       # 編譯 TypeScript
npm run start       # 啟動生產伺服器
npm run db:generate # 生成 Prisma 客戶端
npm run db:push     # 推送資料庫結構
npm run db:migrate  # 執行資料庫遷移
npm run db:studio   # 開啟 Prisma Studio
npm run db:seed     # 建立種子資料
```

## 部署

### 推薦的免費部署方案

1. **前端**: Vercel
   - 自動從 Git 部署
   - 全球 CDN
   - 自定義網域

2. **後端**: Railway 或 Render
   - 支援 Node.js
   - 自動部署
   - 環境變數管理

3. **資料庫**: Supabase
   - 500MB 免費儲存
   - 50,000 次 API 請求/月
   - 即時資料庫功能

### 部署步驟

1. **設定 Supabase 資料庫**
   - 建立新專案
   - 複製連線字串到 `DATABASE_URL`
   - 執行資料庫遷移

2. **部署後端到 Railway**
   - 連接 GitHub 儲存庫
   - 設定環境變數
   - 自動部署

3. **部署前端到 Vercel**
   - 連接 GitHub 儲存庫
   - 設定建置指令: `npm run build`
   - 設定輸出目錄: `dist`

## 貢獻指南

1. Fork 專案
2. 建立功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交變更 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 開啟 Pull Request

## 授權

本專案採用 MIT 授權條款 - 詳見 [LICENSE](LICENSE) 檔案

## 支援

如有問題或建議，請開啟 [Issue](../../issues) 或聯繫開發團隊。