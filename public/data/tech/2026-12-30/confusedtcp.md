## 概要

Juan Agustin Niccolini 12/29 在 oss-security 公開 CVE-2026-157840「ConfusedTCP」：Linux IP/TCP 堆疊一個可遠端觸發的越界讀取，會造成核心記憶體破壞。

## 影響範圍

- 程式錯誤最早在 2005 年的 v2.6.12-rc2 就存在。
- 從 v3.6（2012 年）到 v7.4 之前，預設設定下就能遠端造成記憶體破壞。
- 同時支援 IPv4 與 IPv6 的伺服器受影響。

## 怎麼發生

IPv4 的 ICMP 錯誤處理沒有檢查對到的 socket 是不是 IPv6。攻擊者偽造一個「需要分段」的 ICMP 錯誤，引用一個從 127.0.0.6 送往 127.0.0.6 的封包；這個位址是核心在 IPv6 連線的 IPv4 欄位裡放的佔位值。結果一條 IPv4 路由被存進 IPv6 socket。下次這個 socket 送資料時，IPv6 程式把它當成較大的 IPv6 結構，越界讀出一個指標，拿去遞增一個 per-CPU 統計計數器。

## 後果

最少會讓核心 panic。實驗室條件下能執行程式碼，但需要另外繞過 KASLR，這個漏洞本身不提供。

## 三條遠端攻擊路線

- 雜湊碰撞：約 2^32 次嘗試、約 1.2 TB 流量；找到後可一直觸發到重開機或 panic。這是唯一實際可行的遠端執行程式碼路線。
- 猜 SYN cookie：約 2^29 次、約 40 GB 流量，是最快讓系統崩潰的方法。
- L2TP over UDP/IPv6：通道綁在 :: 時（非預設）可確定觸發，不必猜。

## 實測

- 4 vCPU、跑 nginx 的 Ubuntu 24.04 VM，用 SYN cookie 路線 48 分鐘後 panic。
- 關掉 KASLR 的 Debian 6.12 雲端核心，攻擊者在同一個資料中心，覆寫 core_pattern 花 80 分鐘（碰撞事先備好）；遠端找碰撞平均每台 16.1 小時。

## 修正狀態

主線 v7.4 已修，穩定版 7.3.11 與 6.18.71 也已修；截至 12/29，6.12、6.6、6.1 分支還沒有修補。目前沒有公開 PoC 或遠端執行手法。

## 暫時緩解

- iptables：用 u32 比對，丟掉非 loopback 介面上引用 127.0.0.6 封包的 ICMP 目的地不可達訊息。能擋預設設定下的兩條路線，擋不了 L2TP。
- sysctl：設 net.ipv4.ip_no_pmtu_disc=2，三條都擋，但會停用 IPv4 path MTU discovery，某些路徑可能變慢或連線卡住。
- 兩者都只作用在執行它的 network namespace，有自己 IPv4 位址的容器也要設；重開機後都不保留。

原文：[oss-security](https://www.openwall.com/lists/oss-security/2026/12/29/9)
