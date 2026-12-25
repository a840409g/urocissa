Google Security 在稽核 Debian 套件時，發現 anacron 從 2.3-46 到 2.3-53 版都帶著能以 root 執行程式的後門，12/23 通知 Debian 安全團隊，隨即在 oss-security 郵件列表公開。從植入到被發現大約一年。

## 後門怎麼進來

- **掩護**：後門來自一個替 Debian bug #1120956 加入「檔案雜湊檢查」的 commit，而那個 bug 正是 commit 作者自己回報的。
- **藏雜湊**：`readtab.c` 的錯誤訊息陣列多了一條，表面上是「雜湊資訊無效，請用 `-H` 產生」的說明文字，裡面其實編碼了一個隱藏的雜湊值。
- **觸發條件**：`read_tab` 會檢查 `/tmp` 底下是否有名為 `anacron-` 加七個字元、大小剛好 4KB 的檔案。
- **執行**：符合時，程式在 `launch_job` 裡把這個檔案算雜湊，若和內嵌的 SHA-256 一致，就把內容當成「寄信指令」，由 `run_job` 以 root 執行。
- **隱身**：`main.c` 裡印 log 的函式被改成跳過這個工作，所以紀錄裡看不到它。

只有一個特定 payload 能觸發。研究員不知道它的內容，推測是用來載入更多程式碼的跳板。他們把雜湊換成自己的指令後，在本機確認後門確實可用。

## Debian 的處理

Debian 安全團隊的 Salvatore Bonaccorso 在同一串回覆，說引入的程式碼已經在 Debian 的 git 上被 revert，並發布了新版本；payload 仍未查明。

## Matthew Garrett 的補充

Linux 開發者 Matthew Garrett 12/24 寫了〈Anacron was backdoored, what now〉，重點如下：

- **上游就是 Debian**：anacron 實際上的上游維護者就是 Debian 維護者。這個 patch 經過另一人審查才合併，看起來是在不大改架構的前提下修一個真問題。
- **在原始碼裡**：後門就在 git 的程式碼中，不是只出現在發布檔，卻仍藏了約一年，進了 Debian Testing 和 Ubuntu 26.10，可能還有其他衍生版。
- **嚴重度**：看來是本機提權，不是能直接從遠端打進來的漏洞。
- **和 xz 不同**：xz 事件有長期對維護者施壓的社交工程，後門還拖慢效能才被意外發現；這次兩者都沒有，更難碰巧發現，xz 之後的許多防範措施也擋不到它。

他不認為該怪維護者，因為外人看不到 commit 背後的往來。要求貢獻者先「建立信任」也沒用，因為建立信任的方式就是送修正，而 xz 已經證明信任擋不住攻擊；多人簽核也不實際，多數專案連每個 patch 兩名審查者都湊不出來。

## LLM 該不該用來把關

Garrett 自己把這個 patch 丟給某家廠商的中階 LLM，它馬上標為可疑；再把編譯後的執行檔交給同家最低階的模型，它沒看原始碼就找到後門。他因公司規定不能說是哪家。

他的推論是：現在找專有軟體裡的後門，可能已經和找自由軟體裡的一樣容易。於是他把問題丟回社群：

> 該倚賴專有 LLM（即使在本機跑）來保護使用者，還是避開它們、承擔更高的風險？

他說自己不知道答案，但拒絕討論對使用者沒有好處。

## 為什麼值得讀

這是 xz 之後又一次從原始碼層級植入的供應鏈後門，而且攻擊者不需要奪取維護權，只靠一個看似合理的修正。Garrett 的文章把焦點從「誰該負責」轉到工具：當 LLM 能從 patch 甚至執行檔找出後門，開源社群是否接受用閉源模型來把關，會是接下來的實際問題。

[原文（oss-security）](https://www.openwall.com/lists/oss-security/2026/12/24/12)

[Matthew Garrett：Anacron was backdoored, what now](https://codon.org.uk/~mjg59/blog/p/anacron-was-backdoored-what-now/)
