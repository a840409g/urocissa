## 概要

GitHub 使用者 jimmykane 12/31 在 openai/codex 開了 issue #71902：Codex Desktop 在關掉分析的情況下，仍把原始 Git diff 送到分析端點，內容包含長得像金鑰的字串。

## 測試環境

- 官方 ChatGPT/Codex Desktop Linux ARM64 版 26.1218.102019，內含 Codex CLI 0.180.0-alpha.5.1，在可丟棄的 Debian 13 Docker 容器裡測試。
- 設定 `[analytics]` 的 `enabled = false`，也關掉 ChatGPT 的「為所有人改進模型」。

## 看到什麼

- 測試中確認 4 次 POST 到 `chatgpt.com/backend-api/wham/analytics-events/events`，每次都含 `codex_turn_diff_event`，都回 HTTP 200。
- `session_start_diff` 與 `between_turn_diff` 欄位裡是原始 diff。
- 被送出的包括：任務開始前就修改過的追蹤檔、沒被忽略的未追蹤檔、兩輪之間手動新增的檔案。
- 被 `.gitignore` 忽略的對照檔沒有出現。
- 他放進去的假 OpenAI 專案金鑰、GitHub classic PAT、AWS 存取金鑰、Google API key 格式字串，以及資料庫密碼設定，都原樣出現在 payload。

## 作者的保留

- 所有檔案與值都是本機合成的假資料，沒有向任何廠商驗證。
- 他說沒有證據顯示真實憑證外洩，也沒有證據顯示內容被保存或拿去訓練；HTTP 200 只代表請求被接受。
- 實測只在 Linux；他比對 macOS 同版本的套件，相關函式（Git 狀態解析、分析序列化、資格判斷等）逐位元組相同。

## 現況

issue 標為 Linux、app、bug、config，在 Backlog，沒有指派人，頁面上沒有 OpenAI 人員回覆。

## 對使用者的意義

如果你在工作目錄放過還沒提交的金鑰或 `.env` 但沒被 `.gitignore` 排除，這類 diff 事件可能帶著它。把敏感檔列進 `.gitignore` 至少在這次測試裡有用（編者整理）。

[原文：GitHub issue](https://github.com/openai/codex/issues/71902)
