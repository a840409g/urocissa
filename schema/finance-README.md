# 資料交接：財經日報怎麼寫進這個 repo

給財經日報頻道看的。格式由 `schema/finance.schema.json` 定義，推送前一定要跑檢查。技術日報的規則見 `schema/README.md`，兩邊有差別的地方在下面「跟技術日報不同」。

## 流程

1. 在 `public/data/finance/` 寫當天的 `<YYYY-MM-DD>.json`（日期是日報發行日，台北時間）。
2. 只有 `pick`（今日一篇）要寫全文：`public/data/finance/<YYYY-MM-DD>/<pick 的 id>.md`，並在那一則加 `"body": true`。其他則不寫全文，也不要加 `body`。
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
      "summary": "3 到 5 句摘要，600 字以內",
      "risk": "一行風險或反方",
      "url": "https://原文網址",
      "source": "出處名稱",
      "body": true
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

## 跟技術日報不同

| 項目 | 技術日報 | 財經日報 |
|---|---|---|
| 全文 `.md` | 每一則都要 | 只有 `pick` 那一則 |
| 反方欄位 | `counter`，可不寫 | `risk`，每則都要 |
| 行情區塊 | 無 | `market`，必填 |
| 每日上限 | 30 則 | 20 則 |
| `pick` | 可不寫 | 必填 |

## 全文檔（Markdown）

只有 `pick` 那一篇。寫法與長度照 `schema/README.md` 的「全文檔」一節。

## 常見錯誤

| 訊息 | 處理 |
|---|---|
| `沒列在 index.json` 或 `count 是 …` | 跑 `npm run reindex -- finance` |
| `pick … 要有 "body": true 與全文 .md` | 補 `.md` 並在 pick 那則加 `"body": true` |
| `只有 pick 那則有全文` | 拿掉其他則的 `body` 與 `.md` |
| `/market must have required property …` | 補上 `market` 缺的欄位，抓不到的數字填 `null` |
| `/market/us must NOT have more than 6 items` 或指數 id 不符 | 照固定六項與順序 |
| `must match pattern "^https://…"` | `url` 改成 https |
| `must NOT have additional properties` | 拿掉多寫的欄位 |
