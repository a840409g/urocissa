## 概要

Gavin Carothers 12/31 分享他寫的開源工具 Pocket Signer：把 SSH 私鑰從 Mac 移到 iPhone 的 Secure Enclave，筆電每天只拿一張 12 小時的憑證。原始碼在 GitHub 的 transpire-dev/pocket-signer。

## 為什麼要做

- 12/30 美國 NSA、CISA、NIST 等機構發布後量子密碼的後續聯合聲明，把 P-384、P-521 以外的質數域橢圓曲線，包括 P-256 和 Ed25519，列為「加速淘汰」，改用 ML-KEM、ML-DSA。
- 他檢查 MacBook，發現所有 SSH 金鑰和本機簽章都是 P-256、Ed25519 或 RSA。
- 最直接的做法是在 `~/.ssh/` 產生新的 P-384 或 ML-DSA 長期金鑰檔，但任何以他身分執行的腳本都能悄悄複製它，所以他不要。

## 設計

- Mac 端有一個 Go 寫的 agent，提供標準的 `SSH_AUTH_SOCK`，並快取公鑰，列金鑰時不必叫醒手機。
- Mac 與 iPhone 透過 tailcat（Tailscale 開源的 WireGuard 使用者空間函式庫）直連，沒有帳號、沒有中央轉送、不用藍牙，用一次性 QR code 配對。
- iPhone 在 Secure Enclave 產生 `ssh-mldsa87-p384` 與 P-384 ECDSA 金鑰，私鑰不會進到 Go 程式或 Mac 記憶體。
- 每天早上筆電在記憶體產生拋棄式金鑰，向手機要憑證，預設 12 小時，一次 Face ID 管一整天；筆電被偷只會拿到一張會過期的通行證。
- 伺服器端只要在 `authorized_keys` 加一行 `cert-authority` 信任手機的 CA，不需要 root 或身分基礎設施。
- 手機會自己解析要簽的原始位元組，Mac 提供的說明只放在灰色「未驗證」框；看不懂的內容會先跳紅色高風險警告。

## 取捨與限制

- 私鑰不能匯出或同步，手機掉了就進不去，作者建議另外授權一把 YubiKey 或第二台 iOS 裝置。
- 他的 Debian 13 伺服器是 OpenSSH 10.0，暫時信任 P-384 金鑰，等 backport 再換 `ssh-mldsa87-p384`。
- Apple 文件暗示 Secure Enclave 只支援 P-256，他實測 384 位元會拿到真正的硬體金鑰。
- GitHub、GitLab 個人帳號不收 SSH CA 憑證，只能用一般公鑰，App 為此提供逐次核准。
- 直連失敗改走 DERP 轉送時，轉送端看得到連線時間與 IP，但讀不到內容。
- 作者說 Go agent、C bridge、SwiftUI App 與測試大多由 coding agent 一夜寫成，他負責架構與實機測試。

[原文：Gavin Carothers](https://gavin.carothers.name/2026/12/31/keeping-ssh-keys-off-my-laptop/)
