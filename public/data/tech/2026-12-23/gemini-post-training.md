Google 12/22 在官方部落格刊出一篇問答，受訪的是 Google DeepMind 負責 Gemini 後訓練的副總裁 Melvin Johnson，主題是 Gemini 怎麼追回前沿。

## 為什麼落後、怎麼重建

Johnson 說 Gemini 3 本身不差，但 agent 式寫程式興起後暴露出明顯缺口。他們的做法是回到基本功，把 coding 與 agent 資料、後訓練配方和評估流程整個從頭重建。

節奏上分兩條線：

- 在 Flash 3.5 到 3.8 這些小模型上跑快速回饋循環，因為小模型迭代快。
- 同時平行做一次大型預訓練，再把小模型上學到的東西套到新的基底模型上，才有最近連續幾次的發布。

文中沒給 Flash 各版的數字，也沒寫基底模型的名稱、大小或預訓練細節。

## 把 agent 行為當工程問題量測

他們把 agent 行為拆成意圖、執行、互動、交付四個面向量測，但文中沒有定義這四項。

另一個重點是在兩種失敗間取平衡：太早放棄（做不夠）和做超過要求（越界）。和 Gemini Carbon 相比，Neon 前者少 43%、後者少 13%，這兩個數字引自他們公開的安全報告。

## 用自家工程師當訓練來源

超過 10 萬名 Google 工程師已改用 agent 優先的工作流程。各團隊每天做盲測，失敗案例直接變成訓練任務，用他的話說就是今天壞掉的東西是明天的訓練題。

## Neon 與 Helium 的分工

- **Helium** 是效率型模型：預設 thinking 下，達到 Hydrogen 的最高智力分數，但輸出 token 少 40% 以上（這個數字沒說是哪個評估）。內部即時 coding 測試裡，medium thinking 下成本比 Hydrogen 低 20% 到 30%，開發者取消或還原修改的次數少 40%。它也是 Gemini App 新 agent 的預設模型。
- **Neon** 負責規劃和協調開放式工作，Helium 平行當子代理做研究、查檔案和範圍明確的實作。

## 安全規則

Johnson 說有一條嚴格的訓練規則：不因模型在 chain-of-thought 裡寫什麼而懲罰它，也不針對監控器做最佳化，目的是讓推理保持透明、可監控。文中還有幾個安全數字：Neon 在他們的 agent 安全測試中錯誤行動率 0.09%、誠實評估通過率 99.2%；Helium 的捷徑率 1.2%（Hydrogen 是 3.2%），屬內部評估。

談到遞迴式自我改進時，他說研究員在完整人類監督下使用 Gemini agent：人出點子、選實驗，agent 跑工作和分析結果，受 Frontier Safety Framework 規範。

所有數字都是 Google 自己的評估或報告，文中沒有獨立驗證。

## 反方

HN 有人認為這篇其實沒說為何落後、具體改了什麼，其他實驗室拿不到可用的東西；也有人補充真正的優勢在資料：Google 能拿 10 萬名工程師的真實任務做評估和強化學習。

[原文](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-post-training-qa-melvin-johnson/)
