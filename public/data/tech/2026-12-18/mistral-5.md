Mistral 在 12 月 17 日發表 Mistral 5 系列的預覽版，這次和 NVIDIA 合作，先放出 Flash 與 Nano 兩個開放權重模型。兩者都是 MoE（混合專家）架構，前段預訓練由 Mistral 和 NVIDIA Nemotron 團隊一起做，後段調校由 Mistral 自己做。

## 兩個模型的定位

| 模型 | 總參數 | 每次啟用 | 定位 |
|---|---|---|---|
| Flash | 422B | 24B | agent 與寫程式的主力 |
| Nano | 95B | 7B | 大量、低延遲、低成本的工作 |

Nano 的體積大約是一般前沿模型的十分之一，單張 Hopper GPU 就能跑。兩個都支援文字、多模態、推理與工具呼叫。

## 價格

API 預覽價每百萬 token：Flash 輸入 0.21 美元、快取輸入 0.025 美元、輸出 0.60 美元；Nano 剛好是一半。以這個價位來說，它瞄準的是「量大、夠用就好」的 agent 工作，而不是跟頂級閉源模型比最高分。

## 跑分怎麼看

Mistral 給了很多數字，重點有幾個：

- **內部 monorepo 測試：** 拿 200 個已合併、沒進訓練資料的 PR 改成可驗證的任務。通過率從 Devstral 2 的 6%、Large 4 的 60%，到 Flash 的 77%。Nano 比 Large 4 好，速度快 15 倍以上。
- **困難 agent 任務：** Flash 72.1%、Nano 66.7%，對照 Claude Opus 5.5 75.5%、Gemini 4 Neon 74.3%、GPT-6.1 Sol 82.9%。也就是說，開放權重模型離頂尖閉源模型只剩幾個百分點，但還沒追上。
- **第三方盲測（Surge AI）：** Flash 對上 Kimi K3.1 的勝率 68%，對 DeepSeek 新版 64%。
- **其他領域：** 物理難題、晶片設計、機械 CAD、試算表等都有比較，Flash 多半接近或略勝其他開放模型。

安全方面，Mistral 說兩個模型拒絕惡意資安請求的比例是開放模型裡最高的；做紅隊、滲透測試要另外申請，並通過身分審核。

## 授權與取得

授權叫 Mistral Ecosystem Open-Weight 5，是改過的 MIT。一般使用、測試、跑分都可以，但模型託管商或營收很大的公司要另外談。權重放在 Hugging Face、OpenRouter 與 Mistral 平台，付費的 Mistral Vibe 使用者可以直接用。

## 取捨與疑點

- 這是預覽版，官方自己說之後還會改進。
- 大部分數字來自 Mistral 自己的內部評測，第三方的只有一部分。官方也承認公開的 agent 評測很快就被刷爆，參考價值有限。
- 文章裡同一個對照模型出現兩個版本號，圖表標籤也不太對得上，讀數字時要保留一點。
- HN 上有人說 Mistral 前幾代實際用起來不如跑分，也有人懷疑比較對象挑過。

如果你在找便宜、可自架的 agent 模型，Flash 值得實測；但授權條件和「營收大就要談」這條，商用前要先看清楚。

原文：[Mistral 5 Flash and Nano preview](https://mistral.ai/news/mistral-5/)
