12/22 HN 上一則 Ask HN「離開 Claude Code 後改用什麼」衝到約 1,250 分、500 多則留言。原 PO 說自己付了大約一年 Max 方案、原本很滿意，但在最近的防護調整後，不再相信模型能寫出安全的程式碼，於是問大家把 agent 式寫程式搬到哪裡、用訂閱還是按 token 付費、用哪個 harness。

以下整理自討論串前段約二十則回覆，不代表全部 500 多則留言。

## 大家搬去哪

- **OpenAI Codex／GPT**：最多人提，多數用 GPT-6.3 Astra，有人說它「非常好」。
- **Gemini／Antigravity**：人數相近，多是在 Antigravity 裡用 Gemini Neon 或 Carbon，也有人輪流用。
- **DeepSeek**：約三、四人，多當便宜的預設模型，例如在 OpenCode 裡按 token 用 DeepSeek Flash v4.1。
- **本地模型**：有人說本地模型終於夠用，也有人自架 Mistral 5 預覽版，或用 MLX 在本機跑模型。
- **其他**：Mistral、GLM，有人看重的是月額度而不是每週或五小時上限。

harness 方面以 OpenCode 和 Pi 最常見，另有 LibreChat 加自製 MCP server、Cursor 等。也有人刻意走 OpenRouter 和開放工具，避免被單一供應商綁住。

## 可以直接借用的做法

- **先分類再分派**：有位使用者在本機用 Ollama 跑一個小型「決策」模型，先判斷任務屬於哪一類，再送給對應等級的模型。他說 token 花費因此大幅下降。
- **平常用中階或低 effort**：同一位使用者把原本用頂級模型做的工作降到便宜的等級，或直接調低 effort，前沿模型只留給困難的規劃。
- **跨供應商 review**：他規定所有修改都由另一家供應商的模型做 code review。
- **便宜當主力、貴的當第二意見**：另一位用 DeepSeek 做大部分開發，只有要第二意見或敏感審查時才換 Gemini。
- **拆成兩份小訂閱**：有人打算把一份中階的 Claude 方案改成兩家較小的訂閱，讓工具鏈隨時能換供應商。

## 取捨

有人坦白說 OpenCode 搭便宜方案的程式品質「不如 Claude」，但例行工作夠用。整體看，多數人不是找到全面更好的替代品，而是把工作拆開、按難度和成本分派，順便降低被單一廠商政策影響的風險。

## 反方

有人提醒 Gemini 訂閱的每週額度比 Anthropic 低很多，但馬上有人回覆自己的 Gemini 方案額度至少一樣多。也有人說自己還在用 Claude Code，只是用另一個工具包起來，預期 Anthropic 之後會禁止這樣用 claude CLI。

[原文](https://news.ycombinator.com/item?id=51002896)
