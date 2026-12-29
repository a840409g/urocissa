## 概要

Wakefield 12/29 公開 CVE-2026-136270：一個存在 26 年的 glibc 本機提權漏洞。攻擊者在呼叫 su 等 setuid 程式時設定 OUTPUT_CHARSET 環境變數，就能在密碼提示出現之前拿到 root shell。他們 11/11 回報 glibc 安全團隊，並附上每個支援分支的修補；修正在 12/8 進入 glibc。

## 誰找到的

文章說 Wakefield 的 agent 在測試 su 用 UTF-7 回報無效選項時拿到 root，研究員再追進程式碼找出原因；之後由 agent 寫出利用程式，花費只有幾美分，並在多個發行版上測試。

## 怎麼運作

- OUTPUT_CHARSET 決定翻譯訊息的輸出編碼。gettext 從 1999 年起用一般的 getenv() 讀它，連 setuid 程式也照讀；LANGUAGE 早在 1998 年就有 setuid 檢查，OUTPUT_CHARSET 卻沒有。
- 指定 UTF-7 後，轉換器不會把字串結尾的 null 原樣輸出，而是編成 Base64，字串因此沒有結尾。
- getopt 把翻譯後的字串直接當 fprintf 的格式字串，printf 一路讀進相鄰的 heap，那裡正好是攻擊者在字元集名稱裡放的內容。
- 再用 %n 就得到寫入能力。在 Debian 12 上，研究員調查約兩小時就拿到 root。

## 疊出來的歷史

- 1999 年加入 OUTPUT_CHARSET，沒有 setuid 檢查。
- 2000 年 glibc 加入 setuid 要清掉的變數清單，沒把它列進去；同月加入 UTF-7 轉換器。
- 2020 年兩個與緩衝區溢位無關的改動：glibc 2.32 重寫 iconv 選項解析、把字元集名稱複製到 heap；2.33 讓 gettext 用這個解析器處理 OUTPUT_CHARSET。
- RHEL 8 與 Debian 11 有 backport 這些改動，所以也受影響。

## 條件與成功率

需要 glibc 含 2020 年的改動，且至少裝了一種語言的翻譯。失敗只會讓 setuid 程式崩潰，可以一直重試，Ubuntu 上每次幾十毫秒。成功率從約 1/2 到約 1/1,500 不等，例如：

| 系統 | 程式 | 約幾次成功一次 |
|---|---|---|
| Debian 12 | su | 2 |
| Ubuntu 24.04、26.04 桌面版 | su | 170 到 260 |
| RHEL 9 系實體 VM | umount | 1,500 |
| Fedora 45 Workstation | su、passwd | 25 |

最慢的 RHEL 9 實體 VM 平均約半小時。RHEL 系的 su 與 umount 自帶翻譯，不需要 glibc 的翻譯也能中。

## 不受影響的

Alpine 等 musl 系統、沒裝語言包的 Ubuntu 伺服器與雲端映像、多數拿掉翻譯的容器映像，以及 glibc 太舊的 Amazon Linux 2、CentOS 7。例外是官方 postgres、postgis Docker 映像：它們裝了翻譯，資料庫使用者或能從 SQL 執行 COPY ... TO PROGRAM 的人，可在容器內成為 root。

## 修正

在 setuid 程式啟動前把 OUTPUT_CHARSET 從環境變數清掉，並把 gettext 裡的讀取改成 secure_getenv，UTF-7 轉換器沒動。從發行版更新 glibc 即可。

原文：[Wakefield](https://wakefield.co/research/glibc-local-privilege-escalation)
