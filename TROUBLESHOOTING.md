# 疑難排解：圖文選單在 LINE 中無法顯示

## 問題：已發布圖文選單，但在實際裝置的 LINE 中看不到

### 快速診斷檢查清單

請按順序執行以下檢查：

## ✅ 步驟 1：確認圖文選單已設為預設

這是最常見的問題！

### 檢查方法 A：在應用程式中確認

1. 開啟瀏覽器前往 [http://localhost:3000/library](http://localhost:3000/library)
2. 查看您的圖文選單卡片
3. **確認是否有藍色的「預設」標籤**

![預設選單標籤示意]

```
┌─────────────────────┐
│  [圖片]            │
│  🌟 預設 ←── 應該要有這個
│                     │
│  選單名稱           │
│  2500 × 1686 • 6 個區域 │
└─────────────────────┘
```

### 檢查方法 B：使用 API 直接確認

打開終端機，執行：

```bash
# 替換成您的 Channel Access Token
curl -X GET \
  'https://api.line.me/v2/bot/user/all/richmenu' \
  -H 'Authorization: Bearer YOUR_CHANNEL_ACCESS_TOKEN'
```

**預期結果**：

- 如果有設定預設選單，會回傳：`{"richMenuId":"richmenu-xxxxx"}`
- 如果沒有設定，會回傳錯誤

### 如何設定為預設

1. 在圖文選單庫中，找到您要設為預設的選單
2. 點擊 ⭐ 星號圖示
3. 確認出現綠色通知「預設圖文選單已成功更新」

---

## ✅ 步驟 2：確認您是 LINE 官方帳號的好友

圖文選單**只會顯示給已加入好友的用戶**。

### 檢查方法

1. 在 LINE 中開啟官方帳號的聊天室
2. 查看頂部是否顯示「官方帳號」標籤
3. 確認沒有「加入好友」的按鈕（如果有，表示還不是好友）

### 如何加入好友

**方法 1：使用 QR Code**

1. 前往 [LINE Official Account Manager](https://manager.line.biz/)
2. 選擇您的官方帳號
3. 在「首頁」→「基本資訊」中找到 QR Code
4. 用手機 LINE 掃描 QR Code
5. 點擊「加入好友」

**方法 2：使用 LINE ID**

1. 在 LINE Official Account Manager 中找到您的 LINE ID
2. 在 LINE 中搜尋該 ID
3. 加入好友

---

## ✅ 步驟 3：重新整理 LINE 聊天室

LINE 會快取圖文選單，需要強制重新載入。

### 方法 1：關閉再開啟聊天室

1. 完全關閉與官方帳號的聊天室（回到聊天列表）
2. 等待 5-10 秒
3. 重新開啟聊天室
4. 等待 1 分鐘讓圖文選單載入

### 方法 2：重新啟動 LINE App

1. 完全關閉 LINE App（從多工畫面滑掉）
2. 重新開啟 LINE
3. 開啟官方帳號的聊天室

### 方法 3：清除快取（進階）

**iOS**：

1. 設定 → LINE → 清除快取
2. 重新開啟 LINE

**Android**：

1. 設定 → 應用程式 → LINE → 儲存空間 → 清除快取
2. 重新開啟 LINE

---

## ✅ 步驟 4：確認裝置和平台

LINE 圖文選單在不同平台上的行為不同。

### ⚠️ 重要：電腦版 LINE 不支援圖文選單

**圖文選單只在手機版 LINE 上顯示**，不會在以下平台顯示：

- ❌ LINE for Windows
- ❌ LINE for macOS
- ❌ LINE Web 版

**只在這些平台顯示**：

- ✅ LINE for iOS (iPhone/iPad)
- ✅ LINE for Android

### 確認方法

使用**手機**（iPhone 或 Android）的 LINE App 進行測試，不要使用電腦版。

---

## ✅ 步驟 5：檢查 LINE 版本

確保 LINE App 是最新版本。

### 更新方法

**iOS**：

1. 開啟 App Store
2. 搜尋 "LINE"
3. 如果有「更新」按鈕，點擊更新

**Android**：

1. 開啟 Google Play Store
2. 搜尋 "LINE"
3. 如果有「更新」按鈕，點擊更新

---

## ✅ 步驟 6：驗證圖文選單已正確上傳

### 使用 API 檢查圖文選單列表

```bash
curl -X GET \
  'https://api.line.me/v2/bot/richmenu/list' \
  -H 'Authorization: Bearer YOUR_CHANNEL_ACCESS_TOKEN'
```

**檢查回應**：

- 確認有您的圖文選單
- 記下 `richMenuId`（例如：`richmenu-xxxxxxxxxxxxx`）

### 確認圖片已上傳

嘗試下載圖文選單的圖片：

```bash
# 替換 RICH_MENU_ID 為您的實際 ID
curl -X GET \
  'https://api-data.line.me/v2/bot/richmenu/RICH_MENU_ID/content' \
  -H 'Authorization: Bearer YOUR_CHANNEL_ACCESS_TOKEN' \
  --output richmenu_image.png
```

如果成功下載圖片檔案，表示圖片已正確上傳。

---

## ✅ 步驟 7：確認官方帳號設定

### 檢查 Messaging API 是否啟用

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)
2. 選擇您的 Provider 和 Channel
3. 點擊「Messaging API」分頁
4. 確認：
   - ✅ Channel access token 已發行
   - ✅ 「Use webhooks」可以是開啟或關閉（不影響圖文選單）
   - ✅ 「Allow bot to join group chats」視需求設定

### 檢查官方帳號功能設定

1. 前往 [LINE Official Account Manager](https://manager.line.biz/)
2. 選擇您的官方帳號
3. 點擊「設定」→「回應設定」
4. 確認：
   - 「聊天」可以是開啟或關閉
   - 「自動回應訊息」建議關閉（避免干擾）

---

## 🔧 強制重新設定圖文選單

如果以上都確認沒問題，試試這個方法：

### 步驟 1：取消預設圖文選單

使用 API：

```bash
curl -X DELETE \
  'https://api.line.me/v2/bot/user/all/richmenu' \
  -H 'Authorization: Bearer YOUR_CHANNEL_ACCESS_TOKEN'
```

或在應用程式中：

- 如果選單已是預設，再次點擊 ⭐ 會取消預設

### 步驟 2：重新設定為預設

等待 10 秒後，再次設定為預設：

```bash
# 替換 RICH_MENU_ID
curl -X POST \
  'https://api.line.me/v2/bot/user/all/richmenu/RICH_MENU_ID' \
  -H 'Authorization: Bearer YOUR_CHANNEL_ACCESS_TOKEN'
```

或在應用程式中點擊 ⭐ 星號圖示。

### 步驟 3：測試

1. 在手機 LINE 中，封鎖官方帳號
2. 重新加入好友
3. 開啟聊天室，應該會看到圖文選單

---

## 🧪 完整測試流程

按照這個完整流程再測試一次：

1. **在應用程式中確認**

   - [ ] 圖文選單已發布成功
   - [ ] 圖文選單庫中顯示「預設」標籤
   - [ ] 統計顯示「預設選單」有值

2. **在 LINE 官方帳號中確認**

   - [ ] 已加入官方帳號為好友
   - [ ] 聊天室頂部顯示「官方帳號」標籤

3. **使用手機測試**

   - [ ] 確認使用的是手機版 LINE（不是電腦版）
   - [ ] LINE App 是最新版本
   - [ ] 完全關閉 LINE 並重新開啟
   - [ ] 開啟官方帳號聊天室
   - [ ] 等待 30 秒
   - [ ] 查看聊天室底部是否有選單列文字

4. **如果還是看不到**
   - [ ] 封鎖官方帳號
   - [ ] 重新加入好友
   - [ ] 開啟聊天室
   - [ ] 應該會看到圖文選單

---

## 📱 視覺化檢查指南

### 正確的顯示

```
┌─────────────────────────────┐
│  官方帳號                    │ ← 頂部標題
├─────────────────────────────┤
│                             │
│  聊天訊息區域                │
│                             │
│                             │
├─────────────────────────────┤
│  [選單列文字]  ▲            │ ← 這裡應該有您設定的文字
└─────────────────────────────┘
    ↓ 點擊後
┌─────────────────────────────┐
│                             │
│  [圖文選單圖片顯示]          │ ← 展開的圖文選單
│                             │
├─────────────────────────────┤
│  [選單列文字]  ▼            │
└─────────────────────────────┘
```

### 如果沒有圖文選單

```
┌─────────────────────────────┐
│  官方帳號                    │
├─────────────────────────────┤
│                             │
│  聊天訊息區域                │
│                             │
│                             │
├─────────────────────────────┤
│  [輸入訊息...]              │ ← 只有輸入框，沒有選單列
└─────────────────────────────┘
```

---

## 🆘 還是無法解決？

### 使用 LINE Bot Designer 驗證

LINE 提供了一個測試工具：

1. 前往 [LINE Bot Designer](https://developers.line.biz/console/bot-designer/)
2. 登入您的帳號
3. 選擇您的 Channel
4. 在 Rich Menu 區塊應該能看到您建立的選單
5. 點擊「Preview」可以預覽圖文選單

### 收集診斷資訊

如果需要尋求協助，請收集以下資訊：

1. **應用程式截圖**

   - 圖文選單庫畫面（顯示預設標籤）
   - 編輯器畫面（顯示區域設定）

2. **API 回應**

   ```bash
   # 列出所有圖文選單
   curl -X GET 'https://api.line.me/v2/bot/richmenu/list' \
     -H 'Authorization: Bearer YOUR_TOKEN'

   # 取得預設圖文選單
   curl -X GET 'https://api.line.me/v2/bot/user/all/richmenu' \
     -H 'Authorization: Bearer YOUR_TOKEN'
   ```

3. **LINE 版本資訊**

   - 裝置型號
   - LINE 版本號
   - 作業系統版本

4. **測試結果**
   - 是否為好友
   - 使用何種裝置測試
   - 是否嘗試過重新加入好友

---

## 💡 預防措施

為避免未來遇到同樣問題：

1. **每次發布後確認**

   - 在應用程式中確認「預設」標籤
   - 使用手機立即測試

2. **保持圖文選單列表整潔**

   - 定期刪除不用的圖文選單
   - 每個選單使用清楚的命名

3. **記錄設定**

   - 記錄哪個圖文選單是目前使用的
   - 記錄更新時間

4. **測試環境**
   - 建議使用測試用官方帳號先測試
   - 確認無誤後再套用到正式帳號

---

## 📊 診斷命令速查表

```bash
# 設定您的 Token（方便複製貼上）
TOKEN="YOUR_CHANNEL_ACCESS_TOKEN"

# 1. 列出所有圖文選單
curl -X GET "https://api.line.me/v2/bot/richmenu/list" \
  -H "Authorization: Bearer $TOKEN"

# 2. 取得預設圖文選單
curl -X GET "https://api.line.me/v2/bot/user/all/richmenu" \
  -H "Authorization: Bearer $TOKEN"

# 3. 設定預設圖文選單（替換 MENU_ID）
curl -X POST "https://api.line.me/v2/bot/user/all/richmenu/MENU_ID" \
  -H "Authorization: Bearer $TOKEN"

# 4. 取消預設圖文選單
curl -X DELETE "https://api.line.me/v2/bot/user/all/richmenu" \
  -H "Authorization: Bearer $TOKEN"

# 5. 取得特定圖文選單資訊（替換 MENU_ID）
curl -X GET "https://api.line.me/v2/bot/richmenu/MENU_ID" \
  -H "Authorization: Bearer $TOKEN"

# 6. 下載圖文選單圖片（替換 MENU_ID）
curl -X GET "https://api-data.line.me/v2/bot/richmenu/MENU_ID/content" \
  -H "Authorization: Bearer $TOKEN" \
  --output menu_image.png
```

---

**最後提醒**：圖文選單只在**手機版 LINE** 上顯示，請務必使用手機測試！📱
