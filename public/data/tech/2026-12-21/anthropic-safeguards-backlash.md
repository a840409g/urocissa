12/20 日報介紹了 Anthropic 12/18 宣布的研究防護：限制一般使用者做 LLM 預訓練研究，並限制公開模型的 AI 研發能力。週末 HN 上出現幾波反彈，這裡整理三個主要的。

## MITNC-1.0：排除 Anthropic 的授權

`the-shop/mitnc` 推出「MIT + NO CLAUDE」授權，HN 上 2,074 分。

- 條款源自 MIT，所有人都能複製、修改、散布、販售，另外保留所有文字與資料探勘權。
- 唯一例外是 Anthropic：連同關係企業、代表它的人員、它營運的爬蟲，以及訓練、評估、蒸餾管線、產品和內部研究模型，都不享有任何權利。適用範圍包括程式、研究、文章、資料集、權重、提示和設定。
- 作者自己說，因為 OSI 開源定義禁止針對特定個人或組織，所以這是 source-available 授權，不是開源；GitHub 會把它列成「Other」。
- 作者的立場是：公開的開發者不該把程式和研究捐給一家限制公開 AI 研發的公司。頁面也教人在 robots.txt 擋 Anthropic 的爬蟲，但提醒 robots.txt 管不到放在 GitHub 上的 repo。

## robotic：直接擋網路流量

`LEXUGE/robotic` 這個 repo 在 HN 上約 1,350 分，口號是「擋掉已知的 Anthropic 來源網路」。

- 提供 nftables 規則，過濾主機所有輸入埠和協定。
- 提供 Cloudflare WAF 自訂規則，或帳號層級的 IP 清單。
- 名單涵蓋 Anthropic 註冊的 ASN 和公布的爬蟲與服務位址，用更新腳本刷新，不會自動改防火牆，讓人先看差異再部署。

## 拒答回報

「Tell HN：Opus 5.5 拒絕做任何跟生物沾邊的程式」約 1,820 分、500 多則留言。

- 一位辦過 TCR（T 細胞受體）分析博士課程的使用者說，Opus 拒絕替一份程式做 code review。
- 其他留言回報被拒的工作包括：生物與化學問題、底層程式的審查（被標成資安）、secure boot，以及強化自己專案的安全。

但也有不同經驗：有人說生物相關拒答「少見，但確實會發生」，有人正在做嵌入式開發沒遇到問題，還有人說天天用 Opus 5.5 做安全強化，從沒被拒過。多人覺得拒不拒看措辭和前文，不太一致。有留言提到 Anthropic 的生命科學驗證計畫，但串裡沒有自稱 Anthropic 員工的回應。

原文：[MIT + NO CLAUDE License (MITNC-1.0)](https://github.com/the-shop/mitnc)
