# 拾光手帖（Memory-Morsel）

一個個人故事記錄應用程式，幫助用戶記錄日常生活中的美好時光片段，並透過 AI 輔助篩選出最值得記錄的故事。

## 核心特性

### 📖 故事記錄
- 輕鬆記錄日常生活中的美好時光
- 支援標題、內容、描述、心情等多維度信息
- 自動記錄創建和更新時間

### 🤖 AI 輔助篩選
- 使用 AI 技術根據 Homework for Life (HFL) 標準評估故事
- 自動生成故事評分（0-100）
- 標記推薦故事，幫助用戶發現最值得分享的時刻

### 🏷️ 標籤分類
- 創建自定義標籤組織故事
- 為標籤設置顏色便於視覺識別
- 多對多關係支援，一個故事可關聯多個標籤

### 👁️ 隱私控制
- **私密**：只有你能看到
- **公開**：所有人都能看到
- **已分享**：特定人能看到

### 🔐 用戶認證
- 集成 Manus OAuth 認證系統
- 安全的用戶會話管理
- 用戶資料隔離確保隱私

## 技術架構

### 前端技術棧
- **React 18** - 現代化 UI 框架
- **TypeScript 5.8** - 類型安全
- **Vite 5.4** - 快速構建工具
- **Tailwind CSS 4** - 樣式框架
- **shadcn/ui** - 可訪問性 UI 組件庫
- **TanStack Query** - 資料獲取和快取
- **wouter** - 輕量級路由

### 後端技術棧
- **Express 4** - Web 服務器
- **tRPC 11** - 類型安全的 RPC 框架
- **Drizzle ORM** - 資料庫 ORM
- **MySQL** - 資料庫

### 認證與授權
- **Manus OAuth** - OAuth 認證
- **JWT** - 會話管理
- **基於角色的訪問控制（RBAC）** - 用戶和管理員角色

## 資料模型

### Users 表
- `id` - 用戶 ID
- `openId` - OAuth 標識符
- `name` - 用戶名
- `email` - 郵箱
- `role` - 角色（user/admin）
- `createdAt` - 創建時間
- `updatedAt` - 更新時間

### Stories 表
- `id` - 故事 ID
- `userId` - 所有者用戶 ID
- `title` - 故事標題
- `content` - 故事內容
- `description` - 簡短描述
- `aiScore` - AI 評分（0-100）
- `isRecommended` - 是否被推薦
- `mood` - 心情標籤
- `visibility` - 可見性（private/public/shared）
- `createdAt` - 創建時間
- `updatedAt` - 更新時間

### Tags 表
- `id` - 標籤 ID
- `userId` - 所有者用戶 ID
- `name` - 標籤名稱
- `color` - 標籤顏色
- `createdAt` - 創建時間
- `updatedAt` - 更新時間

### StoryTags 表
- `storyId` - 故事 ID
- `tagId` - 標籤 ID
- `createdAt` - 關聯時間

## API 文檔

### 故事管理（Story）

#### 列表故事
```
trpc.story.list.useQuery({ limit: 50, offset: 0 })
```
獲取當前用戶的故事列表，支援分頁。

#### 獲取單個故事
```
trpc.story.get.useQuery({ id: 1 })
```
獲取指定 ID 的故事詳情。

#### 創建故事
```
trpc.story.create.useMutation({
  title: string,
  content: string,
  description?: string,
  mood?: string,
  visibility?: "private" | "public" | "shared"
})
```
創建新故事。

#### 更新故事
```
trpc.story.update.useMutation({
  id: number,
  title?: string,
  content?: string,
  description?: string,
  mood?: string,
  visibility?: "private" | "public" | "shared",
  aiScore?: number,
  isRecommended?: number
})
```
更新現有故事。

#### 刪除故事
```
trpc.story.delete.useMutation({ id: number })
```
刪除指定故事。

#### 添加標籤到故事
```
trpc.story.addTag.useMutation({ storyId: number, tagId: number })
```
為故事添加標籤。

#### 從故事移除標籤
```
trpc.story.removeTag.useMutation({ storyId: number, tagId: number })
```
從故事移除標籤。

#### 獲取故事的標籤
```
trpc.story.getTags.useQuery({ storyId: number })
```
獲取故事關聯的所有標籤。

### 標籤管理（Tag）

#### 列表標籤
```
trpc.tag.list.useQuery()
```
獲取當前用戶的所有標籤。

#### 創建標籤
```
trpc.tag.create.useMutation({
  name: string,
  color?: string
})
```
創建新標籤。

#### 更新標籤
```
trpc.tag.update.useMutation({
  id: number,
  name?: string,
  color?: string
})
```
更新標籤。

#### 刪除標籤
```
trpc.tag.delete.useMutation({ id: number })
```
刪除標籤。

## 開發指南

### 環境設置

1. **安裝依賴**
   ```bash
   pnpm install
   ```

2. **配置環境變數**
   系統環境變數已自動注入，包括：
   - `DATABASE_URL` - 資料庫連接字符串
   - `JWT_SECRET` - JWT 簽名密鑰
   - `VITE_APP_ID` - OAuth 應用 ID
   - `OAUTH_SERVER_URL` - OAuth 服務器 URL
   - 更多詳見 `server/_core/env.ts`

3. **資料庫遷移**
   ```bash
   pnpm db:push
   ```

### 開發流程

1. **更新資料庫架構**
   編輯 `drizzle/schema.ts`，然後運行 `pnpm db:push`

2. **添加資料庫查詢**
   在 `server/db.ts` 中添加查詢函數

3. **創建 API 端點**
   在 `server/routers.ts` 中定義 tRPC 過程

4. **構建前端 UI**
   在 `client/src/pages/` 中創建頁面組件
   使用 `trpc.*.useQuery/useMutation` 調用 API

### 項目結構

```
memory-morsel/
├── client/                    # 前端應用
│   ├── src/
│   │   ├── pages/            # 頁面組件
│   │   ├── components/       # 可重用組件
│   │   ├── contexts/         # React Context
│   │   ├── hooks/            # 自定義 Hook
│   │   ├── lib/trpc.ts       # tRPC 客戶端
│   │   ├── App.tsx           # 應用主組件
│   │   ├── main.tsx          # 入口文件
│   │   └── index.css         # 全局樣式
│   └── public/               # 靜態資源
├── server/                    # 後端應用
│   ├── db.ts                 # 資料庫查詢
│   ├── routers.ts            # tRPC 路由
│   └── _core/                # 框架核心
├── drizzle/                   # 資料庫架構和遷移
│   └── schema.ts             # 資料庫表定義
├── shared/                    # 共享代碼
└── README.md                  # 本文件
```

## 常見任務

### 添加新功能

1. **定義資料庫表**
   ```typescript
   // drizzle/schema.ts
   export const newTable = mysqlTable("newTable", {
     id: int("id").autoincrement().primaryKey(),
     // ... 其他字段
   });
   ```

2. **運行遷移**
   ```bash
   pnpm db:push
   ```

3. **添加查詢函數**
   ```typescript
   // server/db.ts
   export async function getNewData(userId: number) {
     const db = await getDb();
     return await db.select().from(newTable).where(eq(newTable.userId, userId));
   }
   ```

4. **創建 API 端點**
   ```typescript
   // server/routers.ts
   newFeature: router({
     list: protectedProcedure.query(({ ctx }) =>
       getNewData(ctx.user.id)
     ),
   }),
   ```

5. **構建 UI**
   ```typescript
   // client/src/pages/NewFeature.tsx
   const { data } = trpc.newFeature.list.useQuery();
   ```

## 部署

### 創建檢查點
```bash
# 在 Management UI 中創建檢查點
```

### 發布應用
```bash
# 在 Management UI 中點擊 Publish 按鈕
```

## 貢獻指南

歡迎提交 Issue 和 Pull Request！

## 許可證

MIT License

## 聯繫方式

如有問題或建議，請提交 Issue。

---

**最後更新**：2024 年 11 月

**專案狀態**：🚀 活躍開發中
