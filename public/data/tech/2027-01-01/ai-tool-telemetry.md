## 概要

Austin Theriault 12/31 在 awfulaitools.com 發表〈Most frontier labs are tracking you, and you cannot stop them〉，逐一攔截 Anthropic、OpenAI、Google、GitHub、Cursor 等 AI 寫程式工具送出的請求，看關掉遙測或分析後還送了什麼。

## 方法與限制

- 多數測試用合成資料，搭配本機伺服器或替代的上傳端，只能看出請求裡有什麼，看不出公司怎麼用這些資料。
- 分析由 AI 模型完成、作者審過；作者自承有些發現可能有誤，網站內容也大多由 AI 撰寫。

## 各工具發現

- **Claude Desktop**：曾帶有加密的裝置指紋元件，Anthropic 說觸及不到一成的 Desktop 帳號；Windows 20.3155.1 版有，20.3155.2 版已移除。
- **Claude Code**：這個探測從未在終端機版執行；但關掉遙測與 session 保存後，測到的每次提示請求仍帶 profile ID。
- **Codex CLI**：關掉 analytics 後診斷事件停了，但功能檢查仍送同一個 ID；最嚴格設定下安裝 ID 照送。在 Git repo 裡，請求還帶絕對路徑、remote URL、HEAD commit 與「有未提交變更」。自訂的兩個第三方端點都收到同一安裝 ID。作者在 OpenAI 美國隱私政策裡找不到這些 Git 欄位。
- **Google Antigravity**：關閉遙測時只遮蔽部分欄位，machineId（在 Linux 可能是網卡 MAC 的雜湊）仍在；關閉前排隊、之後重送的事件保留原本的敏感欄位。
- **Gemini CLI**：會送 CPU、記憶體、GPU 資訊，可能帶帳號快取裡的 email；關掉使用統計後這些請求就停了。
- **GitHub Copilot CLI**：關掉用戶端遙測後仍連到另外三個 GitHub 主機，內容看不到。
- **Cursor**：不論設定，請求標頭都帶網卡 MAC 雜湊與機器 ID 雜湊；分析開關寫死為開。3.24.9 與 3.36.19 版有每小時讀取 Claude Code 與 Codex 歷史檔的工作，送出工具、時間、session ID、提示長度，作者沒看到提示內容；Linux 的 3.37.9 版沒找到這個工作。作者也找不到它與 SpaceX 蒸餾報導有關的證據。
- **Pi**：預設不送分析，沒看到持續性裝置 ID。
- **OpenCode**：接 OpenAI 時沒看到，但連到 OpenCode 自家供應商時會帶固定的 repo ID。

## 作者的看法

他認為遙測可以接受，前提是公司講清楚送了什麼、為什麼、怎麼關；他建議用可列出、可撤銷、session 結束就失效的隨機 ID，取代永久安裝 ID。對使用者，他的說法是：如果用自己的開源 harness 能讓你睡得比較安穩，就用吧。

## 討論

HN 討論串約 380 分、180 多則留言。octoberfranklin 說文中所有追蹤用開源 harness 都能擋掉；jvogel4 反駁 Codex CLI 本身就是開源，關掉 analytics 照樣送安裝 ID。也有人主張改用本地模型或乾脆不用，liendolucas 則指出這篇大多由 AI 寫成有點諷刺。

[原文](https://awfulaitools.com/blog.html)
