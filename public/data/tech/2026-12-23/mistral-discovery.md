Mistral 12/22 宣布成立 Mistral Discovery，一個專做科學發現的研究團隊。官方說這個團隊已經運作幾個月，做過基礎物理研究，也幫忙提升最近幾版模型的科學能力。

## 團隊與目標

團隊目前約十二位科學家，會大幅擴編，組成是領域科學家、AI 研究員和工程師，部分參考 Bell Labs 的模式。它有兩個任務：

- 和 Mistral 內外的科學家一起做有野心的研究。
- 用困難的科學問題決定下一代開放模型和科學家能用的 AI 工具該往哪走。

具體方向包括量子物質、分子、材料的模擬方法（目標是潔淨能源、化工和藥物研發），讓前沿推理便宜到能在學術單位的硬體、甚至一台筆電上跑，並公開方法、資料集和思考過程，讓別人能重現。他們也和 CNRS、INRIA 及各地數學家合作建立開放的數學資料集。

## 模型與 benchmark

文中主角是 Mistral 5 Flash（圖表標示 422B 參數）和 Mistral 5 Nano（沒給參數量）。官方說兩者在 CritPt 和 RiemannBench 上領先其他開放權重模型，也勝過 Claude Fable 5.1，另外引用 BrokenArXiv 和 MathArena 排行榜但沒給數字。

| benchmark | Mistral 5 Flash | Kimi K3.1 Pro | Claude Fable 5.1 | 圖中最高 |
|---|---|---|---|---|
| CritPt v2 困難子集 | 53.5% | 49.5% | 52.5% | Muse Wonder Full 56.5% |
| Riemann-bench v1.1 | 73.3% | 60.8% | 71.2% | Gemini 4 Argon 74.4% |

也就是說，Flash 在開放權重裡領先，但圖上仍有封閉模型比它高。

## 競賽成績與成本

- **IMO 2026**：Flash 和 Claude Fable 5 都拿滿分 42/42，花費分別是不到 1 美元和 51 美元；Nano 約 2 美元過了 29 分的金牌線。
- **Putnam（12/5）**：兩個模型都解出 12 題中的 11 題。
- **Erdős 問題**：Nano 在學生筆電上花不到 3 美元做出四題的解，並附 GitHub 發布。

測試都在沙箱裡跑、不能上網或用工具，由獨立的前沿模型評分，並有防止訓練資料污染的措施。

## 其他成果

- 和巴黎綜合理工合作兩篇預印本，提出能預測量子模擬材料或原子氣體動態性質的「物理感知」神經網路架構。
- AI for Engineering 團隊的 Crashtral，能用很低成本、以毫米級精度預測車禍時車體怎麼變形。
- 和 CERN 簽了意向聲明，要用數十億次模擬的 LHC 碰撞訓練專門的物理模型，用於粒子物理和下一代偵測器設計。

頁面沒有寫任何模型的價格，也沒寫授權條款，只說延續「開放權重文化」。

## 反方

HN 上有人批評 Mistral 只挑幾個窄的 benchmark，沒跟 Fable 5.2、Astra 6.3、Opus 5.6 這些最強的封閉模型比；也有人反駁 Flash 從沒說要跟 Fable 或 Astra 競爭，而且它比最新的 DeepSeek 小很多，表現仍有競爭力。

[原文](https://mistral.ai/news/mistral-discovery/)
