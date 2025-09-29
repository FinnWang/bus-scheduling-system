# 設計文件

## 概述

公車排班系統是一個基於現代網頁技術的桌面應用程式，專為1920x1080解析度最佳化。系統採用單頁應用程式(SPA)架構，提供流暢的拖曳式排班體驗。核心設計理念是將複雜的排班邏輯轉化為直觀的視覺化操作，讓使用者能夠透過拖拉的方式完成司機與公車的配對排班。

## 架構

### 前端架構

**技術棧選擇：**
- **框架：** React 18 + TypeScript - 提供強型別支援和組件化開發
- **狀態管理：** Zustand - 輕量級狀態管理，適合中小型專案
- **API客戶端：** tRPC Client - 型別安全的API呼叫，自動補全和驗證
- **拖曳功能：** @dnd-kit/core - 現代化的拖曳庫，支援觸控和鍵盤操作
- **UI組件：** Tailwind CSS + Headless UI - 快速開發和一致的設計系統
- **表單驗證：** React Hook Form + Zod - 型別安全的表單處理
- **日期處理：** date-fns - 輕量級日期處理庫
- **建置工具：** Vite - 快速的開發和建置體驗

**架構模式：**
```
src/
├── components/          # 可重用組件
│   ├── ui/             # 基礎UI組件
│   ├── scheduling/     # 排班相關組件
│   └── forms/          # 表單組件
├── pages/              # 頁面組件
├── stores/             # Zustand狀態管理
├── types/              # TypeScript類型定義
├── utils/              # 工具函數
└── hooks/              # 自定義React Hooks
```

### 後端架構

**技術棧選擇：**
- **運行環境：** Node.js + Express.js - 輕量級且靈活的後端框架
- **資料庫：** PostgreSQL (Supabase免費方案) - 提供500MB免費儲存空間和50,000次API請求/月
- **ORM：** Prisma - 現代化的資料庫工具，提供型別安全，完美支援PostgreSQL
- **API設計：** tRPC + Zod - 型別安全的API，類似FastAPI的優點但保持TypeScript一致性
- **API文檔：** Swagger/OpenAPI - 自動生成API文檔
- **部署平台：** Railway或Render免費方案 - 支援Node.js應用程式部署

**為什麼選擇Node.js而非FastAPI：**
- **技術棧一致性：** 前後端都使用TypeScript，降低學習成本
- **部署簡化：** Railway對Node.js支援更完善
- **生態成熟：** Node.js + Prisma + tRPC組合很穩定
- **型別安全：** tRPC提供端到端型別安全，媲美FastAPI

**Supabase PostgreSQL資料庫架構：**
```sql
-- 司機表
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  license_type VARCHAR(20) CHECK (license_type IN ('regular', 'professional')),
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'on_leave', 'unavailable')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 公車表
CREATE TABLE buses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plate_number VARCHAR(20) UNIQUE NOT NULL,
  model VARCHAR(100) NOT NULL,
  seats INTEGER NOT NULL CHECK (seats > 0),
  status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'maintenance', 'unavailable')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 班次表
CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  shift_type VARCHAR(20) CHECK (shift_type IN ('morning', 'afternoon', 'evening', 'night')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 排班表
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
  shift_id UUID REFERENCES shifts(id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- 確保同一司機在同一時間不會有重複排班
  CONSTRAINT no_driver_overlap EXCLUDE USING gist (
    driver_id WITH =,
    tsrange(start_time, end_time) WITH &&
  ),
  
  -- 確保同一公車在同一時間不會有重複排班
  CONSTRAINT no_bus_overlap EXCLUDE USING gist (
    bus_id WITH =,
    tsrange(start_time, end_time) WITH &&
  )
);

-- 建立索引以提升查詢效能
CREATE INDEX idx_schedules_date ON schedules(date);
CREATE INDEX idx_schedules_driver_date ON schedules(driver_id, date);
CREATE INDEX idx_schedules_bus_date ON schedules(bus_id, date);
```

**Supabase特色功能：**
- **即時訂閱：** 使用Supabase Realtime監聽資料變更，實現即時排班更新
- **Row Level Security：** 未來可擴展使用者權限控制
- **自動API生成：** Supabase自動生成RESTful API和GraphQL端點
- **內建認證：** 未來可整合使用者登入系統

## 組件和介面

### 核心組件設計

#### 1. SchedulingBoard (排班板)
**職責：** 主要的排班介面，提供拖曳功能和視覺化顯示

**組件結構：**
```typescript
interface SchedulingBoardProps {
  date: Date;
  viewMode: 'driver' | 'bus';
  onScheduleChange: (schedule: Schedule) => void;
}

// 子組件
- TimeGrid: 時間軸網格
- ResourceList: 資源列表（司機或公車）
- ScheduleItem: 排班項目
- DropZone: 拖曳放置區域
```

**拖曳邏輯：**
- 支援從資源列表拖曳到時間槽
- 支援在時間槽之間移動排班項目
- 支援調整排班項目的時間長度
- 即時衝突檢測和視覺化回饋

#### 2. ResourcePanel (資源面板)
**職責：** 顯示可用的司機、公車和班次資源

**組件結構：**
```typescript
interface ResourcePanelProps {
  resources: Driver[] | Bus[] | Shift[];
  resourceType: 'driver' | 'bus' | 'shift';
  onResourceSelect: (resource: any) => void;
}

// 功能特性
- 搜尋和篩選功能
- 可用性狀態顯示
- 拖曳源點
```

#### 3. ScheduleItem (排班項目)
**職責：** 單一排班項目的顯示和操作

**組件結構：**
```typescript
interface ScheduleItemProps {
  schedule: Schedule;
  onEdit: (schedule: Schedule) => void;
  onDelete: (id: string) => void;
  isDragging: boolean;
}

// 視覺化特性
- 顏色編碼（按班次類型或狀態）
- 懸停顯示詳細資訊
- 衝突狀態標示
- 右鍵選單操作
```

#### 4. ConflictDetector (衝突檢測器)
**職責：** 即時檢測和顯示排班衝突

**檢測規則：**
```typescript
interface ConflictRule {
  type: 'driver_overlap' | 'bus_overlap' | 'time_constraint';
  check: (schedule: Schedule, existingSchedules: Schedule[]) => boolean;
  message: string;
}

// 衝突類型
- 司機時間重疊
- 公車時間重疊
- 不可用資源使用
```

### 資料流設計

#### 狀態管理架構
```typescript
// 主要狀態結構
interface AppState {
  // 基礎資料
  drivers: Driver[];
  buses: Bus[];
  shifts: Shift[];
  
  // 排班資料
  schedules: Schedule[];
  selectedDate: Date;
  viewMode: 'driver' | 'bus';
  
  // UI狀態
  dragState: DragState;
  conflicts: Conflict[];
  loading: boolean;
}

// 操作方法
interface AppActions {
  // 資料操作
  loadData: () => Promise<void>;
  createSchedule: (schedule: CreateScheduleRequest) => Promise<void>;
  updateSchedule: (id: string, updates: Partial<Schedule>) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  
  // UI操作
  setViewMode: (mode: 'driver' | 'bus') => void;
  setSelectedDate: (date: Date) => void;
  updateDragState: (state: DragState) => void;
}
```

## 資料模型

### 核心資料類型

```typescript
// 司機資料模型
interface Driver {
  id: string;
  employeeId: string;
  name: string;
  licenseType: 'regular' | 'professional';
  status: 'available' | 'on_leave' | 'unavailable';
  createdAt: Date;
  updatedAt: Date;
}

// 公車資料模型
interface Bus {
  id: string;
  plateNumber: string;
  model: string;
  seats: number;
  status: 'available' | 'maintenance' | 'unavailable';
  createdAt: Date;
  updatedAt: Date;
}

// 班次資料模型
interface Shift {
  id: string;
  name: string;
  startTime: string; // HH:mm格式
  endTime: string;   // HH:mm格式
  shiftType: 'morning' | 'afternoon' | 'evening' | 'night';
  createdAt: Date;
  updatedAt: Date;
}

// 排班資料模型
interface Schedule {
  id: string;
  date: Date;
  driverId: string;
  busId: string;
  shiftId: string;
  startTime: Date;
  endTime: Date;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
  
  // 關聯資料
  driver?: Driver;
  bus?: Bus;
  shift?: Shift;
}

// 衝突資料模型
interface Conflict {
  id: string;
  type: 'driver_overlap' | 'bus_overlap' | 'resource_unavailable';
  scheduleIds: string[];
  message: string;
  severity: 'warning' | 'error';
}
```

### tRPC API介面設計

```typescript
// tRPC路由定義 - 提供端到端型別安全
export const appRouter = router({
  // 司機管理
  drivers: router({
    list: publicProcedure
      .input(z.object({
        status: z.enum(['available', 'on_leave', 'unavailable']).optional(),
        search: z.string().optional(),
      }))
      .query(({ input }) => Driver[]),
    
    create: publicProcedure
      .input(CreateDriverSchema)
      .mutation(({ input }) => Driver),
    
    update: publicProcedure
      .input(z.object({ id: z.string(), data: UpdateDriverSchema }))
      .mutation(({ input }) => Driver),
    
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => void),
  }),
  
  // 公車管理
  buses: router({
    list: publicProcedure
      .input(z.object({
        status: z.enum(['available', 'maintenance', 'unavailable']).optional(),
        search: z.string().optional(),
      }))
      .query(({ input }) => Bus[]),
    
    create: publicProcedure
      .input(CreateBusSchema)
      .mutation(({ input }) => Bus),
    
    update: publicProcedure
      .input(z.object({ id: z.string(), data: UpdateBusSchema }))
      .mutation(({ input }) => Bus),
    
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => void),
  }),
  
  // 班次管理
  shifts: router({
    list: publicProcedure.query(() => Shift[]),
    create: publicProcedure
      .input(CreateShiftSchema)
      .mutation(({ input }) => Shift),
    update: publicProcedure
      .input(z.object({ id: z.string(), data: UpdateShiftSchema }))
      .mutation(({ input }) => Shift),
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => void),
  }),
  
  // 排班管理
  schedules: router({
    list: publicProcedure
      .input(z.object({
        date: z.date(),
        driverId: z.string().optional(),
        busId: z.string().optional(),
      }))
      .query(({ input }) => Schedule[]),
    
    create: publicProcedure
      .input(CreateScheduleSchema)
      .mutation(({ input }) => Schedule),
    
    update: publicProcedure
      .input(z.object({ id: z.string(), data: UpdateScheduleSchema }))
      .mutation(({ input }) => Schedule),
    
    delete: publicProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => void),
    
    validate: publicProcedure
      .input(ValidateScheduleSchema)
      .mutation(({ input }) => ValidationResult),
  }),
});

// Zod驗證schemas - 提供強型別驗證
const CreateDriverSchema = z.object({
  employeeId: z.string().min(1),
  name: z.string().min(1),
  licenseType: z.enum(['regular', 'professional']),
  status: z.enum(['available', 'on_leave', 'unavailable']).default('available'),
});

const CreateBusSchema = z.object({
  plateNumber: z.string().min(1),
  model: z.string().min(1),
  seats: z.number().min(1),
  status: z.enum(['available', 'maintenance', 'unavailable']).default('available'),
});

const CreateScheduleSchema = z.object({
  date: z.date(),
  driverId: z.string().uuid(),
  busId: z.string().uuid(),
  shiftId: z.string().uuid(),
  startTime: z.date(),
  endTime: z.date(),
});
```

**tRPC優勢：**
- **端到端型別安全：** 前後端共享型別定義
- **自動補全：** IDE提供完整的API自動補全
- **執行時驗證：** Zod提供強型別驗證，類似FastAPI的Pydantic
- **自動序列化：** 自動處理日期、JSON等複雜型別
- **開發體驗：** 修改API時前端會立即顯示型別錯誤

## 錯誤處理

### 前端錯誤處理策略

**1. 拖曳操作錯誤：**
- 無效拖曳目標：顯示視覺化回饋，阻止放置
- 衝突檢測：即時顯示警告，允許使用者修正
- 網路錯誤：顯示錯誤訊息，提供重試選項

**2. 資料驗證錯誤：**
- 表單驗證：即時驗證，顯示具體錯誤訊息
- API回應錯誤：解析錯誤訊息，提供使用者友善的提示

**3. 系統錯誤：**
- 未預期錯誤：顯示通用錯誤頁面，記錄錯誤日誌
- 網路連線問題：顯示離線狀態，提供重新連線功能

### 後端錯誤處理策略

**1. 資料驗證：**
- 輸入驗證：使用Zod進行嚴格的資料驗證
- 業務邏輯驗證：檢查排班規則和約束條件

**2. 資料庫錯誤：**
- 連線錯誤：實作重試機制和連線池管理
- 約束違反：轉換為使用者友善的錯誤訊息

**3. API錯誤回應格式：**
```typescript
interface APIError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

## 測試策略

### 前端測試

**1. 單元測試：**
- 組件測試：使用React Testing Library
- 工具函數測試：使用Jest
- 狀態管理測試：測試Zustand store

**2. 整合測試：**
- 拖曳功能測試：模擬拖曳操作
- API整合測試：使用MSW模擬API回應

**3. E2E測試：**
- 關鍵使用者流程：使用Playwright
- 跨瀏覽器相容性測試

### 後端測試

**1. 單元測試：**
- API端點測試：使用Supertest
- 業務邏輯測試：測試衝突檢測和驗證規則

**2. 整合測試：**
- 資料庫操作測試：使用測試資料庫
- API完整流程測試

## 效能考量

### 前端效能最佳化

**1. 渲染效能：**
- 虛擬化：大量資料時使用虛擬滾動
- 記憶化：使用React.memo和useMemo最佳化重新渲染
- 懶載入：按需載入組件和資料

**2. 拖曳效能：**
- 節流：限制拖曳事件的觸發頻率
- 最佳化DOM操作：減少不必要的DOM更新
- 使用CSS transform：提升動畫效能

**3. 資料管理：**
- 分頁載入：大量資料分批載入
- 快取策略：合理快取API回應
- 狀態正規化：避免深層嵌套的狀態結構

### 後端效能最佳化

**1. 資料庫效能：**
- 索引最佳化：為常用查詢建立適當索引
- 查詢最佳化：避免N+1查詢問題
- 連線池：管理資料庫連線

**2. API效能：**
- 回應快取：適當的HTTP快取策略
- 資料壓縮：使用gzip壓縮回應
- 分頁：大量資料使用分頁回應

## 安全性考量

### 前端安全性

**1. 輸入驗證：**
- 客戶端驗證：基本的輸入格式檢查
- XSS防護：適當的資料清理和轉義

**2. 狀態管理安全：**
- 敏感資料處理：避免在客戶端儲存敏感資訊
- 狀態清理：登出時清理所有狀態

### 後端安全性

**1. API安全：**
- 輸入驗證：嚴格的伺服器端驗證
- SQL注入防護：使用參數化查詢
- 速率限制：防止API濫用

**2. 資料安全：**
- 資料加密：敏感資料加密儲存
- 存取控制：實作適當的權限檢查

## 部署架構

### 免費雲端服務方案

**推薦的免費服務組合：**

1. **前端部署：Vercel**
   - 免費方案：100GB頻寬/月，無限靜態網站
   - 自動CI/CD，支援GitHub整合
   - 全球CDN，快速載入速度
   - 自定義網域支援

2. **後端部署：Railway (推薦) 或 Render**
   - **Railway免費方案：** $5免費額度/月，通常足夠小型專案使用
   - **Render免費方案：** 750小時/月免費運行時間，自動休眠機制
   - 支援Node.js，自動部署，環境變數管理

3. **資料庫：Supabase (推薦)**
   - 免費方案：500MB資料庫儲存空間
   - 50,000次API請求/月
   - 即時資料庫功能
   - 內建認證系統（未來可擴展）
   - PostgreSQL相容，支援Prisma

**替代方案：**
- **資料庫：** PlanetScale (MySQL) - 1GB免費儲存，10億次讀取/月
- **資料庫：** Neon (PostgreSQL) - 512MB免費儲存，類似Supabase
- **後端：** Vercel Serverless Functions - 可將後端API部署為無伺服器函數

### 開發環境
- 前端：Vite開發伺服器 (localhost:5173)
- 後端：Express開發伺服器 (localhost:3000)
- 資料庫：Supabase雲端資料庫（開發和生產共用）

### 生產環境架構
```
使用者瀏覽器
    ↓
Vercel CDN (前端靜態檔案)
    ↓
Railway/Render (Node.js API)
    ↓
Supabase (PostgreSQL資料庫)
```

### 成本分析
- **前端 (Vercel)：** 完全免費
- **後端 (Railway)：** 免費額度內使用
- **資料庫 (Supabase)：** 免費方案足夠MVP使用
- **總成本：** $0/月 (在免費額度內)

### 擴展性考量
當專案成長超出免費額度時的升級路徑：
- **Vercel Pro：** $20/月 (更多頻寬和功能)
- **Railway：** 按使用量計費，約$5-20/月
- **Supabase Pro：** $25/月 (8GB儲存，5億次API請求)

### 部署流程
1. **前端：** GitHub → Vercel自動部署
2. **後端：** GitHub → Railway/Render自動部署
3. **資料庫：** Supabase控制台管理，Prisma遷移