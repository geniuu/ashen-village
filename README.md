# 灰燼村 像素 ARPG・線上版

- **GitHub Pages**：放遊戲檔案並提供網址。
- **Firebase Realtime Database**：存帳號、存檔、排行榜、村莊同步與聊天。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 遊戲本體 |
| `cover.jpg` | 登入畫面封面 |
| `net.js` | 連線層（Firebase／本機測試模式） |
| `firebase-config.js` | **要填入你的 Firebase 設定** |
| `database.rules.json` | 資料庫安全規則 |
| `.nojekyll` | 讓 GitHub Pages 直接提供檔案 |

`firebase-config.js` 沒填時，遊戲會以「本機測試模式」執行：資料只存在瀏覽器，只有同一個瀏覽器開的多個分頁能互相看到。

## 一、建立 Firebase（約 5 分鐘）

1. 到 <https://console.firebase.google.com> 按「新增專案」，名稱隨意，Google Analytics 可以關掉。
2. **啟用匿名登入**：左側「建構 → Authentication」→ 開始使用 →「登入方式」→ 啟用「匿名」。
   - 玩家不會看到任何登入畫面。這一步只是讓資料庫知道寫入的是遊戲本身。
3. **建立資料庫**：左側「建構 → Realtime Database」→ 建立資料庫。
   - 地區選「新加坡 asia-southeast1」。
   - 先選「鎖定模式」。
4. **設定規則**：在 Realtime Database 的「規則」分頁，把 `database.rules.json` 的內容整個貼上，按「發布」。
5. **取得設定值**：左上齒輪「專案設定」→「一般」→ 下方「你的應用程式」→ 點 `</>`（網頁）圖示註冊應用程式。
   - 註冊後會出現一段 `firebaseConfig = {...}`。
   - 把裡面的值逐項填進 `firebase-config.js`。
   - 一定要有 `databaseURL`；如果沒有，就到 Realtime Database 頁面上方複製網址。

## 二、放上 GitHub Pages

1. 在 GitHub 建立新的 repository，例如 `ashvillage`，設為 Public。
2. 把這個資料夾的所有檔案上傳到 repository 根目錄，包括 `.nojekyll`。
   - 網頁上可以用「Add file → Upload files」直接拖拉。
3. Repository 的「Settings → Pages」：Source 選「Deploy from a branch」，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 約 1 分鐘後網址會出現在同一頁，例如 `https://你的帳號.github.io/ashvillage/`。
5. 回到 Firebase：「Authentication → 設定 → 已授權網域」，新增 `你的帳號.github.io`。

## 玩法說明

- **帳號**：輸入帳號即可註冊或登入，不需要密碼。第一次登入時替主角命名，其他玩家會看到這個名字。
- **存檔**：每 30 秒自動存到雲端，關閉網頁時也會存。也可以從「存檔」選單手動存檔或登出。
- **村莊**：同時在村莊的玩家會即時看到彼此（角色、名字、等級），聊天訊息會以對話泡泡顯示在頭上。
- **地下城**：每個人完全獨立。進地城後，其他人會看到你離開村莊。
- **聊天**：按聊天框右上的「💬 聊天」，電腦也可以按 `T`。輸入後按 Enter 送出。聊天框不再顯示金幣訊息，裝備與素材訊息保留。
- **排行榜**：村莊廣場右側的告示牌，按 J 查看。分成冒險進度、累積金幣、擊殺魔物、擊殺魔王四項。

## 注意

- **免密碼的風險**：知道帳號名稱的人就能登入該帳號。適合朋友之間遊玩；如果要公開，建議之後加上密碼或 Google 登入。
- **資料可被竄改**：遊戲是純前端，懂技術的人可以竄改自己的存檔與排行榜數字。
- **免費額度**：Firebase 免費方案（Spark）支援同時 100 人連線，小規模遊玩綽綽有餘。
