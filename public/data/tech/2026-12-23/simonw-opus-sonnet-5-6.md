Simon Willison 在 Opus 5.6 和 Sonnet 5.6 發布當天（12/21）寫下初步試用。他說兩者和前一版同價，看起來是大幅升級，假期期間訂閱者用量加倍並送一次重置。文中沒有 benchmark 數字，只提到 Anthropic 自報的成績贏過對手。

## 三個實驗

- **SFO 航廈變形機器人**：他在 iPhone 的 Claude App 用 Opus 5.6、Medium effort，要模型先研究舊金山機場的配置，再做出航廈站起來變成踩踏機器人的動畫，並要求物理要可信。模型自己加了一個重心視覺化模式。
- **「做出最像 AI 垃圾的影片」**：用 Max effort，Claude 跑了約 50 分鐘。他指出這題對 Claude 不公平：GPT-6.3 Astra 能用 ChatGPT 的圖像模型產素材，也能聽音訊；Claude 只能用程式碼生成一切，也聽不到自己做的聲音。於是 Opus 5.6 把音訊畫成圖，再用視覺能力檢查音量。
- **騎腳踏車的鵜鶘 SVG**：他用 Sonnet 和 Opus 在五種 effort 下各跑一次，貼出 max 的結果。Anthropic 的 Alex Albert 另外用「做到極致」的版本產出一支影片，但用了沒公開的工具（例如 Blender）。

## 他的判斷

- 兩個模型是「有創意的解題者」，音訊畫成圖就是例子。
- 多模態上輸給 Astra，因為 Astra 有圖像生成和音訊輸入。
- Sonnet 5.6 他還沒深入用，但 Anthropic 把它變成消費者 Claude 的免費方案模型，他認為這很可能是目前最強的免費模型。
- 三大實驗室的十二月模型都出齊了，他猜 DeepSeek 可能在聖誕節前後發布。

## 預訓練研究的爭議

他引用 Anthropic 共同創辦人 Sam McCandlish 的說法：從下一個 Opus 模型起，會擋 LLM 預訓練研究。McCandlish 的理由是，如果算力倍增技巧變得太容易找到，強大 AI 的風險會擴散得很快。

Simon 認為這跟遞迴式自我改進有關：Anthropic 已經從模型得到明顯的研究加速，並把限制包裝成安全議題。但他也說很難不把它看成「把梯子收起來」，讓外部研究者沒辦法用 Claude 追上。他形容這個政策反應很差，並提到一種叫 MITNC-1.0（「MIT + NO CLAUDE」）的授權正在流傳：對所有人寬鬆、唯獨排除 Anthropic，屬於原始碼公開而非開源。他引述 HN 討論說它據報已出現在約 1.1 萬個 repo，這個數字他沒有查證。

要注意的是，McCandlish 的說法指的是「下一個 Opus」，不是現在的 5.6，也沒說適用 Sonnet。

## 反方

HN 有人看完影片認為那支 AI 垃圾影片和 Astra 的比起來很普通，並說 Claude 在網頁以外、非前端設計的創作工作還差很遠（他提到前端設計是 Fable 的強項）。

[原文](https://simonwillison.net/2026/Dec/21/claude-5-6/)
