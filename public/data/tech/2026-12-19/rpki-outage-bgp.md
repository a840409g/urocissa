這篇由 Cloudflare 和 RIPE NCC 的工程師合寫，原刊於 RIPE Labs。11 月 18 日 RIPE NCC 更新 RPKI 信任錨（TA）憑證時，讓部分網路的 RPKI 驗證失效。事件本身的成因先前已有專文說明，這篇看的是它對 BGP 路由造成了什麼影響。

## 發生了什麼

- 新憑證在 UTC 14:10:02 進入發布流程，但有效期從 14:25:43 才開始，驗證器（Relying Party）最多有 15 分鐘會抓到一張還沒生效的憑證。
- RFC 9286 規定物件無效或不完整時，驗證器可以沿用上一份驗證過的 manifest，但信任錨憑證沒有這種退路。它在樹的最頂端，一失效，底下所有驗證結果一起消失。
- 這個風險在 2022 年 2 月就告知過驗證器的開發者。能防範舊憑證重播和尚未生效憑證的 RFC 10097，剛好在事發當天發布。
- 市占最高的 Routinator 還沒實作，許多網路的驗證因此中斷；rpki-client 從 2024 年 6 月的 9.1 版就已修補，使用者沒受影響。

## 觀察到的現象

作者用信任錨憑證的存取紀錄、其他驗證器的監測，以及 RIPE RIS 收集器的 BGP 資料分析，只取整天穩定的 session。

1. **Invalid 路由浮上來：** 數千筆平常是 RPKI Invalid 的前綴出現在 RIS，很多是來源 AS 對但 maxLength 錯。驗證器失去 VRP 後把它們當成 NotFound，所以傳了出去。
2. **少數 Valid 路由消失：** 最多 85 筆原本 Valid 的前綴不見，因為它們變成 NotFound，而部分上游會拒收 NotFound。
3. **更新量暴增：** 當天的 BGP UPDATE 量遠高於前後時段，也高於前後十天的平常水準。
4. **community 抖動：** 把「RPKI Valid」寫進 BGP community 的網路，前綴先掉標籤又補回來，分兩波，產生大量不必要的更新。

## community 為什麼是問題

有些網路把驗證狀態存在 BGP community 並傳給外部鄰居。從 Valid 變成 NotFound 本來不該改變路由，卻因為標籤變了而觸發 UPDATE。RFC 10102（BCP 250）本來就建議不要這樣做。

## fail open 還是 fail closed

- **fail open（建議）：** 同時接受 Valid 和 NotFound。這次 Invalid 路由浮上來，正說明 RPKI 照設計運作，多數網路把它們當 NotFound 接受了。
- **fail closed（不建議）：** 拒收 NotFound 會讓受影響的前綴完全斷線；驗證器故障或路由器的 RTR session 斷掉，就直接拖垮客戶流量。

## 建議

1. 驗證器軟體實作 RFC 10097。
2. 部署不同實作的驗證器，避免單一軟體出錯影響所有人。
3. fail open，同時接受 Valid 和 NotFound。
4. 不要把 RPKI 狀態放進 community 這類會傳出去的 BGP 屬性。

原文：[Observing BGP during an RPKI outage](https://blog.cloudflare.com/bgp-during-rpki-outage/)
