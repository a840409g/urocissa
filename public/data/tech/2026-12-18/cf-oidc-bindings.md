Cloudflare 推出兩個新的 Workers binding，用 OIDC 讓 Worker 呼叫雲端與 AI 服務時不必保管任何憑證。兩者目前都是公開測試版。

## 要解決的問題

靜態 API 金鑰外洩後，在被發現撤銷前都有效。OIDC 換成短效 token 可以縮短風險窗口，但一般做法下，平台簽的 JWT 和供應商換回來的暫時憑證，還是會落在應用程式手上，一樣可能外洩。市面上「幫你在出站請求加金鑰」的代理，多半也是在記憶體裡放長效金鑰。Cloudflare 的做法是把這道邊界移進 Workers runtime，讓 Worker 的程式碼根本碰不到這兩樣東西。

## federated_credentials 怎麼運作

Worker 拿到的只是一個 `fetch()`，能連的只有設定好的那家供應商。流程大致是：

- 在設定檔宣告 binding，例如 AWS 的角色與區域。
- 第一次部署時 Worker 會拿到固定的 Worker ID；改名不變，但刪掉重建會換新 ID，避免重建的 Worker 冒用舊角色。
- 在 AWS 把 Cloudflare 的 `/federated` 發行者加為身分提供者，角色的信任政策綁定這個 Worker 的 subject。
- 每次請求先檢查目的地：非 HTTPS、自訂連接埠、網址帶帳密、不在允許清單的主機一律拒絕。
- 快取沒有可用憑證時，runtime 簽一張五分鐘的 JWT，去換供應商的短期憑證（AWS 範例是 900 秒的 STS）。
- 移除呼叫端自己帶的 Authorization 標頭和網址裡的簽章；一律手動處理轉址，上游回 302 也不會把憑證送到別的網域。
- AWS 用 SigV4 簽名，Google、Anthropic、OpenAI 則把 token 放進 Authorization。

token 放在 runtime 的快取，跟 Worker 的 isolate 不共用記憶體。目前內建支援只有 AWS、Google Cloud、Anthropic、OpenAI 四家。

## 其他服務：oidc_tokens

不在清單裡的服務或內部 API，可以用 `oidc_tokens`，它會把簽好的原始 JWT 交給 Worker。因為 token 會進到程式記憶體，官方建議集中在一個專門的閘道 Worker：只開放 service binding 呼叫、強制主機允許清單、覆寫呼叫端的授權標頭、擋轉址、收到 401 就清快取，並限制誰能改它。

一個細節：兩種 binding 刻意用不同發行者。只要 AWS 信任政策只接受 `/federated`，就算部署權限被偷、有人加了 `oidc_tokens`，拿原始 JWT 也換不到 AWS 憑證。

## 各環境要分開設定

- **正式：** subject 精確比對 `worker:<ID>`，預覽環境的 token 進不來。
- **預覽：** 不繼承正式的 binding，subject 帶 preview 字樣，應指向測試用角色。
- **本機：** 至少部署過一次後才能用，subject 以 `:dev` 結尾，也該指向只信任它的測試角色。

## 限制

目前用傳統的 ES256、RS256 簽章，後量子簽章預計 2027 年第二季，但各大雲端還不支援驗證。重建 Worker 等於換身分，信任政策要跟著改。整體來說，這是把「憑證不進程式碼」從建議變成平台保證，但前提是你用的服務在那四家之內。

原文：[OIDC bindings for Cloudflare Workers](https://blog.cloudflare.com/oidc-workers-bindings/)
