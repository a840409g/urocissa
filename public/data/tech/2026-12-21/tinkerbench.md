Thinking Machines Lab 12/18 發表 TinkerBench，測 agent 能不能從頭到尾自己把一個開放權重模型微調好。基準和 Proximal 合作開發，共 20 個任務。

## agent 要做什麼

每個任務只給一段使用情境和原始資料，以及每次執行 250 美元的 Tinker 額度。agent 要自己：

- 從清單裡挑一個開放權重底模。
- 把原始資料轉成訓練資料。
- 建自己的 eval。
- 在 Tinker 上微調，最後交出 checkpoint。

## 怎麼計分

交出的 checkpoint 用隱藏的評測集打分，同時看效能和推論成本。分數是平均 Pareto 提升（0 到 100），以一個「能力完美、而且便宜 1,000 倍」的假想模型為滿分基準。整個環境不能上網，一方面避免作弊或資料汙染，一方面讓不同時間跑的結果能比較。每個分數是三次獨立執行的平均。

## 排行榜

| 名次 | 模型 | 分數 |
|---|---|---|
| 1 | GPT-6.3 Astra | 31.4 |
| 2 | Fable 5.2 | 28.7 |
| 3 | Opus 5.5 | 26.9 |
| 4 | GPT-6.2 Astra | 24.6 |
| 5 | Gemini 4 Neon | 24.2 |
| 6 | GPT-6.2 Sol | 19.7 |
| 7 | Gemini 4 Carbon | 18.2 |
| 8 | Haiku 5.5 | 16.5 |

後段還有 Kimi K3.1 Pro（12.4）、Amazon Ergo 1.0、Sonnet 5、DeepSeek V4.1 Flash 和 Inkling 2 Small，都在 11 分左右。

## 結果說明了什麼

- 最好的 agent 平均讓任務效能提升約 30%（GPT-6.3 Astra 是 +28.2）。
- 微調出來的模型完成任務的推論成本約是前沿模型的 1%；文章說便宜 10 到 218 倍，效能接近最好的閉源模型。前三名把成本降了 19 到 29 倍。
- agent 的時間分在探索、做資料、做 eval 和訓練上，分數高的 agent 花更多時間在做 eval 和整理資料。
- 另一個小實驗裡，把每次預算從 10 美元加到 1,000 美元，效能持續上升。

## 限制

20 個任務只公開 10 個，完整任務集交給 Artificial Analysis 維護 TinkerBench-AA 排行榜。預算實驗只涵蓋 3 個模型、4 個任務。基準由 Tinker 的開發者自己出，環境綁在自家平台上。

原文：[TinkerBench: Measuring Agent Performance on Fine-Tuning Tasks](https://thinkingmachines.ai/news/tinkerbench)
