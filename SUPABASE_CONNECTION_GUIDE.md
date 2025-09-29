# Supabase 連線問題解決指南

## 目前問題
連線到 Supabase 資料庫失敗，可能原因：
1. 密碼中包含特殊字元 `@` 需要 URL 編碼
2. 缺少必要的 SSL 參數
3. 網路連線問題

## 解決步驟

### 1. 取得正確的連線字串

請到 Supabase Dashboard 執行以下步驟：

1. 登入 [Supabase Dashboard](https://supabase.com/dashboard)
2. 選擇你的專案
3. 點選 **Settings** → **Database**
4. 在 **Connection string** 區域選擇 **URI** 格式
5. 複製完整的連線字串（應該類似這樣）：

```
postgresql://postgres.mqctbccfezsvpqjoeajw:[YOUR_PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

### 2. 更新 .env 檔案

將複製的連線字串貼到 `backend/.env`：

```env
DATABASE_URL="你從 Supabase 複製的完整連線字串"
```

### 3. 測試連線

```bash
cd backend
node test-connection.js
```

### 4. 如果連線成功，執行資料庫設定

```bash
npm run db:push
npm run seed
```

## 常見問題

### Q: 連線字串格式不確定？
A: Supabase 提供兩種格式：
- **Transaction mode** (port 5432): 適合 Prisma
- **Session mode** (port 6543): 適合連線池

建議使用 Transaction mode。

### Q: 還是連線失敗？
A: 嘗試以下方法：
1. 重設資料庫密碼
2. 檢查專案是否暫停（免費方案會自動暫停）
3. 確認網路防火牆設定

### Q: 想要使用本地開發？
A: 可以暫時改回 SQLite：
```env
DATABASE_URL="file:./dev.db"
```
並在 `schema.prisma` 中改為：
```prisma
provider = "sqlite"
```

## 下一步

連線成功後，你就能在 Supabase 的 Table Editor 中看到所有資料了！