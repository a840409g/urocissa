Google DeepMind 發布 Gemini Helium，定位是速度快、適合大量呼叫的模型，主要給寫程式、平行子代理、多步驟流程和日常任務用。Google 說它比上一個快速模型 Hydrogen 更強，延遲和成本也更低。它也被設計成和大模型搭配：由 Gemini Neon 這類大模型規劃和協調難題，Helium 負責平行的資料搜尋、查檔和實作。

## 效率與價格

以下都是 Google 自己的內部測試，和 Hydrogen 比較：

- 預設思考強度下追平 Hydrogen 的最高智慧分數，輸出 token 少 40% 以上。
- 中等思考強度下，實際寫程式的成本估計降 20–30%；最高強度下，每輪寫程式最多快 2 倍。
- 內部實測中，開發者取消或還原的情況少 40%，重複讀同一個檔少 54%。

價格是每百萬 token 輸入 1.5 美元、輸出 7.5 美元，context 1M。Google 也重新在 API 提供最低思考強度，讓原本跑在舊 Flash 模型上的路由和大量工作可以搬過來。

## 跑分

| 評測 | Helium | Hydrogen |
|---|---|---|
| Artificial Analysis 智慧指數 v5.1 | 55 | 50 |
| HLE-Diamond | 64.7% | 58.8% |
| Agents' Last Exam | 74.3% | 67.3% |
| GraphWalks（256k–1M） | 86.8% | 58.5% |
| Arena Agent Arena 每任務中位成本 | 1.25 美元 | 2.42 美元 |

GraphWalks 的長文脈表現差距將近 30 分。Arena WebDev 則是 1,755 比 1,699，Google 說它是前十名裡最快的。

## agent 的紀律

Google 說 Helium 沒被要求就動手的情況減少一半以上，捏造說法的情況將近減半；動手改程式前會先指出沒驗證過的細節和有風險的假設，改的範圍也比較集中，不會順手重寫周邊程式碼。

## 安全

在 Gray Swan 的間接提示注入評測，攻擊成功率 1.3%，Hydrogen 是 3.7%。遇到不可能完成的任務時，想辦法繞過限制的頻率是 Hydrogen 的一半；寫程式走捷徑的比例 1.2%，Hydrogen 是 3.2%。

## 在哪裡用

開發者可以在 Gemini API、Google AI Studio 和 Antigravity 使用；企業版和部分 Workspace 功能也開放。Gemini app 所有人都能用，免費用戶要靠自動選模型才會用到。它也是那週稍早推出的新 Gemini agent 的預設模型。

## 要注意的地方

幾乎所有比較都只對上自家的 Hydrogen，而且是 Google 自己測或客戶自己說的，測試設定多半沒公開；文中說的「更大的前沿模型」也沒有指名，價格沒有和競品比。

原文：[Introducing Gemini Helium](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/)
