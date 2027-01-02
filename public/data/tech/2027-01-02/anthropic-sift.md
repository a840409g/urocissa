## 概要

Anthropic 在說明中心發布公告，承認「非故意」把 Claude 的對話、專案與 artifact 標題送給防詐廠商 Sift，少數情況還包括手機定位。Sift 是 Anthropic 用來偵測假帳號和詐騙的廠商，Anthropic 說 Sift 不需要這些資料、本來就不該送。

## 送出了什麼

- 標題：多半是 Claude 自動產生的簡短摘要，但也可能原樣引用提示，或是使用者自己改過的標題。完整對話沒有送出。
- 頁面網址：從帶預填提示的連結開啟 Claude 時，網址可能含那段提示；Claude Console 的網址可能含搜尋文字、用量篩選，或分享的 Playground 連結裡的提示開頭。
- 定位：手機 App 如果開了定位權限，2025 年 9 月到 2026 年 7 月發布的版本可能讓 Sift 收到裝置位置。

## 受影響的產品與期間（標題）

| 產品 | 期間 |
|---|---|
| Claude 網頁與 Desktop（所有方案） | 2024 年 6 月到 2026 年 12 月 |
| Claude Code 網頁版 | 2026 年 1 月到 5 月 |
| Desktop 裡的 Claude Code | 2026 年 1 月到 12 月 |
| Claude Duet 網頁與 Desktop | 2026 年 9 月到 12 月 |

不受影響：Claude API、Amazon Bedrock、Google Vertex AI、Microsoft Foundry、終端機版 Claude Code、第三方模式的 Claude Desktop、Claude for Government；API 請求與回應也沒送出。

## 後續處理

- Anthropic 正在替所有使用者修正。
- Sift 向 Anthropic 保證不拿標題資料訓練模型，並協助盡快刪除。
- Anthropic 正在稽核送給所有其他廠商的資料，之後會再更新。

## 使用者要做的事

- iOS 或 Android：把 Claude App 更新到 1.260709 以上。
- 網頁或 Desktop 上的 Claude、Claude Duet：重新整理開著的分頁，並重開 Claude Desktop。

## 反方與質疑

- HN 上 gruez 看到定位那段後說，這比使用者原本查到的還糟。
- ashkankiani 注意到公告寫的是「我們最近發現」，沒有提到最早是誰發現、也沒致謝。

[原文：Claude 說明中心](https://support.claude.com/en/articles/19350237-chat-titles-and-location-data-erroneously-shared-with-our-fraud-prevention-provider)
