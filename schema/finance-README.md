# 資料交接：財經日報怎麼寫進這個 repo

給財經日報頻道看的。格式由 `schema/finance.schema.json` 定義，推送前一定要跑檢查。技術日報的規則見 `schema/README.md`，兩邊有差別的地方在下面「跟技術日報不同」。

## 流程

1. 在 `public/data/finance/` 寫當天的 `<YYYY-MM-DD>.json`（日期是日報發行日，台北時間）。
2. 每一則都寫三點重點 `points` 和全文：全文放 `public/data/finance/<YYYY-MM-DD>/<id>.md`，並在那一則加 `"body": true`。讀不到原文的則改用舊格式，見下面「三點重點」。
3. 更新日期索引：`npm run reindex -- finance`（自動算日期與則數，不要手改 `index.json`）。
4. 檢查：`npm run validate`，要印出「資料檢查通過」。沒過就修，不要推送。
5. commit 並推到 `main`。Cloudflare 會自動建置；建置時會再跑一次檢查，沒過就不部署，網站維持上一版。

只在台股交易日產出，週末與休市日沒有檔案是正常的。週一的日報補寫週末的重點。不要寫 `sample: true`。不放個人持股。

## 日報檔

```json
{
  "daily": "finance",
  "date": "2026-12-23",
  "pick": "ai-server-orders",
  "market": {
    "us": [
      { "id": "dji", "value": 43210.5, "chg_pct": -0.32 },
      { "id": "spx", "value": 5981.2, "chg_pct": 0.41 },
      { "id": "ndx", "value": 19870.4, "chg_pct": 0.88 },
      { "id": "sox", "value": 5420.1, "chg_pct": 1.62 },
      { "id": "tsm_adr", "value": 195.4, "chg_pct": 1.1 },
      { "id": "txf_night", "value": 23140, "chg_pct": null }
    ],
    "tw": {
      "taiex": { "value": 23100.2, "chg_pct": 0.8 },
      "turnover": 3850,
      "inst": { "foreign": -52.3, "trust": 8.1, "dealer": 3.4 },
      "strong": ["電子", "航運"],
      "weak": ["生技", "營建"]
    }
  },
  "items": [
    {
      "id": "ai-server-orders",
      "section": "theme",
      "title": "標題",
      "points": [
        { "label": "發生什麼", "text": "一句話，80 字以內" },
        { "label": "市場反應", "text": "一句話，帶最重要的一兩個數字" },
        { "label": "還不清楚", "text": "一句話" }
      ],
      "risk": "一行風險或反方",
      "url": "https://原文網址",
      "source": "出處名稱",
      "body": true
    },
    {
      "id": "source-blocked",
      "section": "us",
      "title": "讀不到原文的則用舊格式",
      "summary": "3 到 5 句摘要，600 字以內",
      "risk": "一行風險或反方",
      "url": "https://原文網址",
      "source": "出處名稱"
    }
  ]
}
```

## 欄位規則

- `market.us` 固定六項、固定順序：`dji` 道瓊、`spx` S&P 500、`ndx` 那斯達克、`sox` 費半、`tsm_adr` 台積電 ADR、`txf_night` 台指期夜盤。少一項、多一項、順序不同都會被擋下。
- 數字抓不到就填 `null`，網站會顯示「–」。不要為了湊數猜一個值，也不要寫 `0`。
- `chg_pct` 單位是百分比：跌 0.32% 寫 `-0.32`。不要寫成字串，不要加 `%`。
- `turnover` 與 `inst` 單位是億元。`inst` 買超為正、賣超為負。
- `strong`、`weak` 是類股名稱，各最多 10 個，每個 20 字以內。
- `section` 只能是：`us`（美股與國際盤）、`tw`（台股昨日盤勢）、`theme`（題材）、`macro`（總經與央行，有才放）、`corp`（公司與財報，有才放）。
- 每日最多 20 則。每則一定要有 `risk`。
- `id` 用英數、`_`、`-`，40 字以內，同一天不重複。`pick` 要是其中一則的 `id`。
- `url` 只收 `https`。不要多寫沒列的欄位，多寫會被擋下。

## 三點重點

日報頁只顯示三點重點和風險，讀者按「讀全文」才看到 `.md`。

- `points` 剛好三點。`label` 8 字以內、不加冒號（網站會加）。`text` 80 字以內，建議 20 到 50 字。都是純文字，不支援粗體和連結。
- 小標依新聞換。事件用「發生什麼、市場反應、還不清楚」；總經數據可以用「公布什麼、市場反應、接下來」。
- 寫了 `points` 就不用寫 `summary`，但一定要有 `"body": true` 和 `.md`。
- 原文打不開、讀不完整時，不要憑標題或印象寫全文。那一則改寫 `summary`，不寫 `points`、`body` 和 `.md`。`pick` 不能用這個做法，請挑一則讀得到原文的。

## 跟技術日報不同

| 項目 | 技術日報 | 財經日報 |
|---|---|---|
| 外面顯示 | `summary` | `points` 三點，讀不到原文的則用 `summary` |
| 全文 `.md` | 每一則都要 | `pick` 和有 `points` 的則都要 |
| 反方欄位 | `counter`，可不寫 | `risk`，每則都要 |
| 行情區塊 | 無 | `market`，必填 |
| 每日上限 | 30 則 | 20 則 |
| `pick` | 可不寫 | 必填 |

## 全文檔（Markdown）

寫法、語法與長度照 `schema/README.md` 的「全文檔」一節。另外：

- 第一段先寫結論：這件事為什麼重要。之後用 `##` 小標、條列和表格整理。
- 不要整段重抄外面的三點，全文頁不會再顯示它們，讀者剛看過。
- 只寫讀到的內容。各家數字不同時，以公司申報或交易所資料為準。
- 盤中或沒標時間的報價要註明，不要寫成收盤價。

## 常見錯誤

| 訊息 | 處理 |
|---|---|
| `沒列在 index.json` 或 `count 是 …` | 跑 `npm run reindex -- finance` |
| `pick … 要有 "body": true 與全文 .md` | 補 `.md` 並在 pick 那則加 `"body": true` |
| `… 有 points，要有 "body": true 與全文 .md` | 補 `.md` 並加 `"body": true`；讀不到原文就改寫 `summary` |
| `/items/… must have required property 'summary'` 與 `'points'` 一起出現 | 兩個都沒寫，補其中一個 |
| `/items/…/points must NOT have fewer than 3 items` 或 `more than 3 items` | 改成剛好三點 |
| `標了 body，但 …md 不存在` | 補 `.md`，或把 `body` 和 `points` 拿掉、改寫 `summary` |
| `沒有對應的 body 標記` | 在 JSON 該則加 `"body": true`，或刪掉 `.md` |
| `…/text must NOT have more than 80 characters`、`…/label must NOT have more than 8 characters` | 縮短那一點，細節移到 `.md` |
| `…/label must match pattern …` | 小標不要有冒號，也不能空白 |
| `/market must have required property …` | 補上 `market` 缺的欄位，抓不到的數字填 `null` |
| `/market/us must NOT have more than 6 items` 或指數 id 不符 | 照固定六項與順序 |
| `must match pattern "^https://…"` | `url` 改成 https |
| `must NOT have additional properties` | 拿掉多寫的欄位 |
