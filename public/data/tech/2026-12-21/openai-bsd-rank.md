OpenAI 12/19 放出一篇論文，宣稱證明了 BSD 猜想（Birch and Swinnerton-Dyer）在有理數上的「秩」部分。這是千禧年大獎難題之一，但目前只有 OpenAI 自己的說法。

## 宣稱證明了什麼

論文題目是〈On the Birch and Swinnerton-Dyer Conjecture for elliptic curves over Q〉，作者只列 OpenAI。摘要說：對有理數上的每一條橢圓曲線 E，E(Q) 的秩都等於 L(E,s) 在 s=1 的零點階數。

BSD 猜想通常分兩部分：秩等於零點階數，以及 L 函數首項係數的精確公式。頁面說首項係數的更強公式「另列為延伸」，沒有說也證明了。

## 在哪裡發表

論文放在 OpenAI 的 openai/math GitHub repo，alphaXiv 從那裡自動收錄成一頁。頁面上也轉了一則署名 Sam Altman 的貼文，附上 PDF 連結。

openai/math 這個 repo 的說明（10 月底的版本）寫的是：裡面的手稿由一個未具名的內部模型產生，每個結果平均用了約三小時 ChatGPT Pro 的思考運算；只有約 42% 的主要結果有 Lean 形式化，未形式化的結果「可能有問題」；整體應該被看成原始研究資料，而不是完成的學術論文，功勞與先後歸屬交給數學界判斷。BSD 這篇是否走同樣流程，頁面沒寫。

## Lean 形式化

alphaXiv 頁面有一個「Formalized in Lean」區塊，聲明的定理是「BSD 秩等式（有理數上）」，並提供 Lean 原始碼壓縮檔下載，標示「請自行驗證」。頁面沒有說形式化涵蓋論文的多少部分，例如是否依賴尚未形式化的既有定理。

## 還不知道的事

- 用了哪個模型、人參與了多少，頁面都沒寫。
- 沒有同行審查，也沒有數學家公開確認；頁面約 15 則留言大多是簡短反應，有人問陶哲軒怎麼看。
- alphaXiv 列的檔案路徑和 BibTeX 裡的資料夾名稱對不上，題目一個是「The rank conjecture…」，一個是「On the Birch and Swinnerton-Dyer Conjecture…」。

原文：[On the Birch and Swinnerton-Dyer Conjecture for elliptic curves over Q（alphaXiv）](https://www.alphaxiv.org/abs/2612.birch-and-swinnerton-dyer-rank-conjecture)
