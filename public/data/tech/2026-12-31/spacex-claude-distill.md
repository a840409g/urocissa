## 概要

《紐約時報》12/30 刊出 Grace Kay 與 Cory Weinberg 的報導〈How Elon Musk Copied Anthropic's A.I. and Got Caught〉，說 SpaceX 拿 Anthropic 的 Claude 回答來改進 Grok。這裡依 Notebookcheck 的轉述（作者 Daniel Zlatev）和 Daring Fireball 引用的段落整理；紐時原文有付費牆，這次沒讀到全文。

## 報導說了什麼

- 依五位知情人士，SpaceX 團隊和資料標註人員一年多來持續比對 Grok 與 Anthropic 模型的回答；其中三人說，有時員工會直接把 Anthropic 模型的回答上傳進 Grok。
- 這種拿別家模型輸出來訓練自家模型的做法叫蒸餾，在業界很普遍，但 Anthropic 的服務條款禁止。Notebookcheck 也提到 DeepSeek 等中國模型曾被抓到這麼做。
- 其中一個專案想收集 100 萬筆 Claude 一步步完成程式任務的範例，用來改進 Grok 的程式模型，收集到約 10 萬筆時停止。
- 紐時說 AI 公司能從異常流量和 IP 位址等線索察覺蒸餾，Anthropic 採取了措施阻止。

## 存取被切的經過

- 1 月：Anthropic 封鎖存取。據報導，SpaceX AI 部門共同創辦人 Tony Wu 在內部備忘錄告訴工程師，Anthropic 切斷了公司對其工具的存取。之後有工程師改用個人帳號，第三方服務據說也是一條繞道。隔月 Musk 在 X 上稱 Anthropic「misanthropic and evil」。
- 4 月：SpaceX 同意把算力租給 Anthropic，部分員工恢復 Claude 存取。同月 Musk 在法庭作證時承認，他的 AI 公司曾「部分」用蒸餾的方式拿 OpenAI 的模型訓練 Grok。
- 10 月：Musk 宣布 Grok Bot 會把任務分派給最適合的模型，選項包括 Claude Opus 5.5。
- 之後：Anthropic 高層抱怨，SpaceX 切斷員工的 Claude 存取，Tesla 員工也被切。Tesla 工程師幾天內就恢復，部分 SpaceX 員工也是，但參與訓練 Grok 的人仍被切斷。Anthropic 也取得稽核 SpaceX 如何使用其模型的權利。報導沒給這次切斷的確切日期。

## 用詞要注意

Notebookcheck 的副標說 Grok 是被「非法」訓練，但內文只說違反服務條款，屬於違約問題。文章很多地方用「據報導」「似乎」，Anthropic、SpaceX、xAI 與 Musk 都沒有在該文中對這些細節回應，也沒有獨立查證。

## 結尾的質疑

報導說 Musk 一直催工程師把 SpaceX 的 AI 做強，讓 Grok Bot 不必靠 Anthropic；Notebookcheck 的結尾則說，Grok 4.8 正被當成前沿競爭者宣傳，使用者可能會想問它的進步有多少是自己做出來的。

## Musk 的回應

Daring Fireball 引述，Musk 說紐時是糟糕的媒體、「應該有負的可信度」。HN 有留言引述 Musk 另一段回應：Grok 用約 130 兆 token 訓練，一點點 Anthropic 程式範例無關緊要，並說他曾以「受污染的資料」為由切斷使用、幾天後恢復；這段留言沒附出處，無法核實。

## HN 的反應

紐時那則討論串三百多則留言。有人說 Musk 在與 OpenAI 的官司中早就承認過蒸餾，談不上秘密，也有人回說在法庭承認不代表過程不是偷偷進行。一派認為各家都未經同意拿網路內容訓練，Anthropic 沒立場反對；另一派反駁這不是著作權問題，而是簽了條款就該遵守的違約問題，也有人認為這類禁止蒸餾的條款應該不具效力，或需要立法或判例才能定案。Daring Fireball 的 John Gruber 也持類似看法：理解 Anthropic 在競爭上的考量，但它自己也沒問過就拿書、程式碼和網路文章訓練。

原文：[Notebookcheck](https://www.notebookcheck.net/SpaceX-lifted-Claude-to-train-Grok-until-Anthropic-cut-access.1492331.0.html)
