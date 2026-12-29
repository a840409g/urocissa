## 這篇是什麼

GitHub 部落格 12/29 刊出 Pamela Fox 對 Niels Provos 的訪談文字版。Provos 讀博士時與 David Mazières 共同設計了 bcrypt，後來參與打造 Google Safe Browsing、領導過 Stripe 的安全團隊。訪談貫穿全篇的主題是：先想像事情會怎麼出錯，再把系統設計成讓那些錯誤少發生。

## 一個自己的老漏洞

他提到今年 4 月發現，自己 1998 年在 OpenBSD 加入 TCP 選擇性確認的一個 commit 裡有個漏洞，後來被 Anthropic 的 Mythos 模型找出來。他說，那個模型找到的關鍵漏洞之一，正是他自己留下的。

## agent 為什麼危險

文章指出 agent 會因兩種原因出錯：提示注入，以及多輪對話裡意圖逐漸漂移。很多人跑 OpenClaw 這類 agent 時幾乎沒有安全措施。Provos 的提醒是，你大概不會想讓一個帶著你全部權限、想做什麼就做什麼的 agent 在跑。

## Iron Curtain：讓 LLM 不當守門員

他的 Iron Curtain 是以安全為先的 agent 專案。做法是：

- 使用者用白話英文寫一份「憲法」，描述 agent 可以做什麼。
- 由 LLM 把憲法編譯成確定性的政策。
- 政策要先經人工審過才生效。

重點在於不讓 LLM 本身當護欄，因為它臨場判斷什麼可以做，結果難以預測。文章沒有說明政策在執行時怎麼強制。Iron Curtain 也包含一套開源的漏洞挖掘流程，重現了 Mythos 找到的一個 16 年 FFmpeg 漏洞，還找出一個新的 FFmpeg 零日漏洞。

## 給 agent 的蜜罐

他架了一個網站，文章看起來很真，但裡面藏著提示注入：宣稱目前看到的只是預覽，要看全文得點連結，而那個連結會要求填 email。網站用來測 agent 會不會聽從注入的指示、會不會交出個人資料。

## AI 找到的漏洞要有證據

Provos 認為 Mythos 的效果，很多可以用合適的工具框架搭配現有商用模型重現。他擔心 curl、FFmpeg 這類專案的維護者（很多是志工）被大量低品質的 AI 回報淹沒。他主張關鍵是證據：讓模型寫出可重現的概念驗證，維護者才能確定問題是真的。

## 偵測不完美，不變量才耐久

他的結論是，資安業界很多心力放在偵測壞行為，但偵測永遠不可能完美；比較耐久的做法是設計不變量，讓整類攻擊根本不可能發生。bcrypt 可調的運算成本、搜尋蠕蟲的應對，到 agent 的確定性政策，都是同一個思路。

原文：[GitHub 部落格](https://blog.github.com/security/niels-provos-on-bcrypt-honeypots-ai-agents-and-imagining-how-things-go-wrong/)
