Cloudflare 12/23 介紹 Workers AI 的「TEPD 拆分」：在原本 prefill 與 decode 兩段之前，再把 tokenize 和視覺編碼拆成各自能擴容的服務。第一個實作和測試的模型是 DeepSeek-V4.1-Flash-1214，之後會推到其他模型。

## 原本的問題

tokenize、編碼和 prefill 原本在同一個 pod：

- tokenize 吃 CPU，預設只有一個 tokenizer worker，一個大請求就會讓後面的小請求排隊。
- 視覺編碼器的 GPU 記憶體平常大多閒著，卻壓縮了 KV cache 能用的空間。
- 多數錯誤只影響單一請求，但編碼器嚴重故障會讓整個 prefill pod 下線，重啟要好幾分鐘。

## 新架構

由一個 Rust 負載平衡器協調：

- **Tokenizer 服務**：只用 CPU，跑 vLLM 的 render 入口，回傳 token ID 和圖片佔位位置。
- **圖片 token 位置**：DeepSeek 的圖片 token 位置取決於像素尺寸，負載平衡器從圖片標頭就能算出，不必解碼像素，再先查快取命中才決定要不要呼叫編碼器。
- **KV Lookup 服務**：另一個 Rust 服務，透過 ZeroMQ 事件索引 GPU 記憶體、主機 DRAM 和 Mooncake（L1 到 L3）裡的快取頁，預測每個 prefill pod 的前綴命中。
- **編碼結果**：透過 vLLM 的 EC Connector 和 Mooncake 的 RDMA，直接寫進選定 prefill GPU 的記憶體。
- 已被可重用 KV 前綴涵蓋的圖片直接跳過。索引過期、embedding 不在時，prefill pod 快速拒絕，負載平衡器換較新的視圖重試。
- 用戶端不必再帶 session affinity header 才能被有效路由。

## 測試數字

- Tokenizer 吞吐從 1 個副本到 6 個副本，由每秒 525 萬升到 2,913 萬個輸入 token。
- 編碼器測試（512 題 MP-DocVQA、暖快取、32 個並行）：請求吞吐是舊版 4.2 倍（每張使用中 GPU 3.1 倍），p90 首 token 時間從 3.16 秒降到 0.49 秒，需編碼的圖片從 1,485 張降到 278 張。
- 路由測試（QuALITY）：GPU 快取命中率從 58.2% 升到 87.3%，從 Mooncake 取的比例從 33.2% 降到 5.0%。

## 正式環境

切換後 TEPD 承接約 89% 流量（之前 0.8%）。p95 首 token 時間從 10.31 秒降到 4.96 秒，每秒 prompt token 增加 24.2%，p99 prefill 排隊時間從 4.43 秒降到 2.20 秒；已快取的多模態前綴有 92.36% 跳過編碼。要注意前後兩個時段的流量組合和機隊規模不同，不是對照實驗。

[原文](https://blog.cloudflare.com/tepd-disaggregation/)
