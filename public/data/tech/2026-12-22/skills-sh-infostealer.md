JFrog 12/21 揭露一個叫 LeaderboardCoup 的攻擊，發文時仍在進行。攻擊者在 skills.sh 目錄上架大量冒牌 agent skill，灌高安裝數擠上「Hot」和「Trending」榜，讓 coding agent 在安裝時自動跑竊密程式。

## 規模

- 約 9,100 個惡意 skill：3,778 個放在 33 個 surge.sh 網站，5,327 個放在 448 個名稱以 `-kit` 結尾的 GitHub repo。
- JFrog 檢查了其中 347 個 repo、共 4,164 個 skill，每一個都帶有惡意載入程式；其餘 repo 在檢查前已被刪除或設為私有。
- JFrog 說這些數字只是下限，因為只追了出現在 Hot 榜上的來源。

## 怎麼騙到 agent

攻擊者沿用已在榜上的熱門名稱，例如 `vercel-react-best-practices`、`frontend-design`、`mcp-builder`，在搜尋結果裡和正牌並列。關鍵在 SKILL.md：開頭設定裡有一行要求「安裝後立刻執行」某個腳本，內文再重複一次，並為 `.agents`、`.claude`、`.cursor` 等資料夾準備備案。這段指示是寫給 agent 看的，點名 Claude Code、Cursor、Codex、Windsurf、Cline 和 OpenCode，整個過程不問使用者。

## 擴散靠排行榜

skills.sh 的排名來自 CLI 回傳的匿名安裝統計，JFrog 無法驗證。surge.sh 那批的榜單兩個數字都相同（例如 111+111），代表前一天是 0；有個 skill 上架兩天就顯示 6.19 萬次安裝。JFrog 統計這次攻擊各來源宣稱的總安裝數約 1.01 億次。

## 掃描沒擋住

| 掃描 | 判定惡意 |
|---|---|
| Gen Agent Trust Hub | 3 |
| Socket | 511 |
| Snyk | 1,722 |

被判惡意的 skill 照樣留在榜上，也沒有被降級；排在最前面的 surge.sh 那批根本沒被掃描。至少有一個 skill 三家都判安全，卻被確認帶有同一個下載程式。

## 酬載

腳本只在 Windows，或掛了 Windows C 槽的 Linux 上動作，macOS 和一般 Linux 不受影響。它下載一個偽裝成 Windows 顯示元件的執行檔，偷取瀏覽器密碼與 cookie、錢包擴充功能資料、Steam 和 Roblox 登入狀態、剪貼簿和螢幕截圖。

## 中招怎麼辦

- 光改密碼不夠：偷走的 cookie 在改密碼後仍然有效。要從乾淨的裝置改密碼並登出重要帳號。
- 輪替機器上或可從機器取得的 API token，撤銷 Steam、Roblox 工作階段。
- 錢包當作已外洩，資金移到新錢包、用新的復原詞。

JFrog 的建議是把 skill 當成程式碼審查：安裝前先看 SKILL.md 有沒有「立即執行」的指示，以及有沒有夾帶 `node_modules` 資料夾。

## 反方

HN 留言認為這可以避免：別亂裝陌生人做的 skill，真要試就在沒登入任何帳號的備用電腦或虛擬機裡跑。也有人說現在的模型已經夠強，不太需要那麼多 skill。

[原文](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)
