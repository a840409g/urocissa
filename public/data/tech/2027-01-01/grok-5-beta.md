## 概要

SpaceX Super Intelligence 12/31 發表 Grok 5 測試版（Beta），定位是寫程式、工程與知識工作用的前沿模型。官方說它在 SpaceX 與 Tesla 內部的工程測試上超過所有公開模型；但在 Artificial Analysis 的綜合智力指數上，它是 60 分，落後 Claude Opus 5.6（65）和 GPT-6.3 Astra（61）。

## 模型與訓練

- 1.8 兆參數的 looped transformer，用 100 兆 token 訓練。
- 約 22 萬張 NVIDIA GPU 跑 11 天，訓練用自家新寫的 C++ 堆疊；目標硬體是 GB300 NVL72 機櫃，訓練時機櫃中位數跑在額定功率的 86%。
- 資料管線把原始資料轉成訓練資料快了約 10 倍，多數 SFT 實驗能在 30 分鐘內跑完全規模。
- 強化學習整套重寫，looped RL 跑到數千萬次 rollout。

## 推論

推論引擎完全用 CUDA 與 inline PTX 自寫，不依賴外部 kernel 或通訊函式庫；預填與解碼分池、透過 RDMA 連接，前綴快取橫跨 GPU、主機記憶體與 NVMe。官方說每張 GPU 產出的 token 是 Grok 4.7 的 5 倍。

## 成績

| 測試 | Grok 5 Beta | Opus 5.6 | GPT-6.3 Astra |
|---|---|---|---|
| AA 智力指數 | 60 | 65 | 61 |
| CodeBench 4.1 | 67.5% | 63.9% | 67.7% |
| SWE-Marathon | 85.0% | 未公布 | 81.7% |
| Terminal-Bench 4.1 | 67.7% | 73.7% | 66.2% |
| HLE-Diamond | 60.2% | 75.9% | 73.9% |
| APEX-Agents | 84.0% | 未公布 | 79.9% |

- 領先的多在 agent 與工程類（SWE-Marathon、FrontierSWE V2、APEX-Agents、TeslaBench），但其中幾項 Opus 5.6 沒有公布成績。
- Opus 5.6 在 Terminal-Bench 4.1、HLE-Diamond、DeepFinance、Harvey LAB 領先；CodeBench 4.1 是 GPT-6.3 Astra 小幅領先。
- 這些成績幾乎都是官方自己跑的，沒有獨立重現。

## 價格與取得

- 每百萬 token 輸入 2 美元、輸出 6 美元、快取 0.2 美元；測試期 API 打五折，用量上限也較高。
- 1M token 長 context 在測試期結束後是標準價的 3 倍。
- 每題成本：CodeBench 4.1 上 Grok 5 是 4.27 美元，Opus 5.6 是 15.62 美元；AA-Briefcase 上 Grok 5 是 7.93 美元，GPT-6.3 Astra 17.58 美元。
- 一般使用者要在 grok.com 申請測試資格，企業找業務窗口；安全評估細節會放在之後的模型卡。

## 討論

HN 討論串有 300 多分、230 則留言。nater5000 認為文章讀起來像 Musk 寫的行銷文，不該從行銷材料推論實驗室裡的工程細節，能公開寫出來的技術多半已是業界標準；inkysigma 說官方強調的 MFU 與 goodput，業界早就在量。也有人提到紐約時報關於 SpaceX 拿 Claude 回答蒸餾的報導，質疑成績從何而來。

[原文](https://spacexsi.com/news/grok-5)
