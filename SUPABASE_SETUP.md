# Supabase 資料庫設定指南

## 問題：Supabase 沒有資料

你的專案目前沒有資料是因為：
1. 資料庫連線字串中缺少正確的密碼
2. 還沒有執行資料庫遷移和種子資料

## 解決步驟

### 1. 取得 Supabase 資料庫密碼

1. 登入 [Supabase Dashboard](https://supabase.com/dashboard)
2. 選擇你的專案 (mqctbccfezsvpqjoeajw)
3. 點選左側選單的 **Settings** → **Database**
4. 在 **Connection string** 區域找到 PostgreSQL 連線字串
5. 複製密碼部分

### 2. 更新環境變數

編輯 `backend/.env` 檔案，將 `[YOUR_PASSWORD]` 替換為實際密碼：

```env
DATABASE_URL="postgresql://postgres:你的實際密碼@db.mqctbccfezsvpqjoeajw.supabase.co:5432/postgres"
```

### 3. 執行資料庫設定

在 `backend` 目錄下執行：

```bash
# 推送資料庫 schema 到 Supabase
npm run db:push

# 執行種子資料
npm run seed
```

### 4. 驗證資料

執行檢查腳本確認資料已建立：

```bash
node check-db.js
```

## 常見問題

### Q: 找不到資料庫密碼？
A: 在 Supabase Dashboard 的 Settings → Database 頁面，點選 "Reset database password" 來重設密碼。

### Q: 連線仍然失敗？
A: 確認：
- 密碼沒有特殊字元需要 URL 編碼
- 網路連線正常
- Supabase 專案狀態正常

### Q: 想要重新開始？
A: 可以在 Supabase Dashboard 的 SQL Editor 中執行：
```sql
-- 清除所有資料表
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```
然後重新執行步驟 3。

## 完成後

設定完成後，你就可以在 Supabase Dashboard 的 **Table Editor** 中看到所有資料了！