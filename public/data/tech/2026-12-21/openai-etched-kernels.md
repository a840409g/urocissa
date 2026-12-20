OpenAI 12/18 和 Etched 一起發表早期結果：讓 OpenAI 的模型替 Etched 的 AI 推論晶片寫、調推論 kernel。重點是這個硬體架構不在模型的訓練資料裡，模型只能靠文件和實測學。

## 模型拿到什麼

- Etched 程式模型與架構的文件。
- 實測結果的回饋，讓模型自己發現哪些改動有用。

文章只說「我們的模型」，沒有說是哪一個。Etched 的系統被描述為第一代。

## 結果

| 工作 | 結果 |
|---|---|
| Kimi-K3 Gated MLA kernel（從零寫） | 28 小時內做到估計 roofline 的 97% |
| Kimi-K3 2.8T prefill | 在專家與 agent 調過的實作上，每晶片吞吐量 30 小時內再提升 14.2% |
| DeepSeek-V3.1 671B decode | 併發 1 快 27%、併發 16 快 49%、併發 256 快 116% |
| Kimi KDA decode kernel | 併發 8 比工程師調過的版本快 21.25% |

roofline 指的是硬體運算與記憶體頻寬決定的效能上限，97% 是相對於「估計」的上限，不是實測的硬體峰值。正確性方面，Kimi 的輸出和參考實作的 cosine 相似度高於 0.999；DeepSeek 那組的 KL 散度在各併發下都不超過 0.015。

## 要注意的地方

- 文章自稱早期結果。
- 沒說用了哪個模型，也沒說 kernel 或程式碼會不會公開。
- 數字由 OpenAI 和 Etched 自己發表，沒有提到獨立驗證。
- DeepSeek decode 那組沒寫基準版本是什麼、花了多久。
- cosine 相似度和 KL 散度只表示輸出接近，不等於下游任務品質完全不變。
- 文章對 kernel 的稱呼前後不一，摘要寫 Kimi-K3 kernel，內文寫 Gated MLA kernel。

原文：[From better models to faster inference with Etched](https://openai.com/index/faster-inference-with-etched/)
