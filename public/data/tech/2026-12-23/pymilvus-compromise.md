Socket 12/22 揭露向量資料庫 Milvus 的官方 Python SDK `pymilvus` 3.0.6 版被植入竊密程式。這個套件每週下載超過 80 萬次、每月約 330 萬次。

## 時間線

- 12/22 07:24 UTC，惡意的 3.0.6 上架 PyPI，Socket 的掃描器在 3 分 30 秒後把它標記出來。
- 3.0.5（12/15 發布）沒有這段程式。
- 3.0.6 後來已從 PyPI 移除，惡意 commit 也被還原，但在移除前一直可以下載。

## 攻擊者怎麼進來

攻擊者以專案的自動化帳號 `sre-ci-robot` 提交一個標題看似普通的 commit，在 `pymilvus/__init__.py` 最上面加了 163 行，發布前不久還開了一個相關 PR。接著專案原本的 GitHub Actions 發布流程透過 PyPI Trusted Publishing 把它推上去。也就是說，發布管道本身沒被改，被拿走的是能提交程式碼的身分。這個自動化帳號怎麼被入侵、最初的入口是什麼，Socket 說還沒確認。

## import 就會觸發

程式不靠安裝鉤子，只要 `import pymilvus` 就執行。它只用標準函式庫，開一個背景 daemon 執行緒，蒐集：

- 目前行程和 PID 1 的環境變數
- AWS 憑證、設定、SAML 資料和 AWS Vault 憑證
- Git 與 Git Credential Manager 資料、GitLab token 和 CLI 設定、HashiCorp Vault token
- Claude 的設定與認證、Gemini 的 OAuth 憑證、OpenCode 和 OpenClaw 的設定（Codex 只出現在文章開頭的清單，技術細節裡沒有）
- Bash、Zsh 歷史和 shell 設定檔，以及 `/etc/config`

資料打包成 JSON、gzip 後，用未加密的 HTTP 送到寫死的 IP。

## 一個意外的 bug

蒐集程式裡有幾個目錄項目寫錯，會在送出網路請求前拋出例外，看起來擋住了原本的外傳路徑。Socket 目前沒確認有任何憑證真的被偷走，但這不代表可以不處理。

## 建議怎麼做

- 封鎖 `pymilvus@3.0.6`，固定在 3.0.5 或其他經過獨立驗證的乾淨版本。
- 檢查 manifest、lockfile、SBOM 和已安裝清單。
- 清掉內部鏡像、CI/CD 快取和容器映像裡的惡意套件，用乾淨快取和可信的產物重建環境。
- 查網路與 proxy log 有沒有連到外傳端點，調查 import 過這個套件的系統。
- 輪替可能外洩的憑證，先處理正式環境的密鑰，並檢查雲端稽核 log、版控活動和 AI 服務用量。

[原文](https://socket.dev/blog/pymilvus-compromise)
