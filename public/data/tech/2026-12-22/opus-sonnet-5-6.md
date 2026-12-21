Anthropic 12/21 發布 Claude Opus 5.6 和 Sonnet 5.6。官方說 Opus 5.6 比 5.5 明顯進步，尤其是視覺、空間理解和前端工作；Sonnet 5.6 則是在大量重複的工作上更穩定。API 的模型名稱是 `claude-opus-5-6` 和 `claude-sonnet-5-6`。

## 價格與方案

| 模型 | 輸入（每百萬 token） | 輸出（每百萬 token） |
|---|---|---|
| Opus 5.6 | 4 美元 | 20 美元 |
| Sonnet 5.6 | 2 美元 | 10 美元 |

兩者都跟前一版同價。Opus 5.6 另有快速模式，最多快 2.5 倍，價格是輸入 8、輸出 40 美元，目前先在 Google Cloud 上，Claude Platform 原生版「即將推出」。Sonnet 5.6 成為 claude.ai 免費方案的預設模型。12/21 到 1/3 期間，符合資格的付費方案用量上限最多加倍。

## Benchmark 的取捨

官方表格（各模型最高 effort）：

| 項目 | Opus 5.6 | Sonnet 5.6 | GPT-6.3 Astra | Gemini 4 Neon |
|---|---|---|---|---|
| FrontierCode 2.0 | 57.6% | 52.1% | 44.1% | 46.2% |
| Terminal-Bench 4.1 | 73.0% | 67.9% | 67.3% | 65.2% |
| AutomationBench 1.5 | 63.0% | 50.0% | 45.0% | 71.0% |

Opus 在程式和終端機任務領先，但自動化流程那項明顯輸給 Gemini 4 Neon；Terminal-Bench-Science 則跟 Astra 幾乎打平（79.3% 對 78.9%）。

## 開發者要注意的行為變化

- **thinking 一律開啟**：兩個模型都用 preserved thinking，API 請求想關掉會直接回錯誤。
- **Sonnet 5.6 比較貴一點**：它為了周全會把更多工具拉進 context，在 Claude Code 預設 effort 下約貴 10%。把 effort 調成 Low 可以省錢，官方說表現仍勝過 Sonnet 5.5。

## 分類器會把部分請求轉給舊模型

被攔下的請求會改由較早的模型回答，App 裡會通知使用者：

- 生物相關：Opus 5.6 轉給 Opus 5，Sonnet 5.6 轉給 Sonnet 5.5。
- 密碼學、數論、複雜度理論、量子演算法（以及部分代數幾何與組合學）：轉給對應的 5.5 版。
- LLM 預訓練研究：只有 Opus 5.6 有這道分類器，轉給 Opus 5.5；官方說一般寫程式、傳統機器學習和微調不在攔截範圍。

官方也承認這些防護偏保守，可能擋到有價值的工作，之後會降低誤判。

## 反方

HN 上有人指出 Opus 在 FrontierCode 2.0 的分數幾乎不隨推理強度提高，對這類 benchmark 要保留；也有人提到預訓練研究的限制還在，回覆說那就別付錢。

[原文](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)
