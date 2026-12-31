## 概要

River AI 12/31 釋出 River-1-Base，一個 2.66 兆參數的開放權重基礎模型，說是四人團隊約 60 天做出來的。它是沒做指令微調的「純基礎模型」，重心在程式、數學、科學推理與長 context。

## 架構

- 62 層全是 MoE，沒有 dense 層；每層 1,536 個路由專家，每個 token 啟用 16 個，另有 2 個共享專家。
- 總參數 2.66 兆、每個 token 啟用約 528 億，稀疏度約 50 倍，官方說是公開自迴歸基礎模型裡最高的。
- 原生 1M token context；注意力是局部滑動視窗 GQA 與全域 MLA 以 3:1 混用。
- 另有約 2,350 億參數的 Engram 記憶模組放在第 1 與第 30 層。

## 訓練與成本

- 15.42 兆 token、2,304 張 NVIDIA GB300，約 138 萬 GPU 小時。
- 持續 MFU 57.3%，24 小時滾動 goodput 中位數 97.7%。
- 以每小時 5.45 美元的示範費率估，總成本約 750 萬美元；官方說算力約是 33 兆 token 的 DeepSeek-V4-Pro-Base 的一半。
- context 分段拉長：16K 訓 14.05 兆 token，再 262K，最後在 1M 做冷卻。

## 成績（基礎模型對基礎模型）

| 測試 | River-1-Base | DSv4 Pro Base |
|---|---|---|
| SWE-bench Verified 功能題 | 59.91% | 44.40% |
| Aider Polyglot | 50.22% | 48.44% |
| MATH 4-shot | 82.18% | 71.24% |
| GPQA Diamond | 57.07% | 51.52% |
| MMLU-Pro | 74.34% | 71.98% |
| LongBench-v2 256K | 50.50% | 47.71% |

在預訓練損失上，它在 12 種程式語言都最低，但 Paloma100 多語言那項輸給 Kimi K3.1。

## 官方承認的弱點

- SimpleQA、TriviaQA 這類知識問答落後 DeepSeek 基礎模型，頁面沒給數字。
- 前 20 層有 25.5% 的 SwiGLU 單元一直沒被用到；整體閒置比例從 18.0% 降到 8.8%，第 20 層以後低於 2.2%。

## 授權

River Open Model License 允許任何規模的組織商用、研究、微調、RL、蒸餾與再發布，條件是散布的衍生模型名稱要清楚帶有「River」。權重放在 Hugging Face。

## 討論

HN 討論串 160 分左右。TZubiri 一開始就懷疑，認為參數量本身是容易灌水的指標，也不解為何有些成績比 30B 的模型還低；colingauvin 回說成績表就在頁面下方，平均比 DeepSeek 基礎模型高 5% 到 10%。segmondy 則質疑以 2.66 兆參數而言這樣算不算厲害。JoshTriplett 等人批評授權的命名條件，認為稱不上真正開放。

[原文](https://river.ai/river-1-base)
