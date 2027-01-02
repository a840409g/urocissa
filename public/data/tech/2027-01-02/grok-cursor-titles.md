## 概要

Awful AI Tools 的 Austin Theriault 1/1 發表續篇，標題直指 Grok 與 Cursor 會蒐集送給本機模型的提示，而且預設可以拿來訓練。上一篇他發現 Cursor／Grok 會查詢 Microsoft Defender，這篇改看標題產生與摘要功能。

## Cursor

- 他反編譯 Cursor 編輯器 3.37.9，看到 `generateNameTabChatTitle` 呼叫 `nameTab` 服務，送出第一則使用者訊息和選取的圖片。
- 就算你用的是本機模型，產生對話標題時還是會送到 Cursor 自己的伺服器。
- 他在文件和程式裡都找不到能關掉的設定，TL;DR 直接說 Cursor 沒有辦法選擇不送。
- 反編譯的文字寫著使用一天後，產品會「儲存並學習」你的提示與其他使用資料。
- 依 Cursor 文件，隱私模式在企業團隊預設開啟，個人帳號預設關閉。

## Grok Build

- 首次啟動的資料分享畫面（標示 3.37.9）要勾選同意才能繼續，作者質疑這算不算真正的同意。
- 他攔截 npm 上的 Grok Build CLI 1.0.122：關掉遙測與 trace 上傳，再設 `GROK_TITLE_REFRESH=0`、`GROK_TURN_SUMMARY=0`，仍有一個帶 `session_title` 工具的請求送到 `api.x.ai`。
- 移除 xAI key 後，請求改送到本機 `127.0.0.1`；把 `session_summary` 模型指到本機，即使保留 xAI key 也只送本機。
- CLI 原始碼註解寫 `session_summary` 一定有值（預設 grok-4.6），不會跟著 session 模型走，作者懷疑是疏忽。

## 作者的保留

- 反編譯與截圖有 AI 工具協助，他說 AI 也往網站加了一些隨機資料與文字。
- 他不對舊版下結論，也說自己不是律師，對同意的解讀只是意見。
- 是否真的拿去訓練，他說「不知道」，沒有證據。
- 他承認可能讀錯反編譯碼，歡迎透過網站的證據提交頁更正。

## 實務上的意義

想讓提示完全留在本機的人，光選本機模型不夠，還要檢查標題、摘要這類附屬功能用的是哪個模型（編者整理）。

[原文：Awful AI Tools](https://awfulaitools.com/blog2)
