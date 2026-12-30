# Kyudo Tori

日本弓道審查資訊的查詢網站。把各地弓道連盟分散的審查公告整理成一致的格式，方便依地區、段位和月份查詢。

**網站：[https://kyudo-tori.vercel.app](https://kyudo-tori.vercel.app)**（繁體中文、日文、英文）

> 本站是個人專案，不是弓道連盟的官方網站。日期、段位和報名方式請以各連盟的官方公告為準。

## 功能

- 分成「即將舉辦」與「歷史資料」瀏覽
- 依都道府縣、段位、月份篩選，篩選結果可以用網址分享
- 標示資訊完整度：「僅概要資訊」或「要項已發布」
- 加入行事曆：Google 日曆或 `.ics` 檔
- 連到 Google 地圖查看會場
- 支援電腦、平板與手機

## 收錄範圍

目前收錄 10 個都道府縣（2026 年 12 月）：

北海道（札幌）、千葉、東京（第一、第二地區）、神奈川、石川、愛知、大阪、高知、福岡、鹿兒島

## 資料來源與更新方式

資料來自各地弓道連盟公開的網頁與 PDF，由 [shinsa-tori](https://github.com/ckwhen/shinsa-tori) 擷取並整理後存入 PostgreSQL。

- **更新頻率**：手動更新，沒有固定週期。最後校對日期顯示在網站頁尾。
- **缺少的資訊**：來源沒有寫的日期、地點或段位會留空，不自行推測。
- **資訊階段**：多數資料來自年度行程表，只有概要。要項發布後，資料可能會再更新。

發現資料有誤，請透過網站的[聯絡頁](https://kyudo-tori.vercel.app/zh-tw/contact)告知。

## Tech Stack

| 項目 | 使用技術 |
|---|---|
| 網站 | Next.js 16、React 19、TypeScript |
| 樣式 | Tailwind CSS 4 |
| 多語系 | next-intl |
| 資料庫 | PostgreSQL、Drizzle ORM |
| 寄信 | Resend |
| 部署 | Vercel、Neon |

## 本機開發

需要 Node.js 22、pnpm 10 和 Docker。

1. 下載並安裝套件

   ```bash
   git clone https://github.com/ckwhen/kyudo-tori.git
   cd kyudo-tori
   nvm use
   pnpm install
   ```

2. 啟動本機資料庫

   ```bash
   docker run -d --name kyudo-tori-dev \
     -e POSTGRES_PASSWORD=postgres \
     -e POSTGRES_DB=kyudo_tori \
     -p 5433:5432 postgres:16
   ```

3. 在專案根目錄建立 `.env.local`

   ```dotenv
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/kyudo_tori
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   RESEND_API_KEY=re_placeholder
   CONTACT_EMAIL_ADDRESS=you@example.com
   ```

4. 建立資料表

   ```bash
   DRIZZLE_DATABASE_URL=postgresql://postgres:postgres@localhost:5433/kyudo_tori pnpm drizzle-kit push
   ```

   這個指令會直接修改資料庫結構，請只對本機資料庫執行。

5. 啟動網站

   ```bash
   pnpm dev
   ```

   開啟 `http://localhost:3000`。新資料庫沒有審查資料，所以列表會是空的；資料需要由 [shinsa-tori](https://github.com/ckwhen/shinsa-tori) 匯入。

### 環境變數

| 名稱 | 用途 | 必填 |
|---|---|---|
| `DATABASE_URL` | 網站讀取的 PostgreSQL 連線字串 | 是 |
| `NEXT_PUBLIC_SITE_URL` | 網站網址，結尾不加 `/`，必須與實際網址相同 | 是 |
| `RESEND_API_KEY` | 聯絡表單寄信金鑰；沒有設定會建置失敗 | 是 |
| `CONTACT_EMAIL_ADDRESS` | 聯絡表單的收件信箱 | 使用表單時 |
| `NEXT_PUBLIC_KOFI_URL` | 贊助連結；沒有設定就不顯示按鈕 | 否 |
| `DRIZZLE_DATABASE_URL` | 只供 `drizzle-kit` 使用 | 建立資料表時 |
| `ALLOWED_DEV_ORIGINS` | 允許連到開發伺服器的其他來源，以逗號分隔 | 否 |

### 常用指令

| 指令 | 用途 |
|---|---|
| `pnpm dev` | 啟動開發伺服器 |
| `pnpm lint` | 檢查程式碼 |
| `pnpm format` | 排版 `.tsx` 並排序 Tailwind class |
| `pnpm build` | 正式建置（需要能連上資料庫） |

## 授權

程式碼以 [Apache License 2.0](./LICENSE) 授權。審查資訊的權利屬於各發布單位。
