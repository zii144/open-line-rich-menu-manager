# LINE Rich Menu Editor

[English](#english) · [繁體中文](#繁體中文)

A web-based visual editor for creating and managing [LINE Official Account rich menus](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/).

基於 [Next.js](https://nextjs.org/) 與 TypeScript 的 LINE 官方帳號圖文選單視覺化編輯器。

<!-- Stack badges -->
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![LINE Messaging API](https://img.shields.io/badge/LINE-Messaging_API-00C300?logo=line&logoColor=white)](https://developers.line.biz/en/docs/messaging-api/)
[![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?logo=eslint&logoColor=white)](https://eslint.org/)
[![App Router](https://img.shields.io/badge/Next.js-App_Router-black?logo=nextdotjs&logoColor=white)](https://nextjs.org/docs/app)
[![Canvas API](https://img.shields.io/badge/Browser-Canvas_API-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![npm](https://img.shields.io/badge/package_manager-npm-CB3837?logo=npm&logoColor=white)](https://www.npmjs.com/)

Fork this repo, set your own channel access token, and optionally rename the app via environment variables. See [FORKING.md](./FORKING.md).

Fork 本專案、設定自己的 Channel Access Token，並可透過環境變數自訂應用名稱。詳見 [FORKING.md](./FORKING.md)。

---

## English

### Features

- Visual canvas editor for tappable areas
- Image upload with client-side compression (LINE 1 MB limit)
- Action types: URI, message, postback, datetime picker, rich menu switch
- Grid templates for common layouts
- Rich menu library: list, edit, delete, set default
- Alias management for menu switching
- Message quota and delivery stats pages

### LINE Rich Menu Requirements

| Aspect Ratio | Width (px) | Height (px) |
| ------------ | ---------- | ----------- |
| Full         | 2500       | 1686        |
| Full         | 1200       | 810         |
| Full         | 1040       | 585         |
| Half         | 2500       | 843         |
| Half         | 1200       | 405         |

- **Format**: JPEG or PNG
- **File size**: Max 1 MB (after compression)
- **Max areas**: 20

### Tech Stack

| Layer | Stack |
| ----- | ----- |
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Runtime | Node.js 20+ |
| External API | LINE Messaging API |
| Image processing | Browser Canvas API |
| Lint | ESLint 9 |
| Package manager | npm |

### Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # Home
│   ├── editor/page.tsx          # Visual editor
│   ├── library/page.tsx         # Menu library
│   ├── quota/page.tsx           # Quota & delivery stats
│   └── api/
│       ├── richmenu/            # CRUD + default + image
│       ├── richmenu-aliases/    # Alias CRUD
│       ├── quota/
│       └── delivery-stats/
├── components/
│   ├── editor/                  # Canvas, AreaEditor, …
│   └── library/                 # MenuCard
├── lib/
│   ├── app-config.ts            # Fork-friendly branding
│   ├── line-api.ts
│   ├── validators.ts
│   └── constants.ts
└── types/
    └── line.ts
```

### Environment Variables

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `LINE_CHANNEL_ACCESS_TOKEN` | Yes | Long-lived Messaging API channel access token |
| `NEXT_PUBLIC_APP_NAME` | No | App title / header (default: `LINE Rich Menu Editor`) |
| `NEXT_PUBLIC_APP_DESCRIPTION` | No | Meta description |

### Getting Started

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your LINE channel access token
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

More detail: [GETTING_STARTED.md](./GETTING_STARTED.md) · [使用指南.md](./使用指南.md)

### Security

This app is a **single-tenant admin tool**:

- The channel access token stays on the server (never sent to the browser).
- API routes are **not authenticated by default**. Anyone who can reach the deployment can call LINE APIs as your OA.
- Do **not** expose a public deployment without putting auth in front (e.g. VPN, Cloudflare Access, Vercel Deployment Protection, or your own auth layer).

### References

- [Rich Menus Overview](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/)
- [Using Rich Menus](https://developers.line.biz/en/docs/messaging-api/using-rich-menus/)
- [Messaging API Reference](https://developers.line.biz/en/reference/messaging-api/)

### License

Use and modify for your own Official Account. Add a license file if you publish a public fork.

---

## 繁體中文

### 功能特色

- 可視化畫布編輯可點擊區域
- 圖片上傳並在瀏覽器端壓縮（符合 LINE 1 MB 限制）
- 支援動作類型：URI、訊息、Postback、日期時間選擇器、圖文選單切換
- 常用版面格線範本
- 圖文選單庫：列表、編輯、刪除、設為預設
- Alias 管理，支援選單切換
- 訊息額度與發送統計頁面

### LINE 圖文選單規格

| 長寬比 | 寬度 (px) | 高度 (px) |
| ------ | --------- | --------- |
| 完整   | 2500      | 1686      |
| 完整   | 1200      | 810       |
| 完整   | 1040      | 585       |
| 半形   | 2500      | 843       |
| 半形   | 1200      | 405       |

- **格式**：JPEG 或 PNG
- **檔案大小**：壓縮後最大 1 MB
- **區域上限**：20 個

### 技術堆疊

| 層級 | 技術 |
| ---- | ---- |
| 框架 | Next.js 15（App Router） |
| UI | React 19 |
| 語言 | TypeScript 5 |
| 樣式 | Tailwind CSS 4 |
| 執行環境 | Node.js 20+ |
| 外部 API | LINE Messaging API |
| 圖片處理 | 瀏覽器 Canvas API |
| 程式碼檢查 | ESLint 9 |
| 套件管理 | npm |

### 專案結構

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # 首頁
│   ├── editor/page.tsx          # 視覺化編輯器
│   ├── library/page.tsx         # 選單庫
│   ├── quota/page.tsx           # 額度與發送統計
│   └── api/
│       ├── richmenu/            # CRUD、預設選單、圖片
│       ├── richmenu-aliases/    # Alias CRUD
│       ├── quota/
│       └── delivery-stats/
├── components/
│   ├── editor/                  # Canvas、AreaEditor 等
│   └── library/                 # MenuCard
├── lib/
│   ├── app-config.ts            # 方便 fork 的品牌設定
│   ├── line-api.ts
│   ├── validators.ts
│   └── constants.ts
└── types/
    └── line.ts
```

### 環境變數

```bash
cp .env.example .env.local
```

| 變數 | 必填 | 說明 |
| ---- | ---- | ---- |
| `LINE_CHANNEL_ACCESS_TOKEN` | 是 | Messaging API 長期 Channel Access Token |
| `NEXT_PUBLIC_APP_NAME` | 否 | 應用標題／頁首（預設：`LINE Rich Menu Editor`） |
| `NEXT_PUBLIC_APP_DESCRIPTION` | 否 | Meta 描述 |

### 快速開始

```bash
npm install
cp .env.example .env.local
# 在 .env.local 填入你的 LINE Channel Access Token
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。

更多說明：[GETTING_STARTED.md](./GETTING_STARTED.md) · [使用指南.md](./使用指南.md)

### 安全性

此應用是**單租戶管理工具**：

- Channel Access Token 只存在伺服器端（不會送到瀏覽器）。
- API routes **預設沒有身份驗證**。能連到部署環境的人，就能以你的 OA 呼叫 LINE API。
- **請勿**在沒有額外保護的情況下公開部署（例如 VPN、Cloudflare Access、Vercel Deployment Protection，或自建登入層）。

### 參考資料

- [Rich Menus Overview](https://developers.line.biz/en/docs/messaging-api/rich-menus-overview/)
- [Using Rich Menus](https://developers.line.biz/en/docs/messaging-api/using-rich-menus/)
- [Messaging API Reference](https://developers.line.biz/en/reference/messaging-api/)

### 授權

可自行使用與修改，用於你的官方帳號。若公開 fork，請自行補上 license 檔。
