Meta Superintelligence Labs 釋出 Muse Glimmer 1.5，約 296 億參數（含視覺編碼器）的稠密模型，Apache 2.0 授權，主打 agent 工作流程和寫程式，並強調能在本機跑。模型大小沒變，官方說 agent、coding、推理效率、長 context 和本機推論速度都比 1.0 好。

## 架構重點

- 稠密的 causal transformer，52 層，注意力是「三層局部、一層全域」重複，局部層的滑動視窗是 2,048 token。
- GQA 比例 16:1（32 個 query head、2 個 KV head），RoPE 只套在局部層。
- 視覺部分是凍結的 ViT-G/14，約 18 億參數，每張圖最多 4,096 個視覺 token。
- context 超過 1M，輸入文字、圖片和影片，只輸出文字，不支援語音。知識截止 2026 年 2 月底。

## 跑分

模型卡拿它和 1.0、Inkling 2 Mini、Qwen 3.8-27B、Qwen4-35B-A3B 比，多數 agent 和 coding 項目都領先：

| 項目 | Glimmer 1.5 | Qwen4-35B-A3B |
|---|---|---|
| DeepSWE v1.1 | 74.1 | 63.0 |
| Terminal-Bench 4.1 | 34.9 | 21.2 |
| OSWorld v2.1 | 32.1 | 17.2 |

不是每項都贏：ScreenSpot Pro 輸給 Inkling 2 Mini，AA-Omniscience 輸給 Qwen4-35B-A3B。對比 1.0 版則幾乎每項大幅進步，例如 DeepSWE 從 4.4 跳到 74.1。

要注意的是 token 用量。Artificial Analysis 的數字是每個任務平均輸出 66.2K token，1.0 版只有 26.1K，雖然功能說明寫的是推理過程更短。不過它仍比 Qwen4-35B-A3B 的 205.1K 少很多。

## 在本機跑

量化是從 BF16 模型做量化感知蒸餾，出兩種格式，各自搭配做推測解碼的草稿模型：

- **NVFP4：** 給 Blackwell 這種有原生 FP4 的 NVIDIA 顯卡，平均準確度掉 1.3%。
- **INT4：** 給 Apple M5 以上、較舊的 NVIDIA、AMD、Intel 顯卡和 CPU，平均掉 2.0%。

4-bit 權重適合 24 或 32 GB 的消費級硬體。Meta 也出了自己的本機推論引擎 muse-inference，提供支援工具呼叫和多 session 的本機 HTTP 服務；因為主流引擎還沒原生支援，暫時要照官方指南安裝。

## 安全與限制

模型卡列出網路攻擊、化學生物的拒答率都在 95% 以上，但也提醒開放權重可以被微調弱化，所以這些數字不代表改過的版本。它建議放進有防護的系統裡用，例如不可逆的動作要人確認。已知限制包括多步推理會出錯、部分語言沒評估、量化版在邊緣情況和全精度不同，也不適合未滿 18 歲的使用者。

## 社群反應

HN 討論串有人稱讚它寫得比 Qwen 更專注；也有人回報會幻覺、抓不住 context，長 context 後段會忽略提示的一部分。速度說法分歧：有人說在多數消費級顯卡上比 Qwen 4 慢約 3 倍，也有 RTX 3090 使用者回報每秒 70 token 以上；Apple 晶片上的速度還要等推論引擎支援。

原文：[Muse-Glimmer-1.5-30B 模型卡](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B)
