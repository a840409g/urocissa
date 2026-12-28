## 事情經過

非官方 Claude Desktop 外掛專案 LiteLoaderCC 在 12/25 公開一份中文逆向分析，指出 Claude Desktop 內含一個代號 umber-finch 的加密裝置檢查模組。分析以 Windows 版為主；TNW 報導另一位研究者 Sulat 檢查官方下載檔，最早在 12/15 的 Linux 版裡就看到這個檔案。美國時間 12/27，在 Anthropic 做 Claude Code 的 Addy Osmani 在 X 證實：這是在部分 Claude Desktop 帳號上做的測試，目的是抓帳號農場，並說它不讀對話。他在第二則貼文說自己沒有參與開發，當天得知後就推動關掉，並要求公司以後要守更高的門檻。

## 怎麼運作

依 LiteLoaderCC 的分析，檢查只在第一方（1p）部署模式下啟動，受遠端旗標和帳號、組織條件控制，沒有找到個人可以關掉的選項。帳號狀態改變後延遲約 30 秒觸發，向 `device_check_token` 端點發請求，伺服器回傳一段挑戰值、要檢查的項目清單，以及一個 grant；grant 的前 32 位元組就是金鑰，金鑰不存在檔案裡、也不寫入磁碟。程式用它解開 `umber-finch.bin`（AES-256-GCM 加密的多個候選區塊），解出的是一個 WebAssembly 模組，再在 worker 裡執行。

## 收了什麼

外層由伺服器指定欄位，Windows 客戶端實作約 38 個，例如作業系統版本、CPU、記憶體、GPU、BIOS、語言與時區、開機時間、電池、是否遠端連線、是否管理員、代理設定，以及 5 秒內的鍵盤與滑鼠事件次數，另附一份綁定硬體金鑰的證明。

內層在離線環境裡發出 153 個系統查詢，產出 136 個欄位的報告，類別包括：

- 除錯器與分析工具偵測，以及讀取程序命令列。
- 比對已載入模組與注入、hook、沙箱、代理工具的特徵（例如 Frida、MinHook、Proxifier）。
- 虛擬機與雲端主機跡象。
- Secure Boot、Defender、BitLocker、TPM、Windows 啟用狀態等安全設定。
- MachineGuid 等機器識別碼與硬體資訊。
- 監聽中的 TCP 埠、RDP 與 sshd 服務、網域加入狀態。
- 使用者與管理員名稱、環境變數。

報告本身再用臨時金鑰加密後回傳。分析沒找到讀取對話內容或按鍵內容的查詢，鍵盤滑鼠只有次數；但部分指令的意義沒有完全驗證，所以作者說無法排除每一條路徑。其中 `clash` 標籤只是靠 7890 埠比對，任何佔用該埠的程式都會被標上。

## 現況與未解的問題

TNW 指出 20.3155.2 和 19.39161.8 已移除這個檢查，12/24 的 20.3155.1 仍有檔案，沒更新的人可能還留著。至今沒有回答的問題包括：測了多少帳號、收到什麼資料、保留多久、有沒有因此停權，以及會不會換上別的檢查。

## HN 上的兩派

HN 討論串（標題直接稱為木馬）裡，不少人認為叫木馬太誇張：這是反詐欺與反作弊常見的裝置指紋，網站安全廠商早就這樣做，而這些訊號正是抓蒸餾農場與轉售所需。另一派則說它收的範圍遠超一般指紋，連開放的埠、SSH 與遠端桌面狀態、使用者名稱、環境變數都收，而且是先裝好能接收並執行加密程式的引擎，下一次的 payload 可以是別的東西。

原文：[TNW 報導](https://thenextweb.com/news/claude-desktop-hidden-device-check-umber-finch-anthropic)、[LiteLoaderCC 分析](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md)
