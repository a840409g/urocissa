## 概要

Nightwatch Cybersecurity 12/31 的文章（頁面沒署名作者）實測在 M4 Mac 上跑本地模型當寫程式輔助，結論是「夠用」，但不會取代雲端前沿模型的訂閱。

## 設定

- 機器：24GB 的 M4 Mac mini（2024），以及 16GB 的 M4 MacBook Air（2025）。
- 推論引擎：Splash，開源、針對 Qwen 模型最佳化，有桌面 GUI。
- 模型：Qwen3.6-35B-A3B 的 Q2 量化版。Splash 上其他模型不是太慢就是太大。
- Coding agent：Pi harness，可從 Splash 的選單直接接上。
- 附錄提到也可以用 LM Studio（內含 Splash 引擎），搭配一個 DFlash2 草稿模型做推測解碼；設定較複雜、選項較少，速度差不多。

## 實測數字

| 機器 | 速度 | 系統記憶體用量 |
|---|---|---|
| Mac mini 24GB | 平均每秒 70 到 80 token | 13 到 15GB |
| MacBook Air 16GB | 平均每秒 25 token | 約 8GB |

- Mac mini 同時開一兩個 session 仍算好用。
- MacBook Air 的 context 視窗較小、有點遲緩，但在飛機上這類情況可以應急。
- Mac mini 每天寫入磁碟 10 到 20GB，作者在研究外接 SSD。
- 兩台都沒有明顯變熱或風扇加速，耗電比其他應用低，精確數字還在整理。

## 品質評估

- 作者認為品質約等於 6 到 9 個月前的前沿模型。
- 適合：實作函式、簡單重構、較小的軟體工程工作；離線或資源有限時使用；單人單一 session 的簡單設定。
- 不適合：agent 群或「軟體工廠」式的大量平行工作。
- 他們不會因此丟掉雲端訂閱，但認為這是能涵蓋部分實驗室工作的可用替代方案，也預期本地推論還會再進步。

## 討論

HN 討論串約 37 分、14 則留言。sgarland 說無法想像 Q2 量化的 35B-A3B 對任何事「夠用」，但承認該先試過再下判斷。pornel 說自己在 16GB 的 RTX 5080 上用 4-bit 量化版，修 bug 和範圍明確的功能夠用，但不信任它做架構決定和難以驗證的問題。也有人分享在 64GB 的 M5 Pro Mac mini 跑其他模型約每秒 70 token，或建議先用強模型規劃、再交給開放權重模型實作。

[原文](https://wwws.nightwatchcybersecurity.com/2026/12/31/good-enough-local-inference-on-mac/)
