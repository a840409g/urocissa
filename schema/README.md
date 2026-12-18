# 資料交接：技術日報怎麼寫進這個 repo

給每日排程（技術日報頻道）看的。格式由 `schema/tech.schema.json` 定義，推送前一定要跑檢查。

## 流程

1. 在 `public/data/tech/` 寫當天的 `<YYYY-MM-DD>.json`。
2. **每一則文章都要有全文整理**：寫 `public/data/tech/<YYYY-MM-DD>/<id>.md`，並在 JSON 該則加 `"body": true`。網站只有標了 `body` 的才會出現「讀全文」。檢查目前還沒強制每則都要有，補完既有日報後會強制，之後沒有 `body` 的檔會被擋下。
3. 更新日期索引：`npm run reindex -- tech`（自動算日期與則數，不要手改 `index.json`）。
4. 檢查：`npm run validate`，要印出「資料檢查通過」。沒過就修，不要推送。
5. commit 並推到 `main`。Cloudflare 會自動建置；建置時會再跑一次檢查，沒過就不部署，網站維持上一版。

只在平日產出，週末沒有檔案是正常的。不要寫 `sample: true`（那只給範例資料用）。

## 日報檔

```json
{
  "daily": "tech",
  "date": "2026-12-17",
  "title": "技術日報 2026-12-17",
  "pick": "3",
  "items": [
    {
      "id": "3",
      "section": "agent",
      "title": "標題",
      "summary": "日報頁看到的摘要，600 字以內",
      "counter": "反方或限制（沒有就不要寫這個欄位）",
      "url": "https://原文網址",
      "source": "原文網域",
      "body": true
    }
  ]
}
```

- `section` 只能是：`ai`（AI 工具與平台更新）、`agent`（Agent 開發實務）、`arch`（架構與系統設計）、`sec`（安全公告）、`radar`（新技術雷達，週一才有）。
- `id` 用英數、`_`、`-`，40 字以內，同一天不重複。`pick` 是今日一篇，要是其中一則的 `id`。
- `url` 只收 `https`。不要多寫沒列的欄位，多寫會被擋下。
- 有 `.md` 就一定要有 `"body": true`；標了 `body` 就一定要有 `.md`。

## 全文檔（Markdown）

每篇約 1,000 中文字，約原文的三分之一。只寫重點與取捨，用自己的話整理，不逐字翻譯，引文不超過一句。結尾附原文連結。

支援的語法：`##`／`###` 標題、`- ` 條列、`> ` 引言、`|` 表格（要有 `|---|` 分隔列）、行內 `**粗體**`、`` `程式碼` ``、`[文字](https://…)`。不支援圖片、有序清單、HTML（HTML 會被當成純文字顯示）。第一行不用寫文章標題，標題在 JSON 裡。

範例見 `public/data/tech/2026-12-17/9.md`。

## 常見錯誤

| 訊息 | 處理 |
|---|---|
| `沒列在 index.json` 或 `count 是 …` | 跑 `npm run reindex -- tech` |
| `標了 body，但 …md 不存在` | 補 `.md`，或把 `body` 拿掉 |
| `沒有對應的 body 標記` | 在 JSON 該則加 `"body": true`，或刪掉 `.md` |
| `must match pattern "^https://…"` | `url` 改成 https |
| `must NOT have additional properties` | 拿掉多寫的欄位 |
