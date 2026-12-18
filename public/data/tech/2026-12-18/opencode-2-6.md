開源 coding agent OpenCode 在 12 月 17 日推出 v2.6.0，最大的變化是桌面版與內建網頁介面整個換掉底層：不再用 Electron 和 SolidJS，改用 Rust 寫的 Rune 框架。舊版 v2.5.1 的使用者會自動升級。

## 換框架換到了什麼

官方給的數字是：速度最多快 100 倍；Windows 工作管理員裡，CPU 端記憶體最低 40 MB、GPU 端 90 MB；安裝檔最多小 40%。更新也改成只下載驗證過的差異檔，不用每次整包重下。Linux 的 AppImage 和解壓版可以原地更新，Nix 也多了原生桌面套件。

## agent 相關的改動

這部分對日常用 agent 寫程式的人比較有感：

- **子代理預設可以巢狀兩層：** 以前只有一層，現在 `general` agent 可以再生出自己的子代理；本機的 session 也能直接建立其他 session 並互傳訊息。
- **自動壓縮提早：** 1M context 的 Claude 模型，改成在約 367k token 時就壓縮（原本 850k），和 Anthropic 的預設一致。Claude 模型在所有供應商的上限都卡在 432,000。直接用 OpenAI 金鑰時，GPT-6.1 以後的 Sol 與 Terra 卡在 500k。想維持原狀可以在設定裡關掉。
- **MCP 伺服器可以提供 skills：** 已連線的 MCP 伺服器會自動以 `伺服器:skill` 的名字露出它的 skills，不用另外開旗標。
- **自動化腳本：** 拿掉原本 30 秒的執行上限，前景的 shell 呼叫跑超過 10 分鐘會自動轉到背景。
- **快取命中率看得到：** 終端介面會即時顯示 prompt 快取命中率和子代理花了多少錢。

另外還有實驗性的純 JavaScript GUI 外掛、可拖出成獨立視窗的分頁、圖片生成可帶 16 張參考圖、內建瀏覽器改在沙盒裡跑等。

## 升級要注意的地方

這版破壞性改動不少：

- 舊的側邊欄、Inbox、分頁群組都拿掉了；beta 頻道停止發布。
- 網頁介面需要支援 WebAssembly JSPI 的瀏覽器（Chrome/Edge 137+、Firefox 153+、Safari 27+）。
- 登入改用 `Authorization: Basic`，舊的 session cookie 失效，瀏覽器要重新配對。
- 開啟內建瀏覽器功能時，第一次啟動會另外下載約 134 到 186 MB 的瀏覽器引擎。
- SQLite 遷移只能往前，不能退回；太舊的 CPU 會被安裝程式擋下。
- 活躍中的 session 會有一次 prompt 快取失效。

## 怎麼看

100 倍這個數字沒有附測試方法，HN 上多數人支持換掉 Electron，但也沒人實測反駁；有人指出它的終端介面本身仍是一大包 JavaScript，所以「變輕」主要是桌面版。對 agent 使用者來說，更早壓縮、兩層子代理、MCP 帶 skills 這三點，比框架本身更值得注意，因為它們直接影響長任務的成本與穩定度。

原文：[OpenCode v2.6.0 changelog](https://opencode.ai/changelog/v2.6.0)
