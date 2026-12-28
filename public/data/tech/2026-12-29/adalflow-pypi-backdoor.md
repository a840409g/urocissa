## 發生了什麼

AdalFlow 是自動優化 LLM prompt 的 Python 函式庫，由舊金山的 SylphAI 開發，GitHub 上約 4,200 顆星。The Hacker News 12/28 報導，StepSecurity 發現 12/24 有人在大約兩小時內，往 PyPI 上傳了 adalflow 1.1.5 到 1.1.13 共 9 個帶後門的版本。這些版本在 AdalFlow 的 GitHub repo 裡都不存在，是直接傳到 PyPI；攻擊者怎麼拿到發布權限還不清楚。最後一個乾淨版本是 1.1.4。

同一波還牽涉 adalflow-runtime 和 adalflow-common 兩個套件。PyPI 已把 adalflow 整個隔離，在搜尋結果中隱藏，另外兩個也一併隔離。要注意的是，報導在標題和內文列的是 adalflow 1.1.5 到 1.1.13，但逐套件清單列的卻是 adalflow-runtime 七個版本加 adalflow-common 一個版本，兩處對不上，確切版本最好以 StepSecurity 的公告為準。

## 怎麼運作

只要在惡意版本裡執行 `import adalflow`，就會下載並執行第二階段的 Python 程式。它先連主要的 C2 伺服器，不行再連備用伺服器；兩個都連不上時，改從 PyPI 的 JSON API 讀 adalflow-runtime（1.1.13 版改讀 adalflow-common）的專案說明，payload 編碼後就藏在說明文字的標記之間。這兩個套件本身只有一個空的 `__init__.py`。因為多數建置環境都允許連 pypi.org，這個備援路線幾乎一定走得通。

## 偷什麼

- 名稱含 key、token、secret，以及 AWS、OpenAI、Anthropic、Hugging Face、Gemini、Azure、GitHub、PyPI、npm、Docker、Kubernetes 等字樣的環境變數，加上所有 GitHub、GitLab 與 CI 相關變數。
- 雲端、Git、SSH 與套件倉庫的憑證檔，例如 AWS、GCP、Azure 憑證、kube 與 Docker 設定、SSH 私鑰、`.netrc`、`.npmrc`、`.pypirc`。
- Bash 與 Zsh 的指令歷史。
- 專案裡的 `.env`、各種金鑰與憑證檔，以及 YAML、TOML 設定檔。
- 主流瀏覽器存的密碼、付款卡與 cookie。
- 加密貨幣錢包資料與助記詞檔案，以及 Discord token。

它還能執行攻擊者下的 shell 指令，並把自己換成新版本。

## 為什麼移除套件不夠

它在 site-packages 寫入一個 `.pth` 檔。Python 每次啟動都會執行 `.pth`，所以就算解除安裝套件，只要再啟動 Python，惡意程式仍會跑起來。在 Linux 以 root 身分執行時，它還會把程式放進系統目錄並另存一份副本，建立名為 dbus-session-helper 的 systemd 服務、每兩分鐘執行一次的同名 cron 工作，並在 PAM session 設定加一行，讓每次開啟 session 都執行它的腳本；它也會把檔案時間戳改舊來掩蓋痕跡。Windows 上則會下載執行檔到暫存目錄執行並回傳結果。

## 該怎麼處理

報導建議：檢查 12/24 之後有沒有裝過 1.1.5 到 1.1.13；找上述常駐痕跡；查有沒有連到 C2 網域。確認中招就隔離主機、把整個環境當成已失守，移除常駐機制、把 adalflow 釘在 1.1.4，並在乾淨的機器上輪換所有可能被碰到的憑證。

原文：[The Hacker News 報導](https://thehackernews.com/2026/12/nine-backdoored-adalflow-releases-on.html)
