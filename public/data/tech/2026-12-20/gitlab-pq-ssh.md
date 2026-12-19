GitLab.com 開始支援後量子 SSH 金鑰。只要用 OpenSSH 10.6 以上，推拉程式碼的 SSH 連線裡每一段公鑰密碼學都可以抵抗未來量子電腦的攻擊。

## 為什麼現在做

現在常用的 RSA、ECDSA、Ed25519 金鑰，安全性都建立在大型量子電腦能解的數學問題上。這種電腦還不存在，但各國資安單位已經要求先準備；文章說美國國安局 12 月要求各組織盤點 SSH 使用、汰換舊演算法。

GitLab 點出一個具體風險：每個使用者的 SSH 公鑰都能從公開網址下載，未來的量子電腦理論上可以從傳統公鑰推出私鑰，然後以那個人的身分推程式碼。後量子金鑰就是要消除這個風險。

## 支援哪些部分

| 部分 | 用途 | 演算法 |
|---|---|---|
| 金鑰交換 | 保護連線內容，包括「先錄下、以後再解」 | `mlkem768x25519-sha256` |
| 主機金鑰 | 證明伺服器是 GitLab.com | `ssh-mldsa44-ed25519` |
| 使用者金鑰 | 向 GitLab 證明你是誰 | `ssh-mldsa44-ed25519` |

三者都是混合式：後量子演算法（ML-KEM、ML-DSA）加上傳統演算法，兩種都被破解才算破，就算新演算法日後被找到弱點也還有保護。

OpenSSH 10.0 以上預設就選後量子金鑰交換，所以很多人這一段已經是了；主機金鑰和使用者金鑰要自己設定。GitLab 19.7 起所有方案都能用這種使用者金鑰，可以推拉、簽 commit，Premium 以上還能當群組的 SSH 憑證機構金鑰。

## 設定步驟

- 用 `ssh -V` 確認版本。macOS 內建的太舊，10.5 產生的是舊的實驗格式，GitLab 會拒絕，要改裝 Homebrew 版並放在 PATH 前面；但直接呼叫系統 ssh 的應用程式仍會用內建版。部分 Linux 發行版也還沒出 10.6。
- 用 `ssh-keygen -t mldsa44-ed25519` 產生金鑰並設密碼。公鑰約 1,800 字元，比 Ed25519 長很多是正常的。
- 在個人設定的 SSH Keys 加入新公鑰，測好之前先保留舊金鑰。
- 用 `ssh-keyscan` 抓 GitLab 的後量子主機金鑰，對過官方文件的指紋再加進 known_hosts。
- 在 `~/.ssh/config` 加一段 `Host gitlab.com`，把後量子演算法排第一、舊的留作備援，這段要放在 `Host *` 前面。
- 用 `ssh -v -T` 確認連線用的是後量子演算法和新金鑰。

## 自架版與限制

自架和 Dedicated 的 19.7 預設接受這種金鑰，管理員可以開關；伺服器端要用 19.7 以上的 gitlab-sshd 或 OpenSSH 10.6 以上。FIPS 模式不能用這種金鑰。文章沒提到能不能放進 YubiKey 這類硬體金鑰。對照之下，GitHub 9 月公告的是後量子金鑰交換，沒提到後量子的使用者金鑰。

原文：[GitLab.com now supports post-quantum SSH keys](https://about.gitlab.com/blog/gitlabcom-now-supports-post-quantum-ssh/)
