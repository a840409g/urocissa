Google Cloud 發表開源的 Spanner code graph（SpannerCG）：把程式碼庫的結構建成圖存進 Spanner，讓 AI coding agent 用圖查詢找程式，不必一直 grep 和整檔讀取。

## 想解決的問題

文章說大型程式碼庫導入 AI coding 時會撞上「token 牆」，agent 有四到六成的回合和 token 花在找程式（這個比例沒有註明來源）。問題有三個：

- 還沒寫出能用的程式就先撞到用量上限、速率限制或 context 上限。
- 前面讀進來的內容每一輪都會再送一次，成本一路疊加。
- 無關檔案稀釋推理品質，agent 也看不到改動在微服務之間的影響範圍。

## 怎麼運作

- 在本機或 CI 解析程式碼，把語法結構、符號定義、呼叫路徑和跨 repo 相依建成圖。
- 圖的中繼資料存在你自己管理的 Spanner，適用既有的安全政策、CMEK 加密和區域落地設定；原始碼留在自己的環境。
- agent 透過 MCP 查詢精確的程式片段、呼叫鏈和影響路徑。文章點名 Claude Code、Antigravity、Codex 都有外掛，其他支援 MCP 的 agent 用 `spannercg connect` 接上。
- 可以選擇餵 SCIP 索引，讓引用關係由編譯器驗證，跨多層找呼叫鏈、引用和受影響的測試時更準。
- 平台團隊在 CI 為每個 repo 建一次索引，之後 PR 合併時跑 `spannercg sync` 增量更新，所有 agent 查到的都是最新狀態。

## 宣稱的效益

一份共用的圖服務整個團隊，省下的量會累加；不用把每個 repo 拉到本機也能看跨服務的關係；索引由平台團隊集中管理。

數字方面，Google 說內部 A/B 測試在開源 repo 上，最多省 50% token、少 65% 工具呼叫，節省幅度依程式碼結構、語言、模型推理強度和 agent 的輸出上限而不同。但文章沒有公開用了哪些 repo、哪些模型和 agent、什麼任務，也沒有變異數；「最多」代表的是最好的情況，不是一般結果。

## 授權與成本

客戶端在 GitHub 上以 MIT 授權開源，改自另一個開源專案 CodeGraph，內容包括 CLI、索引器、MCP 伺服器和各 agent 的外掛。後端則是 Google 的資料庫：團隊用要接 Spanner Enterprise，個人想在本機試，可以用 Spanner Omni 開發版，但只能用 90 天；repo 也說 Omni 模式只適合單機實驗。

## 要注意的地方

把「圖」交給 agent 的想法不新，重點在它把索引放在雲端資料庫集中共用，代價是綁定 Spanner。效益數字沒有完整方法，導入前最好在自己的程式碼庫上量一次。

原文：[Cut AI coding agent token costs with code graphs on Spanner](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner)
