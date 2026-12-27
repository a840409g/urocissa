## 這是什麼

Intel 在 12/23 的新聞稿介紹即將推出的 GPU D270，重點放在軟體已經就緒。D270 採 Xe3P 架構，定位是高容量 AI 推論：最多 480GB LPDDR5X、350W 功耗、標準氣冷 PCIe 卡，主打能放進現有資料中心。目標工作負載包括大模型、長 context、高並行推論與 agent。

## 軟體

- 走開源框架：PyTorch、vLLM、SGLang。
- 測試用 vLLM 0.34.0 與 SGLang 0.5.23 的 XPU 版容器，搭配各自的 XPU kernel，PyTorch 為 2.16 的 XPU 預覽版。
- 列出的支援模型有 Mistral-5 Nano／Flash、Mistral-Large-4、Inkling-2-Mini、Beam-1.0、Flint、Ergo、Qwen4-35B-A3B、DeepSeek V4.1 Flash、Muse Glimmer 1.5 等。
- 示範：每個模型在開源終端 coding agent Oh My Pi 裡畫「騎腳踏車的鵜鶘」SVG，用一到八張卡不等。

## 數字

Intel 自測單張 D270 跑 Qwen4-35B-A3B，MXFP4 量化、8K 輸入 1K 輸出、開多 token 預測（MTP）：

| 模式 | 輸出 token/s | 平均 TPOT |
|---|---|---|
| 互動 | 近 1,000 | 低於 8 ms |
| 高吞吐 | 超過 2,000 | 低於 30 ms |

vLLM 並行 64 時是每秒 2,119.5 token，平均首 token 時間 2,137 ms。MTP 草稿接受長度 SGLang 2.82、vLLM 2.60。效能來自 MXFP4 的 MoE 矩陣運算與 KV cache（約可放 BF16 三倍的 token）、融合 kernel 與解碼用完整 XPU graph 等最佳化。

## Meta 的 Muse Glimmer 1.5

新聞稿另外提到 Meta 的 Muse Glimmer 1.5：30B 參數、可處理文字、圖片與影片的開放權重多模態模型。Intel 說已在單張 D270 上用 SGLang 與 vLLM 驗證，為它的預設 INT4 與 MXFP4 checkpoint 寫了新的載入器與原生 kernel；這個模型也能跑在 Xeon 處理器與 Arc Pro B 系列 GPU 上。

## 測試環境

主機是一顆 48 核 Xeon 6741P、768GB DDR5、Ubuntu 26.04.1，裝四張 D270 但只用一張（TP1），每張 PCIe Gen5 x16、功耗上限 350W。輸入輸出長度 8192／1024、批次 16,384 token、開 prefix caching，每種設定都重開伺服器，用 AIPerf 0.14.0 取三次的中位數。

## 該保留的地方

- 測試卡是量產前版本，數字是 Intel 12/12 的早期工程量測，沒有第三方驗證。
- 測試機每張卡是 160GiB，和「最多 480GB」的說法不同。
- 沒有上市日期與價格。

## HN 上的看法

有人從 1280 位元匯流排、9.4 GT/s 推算頻寬約 1.5 TB/s；有人指出 Intel 參考板只有 160GB，480GB 要靠合作廠商的板子。價格上有人估八千到一萬五千美元不等，也有人覺得它頂多比 M5 Ultra 便宜一點，軟體成熟度是大問號；還有人說這種卡大概只賣得到大企業手上，並提到 Intel 過去常砍掉有潛力的產品線。

原文：[Intel GPU D270 新聞稿](https://www.intel.com/content/www/us/en/newsroom/news/artificial-intelligence/gpu-d270-frontier-ai-models.html)
