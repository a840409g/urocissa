12/19 日報介紹了 Anthropic 開源的 Rattle，一個可以做形式驗證的類 Rust 語言，parser 號稱經過驗證。同一天，Modestas Valauskas 發文指出這個 parser 有三個語法 bug。

## 三個 bug

每個例子都附一個只差幾個 token、卻會被接受的對照程式。

- **屬性提示後面接字面值**：`#[allow(unreachable_patterns)]` 放在字元模式 `'a' => 1` 前面會被拒，放在數字 `1` 前面卻沒問題。原因是 parser 的雜項 token 檢查會多看 `]` 後面那個 token，只要是字串、字元或位元組字面值就拒絕。
- **名叫 spec 的 trait**：`trait Shown: spec {}` 被拒，`trait Shown: spec + Sized {}` 卻可以。parser 在一串 bounds 後面，只要看到契約關鍵字（`always`、`canceled`、`panics_only_if`、`spec`、`total_if`）接著 `{` 就停下來，即使那個位置根本不可能出現契約。
- **bounds 後面的目標子句**：`fn f() -> impl Copy for "x86-64-v3" { .. } { 1 }` 被拒，同一個位置換成 `ensures` 就可以。parser 把 bounds 後的任何 `for` 都當成高階 bound 的開頭，其實只要再檢查後面有沒有 `<` 就能分辨。

## 核心論點

形式驗證證明的是「parser 符合規格」，但證明不了「規格符合作者的本意」。作者說這些程式被拒是規格寫法的意外，不是刻意設計，所以他稱之為 bug；他也承認可以兩面說，因為程式確實照規格運作。

## 重現

HN 使用者 gavinray 自己編譯了 Rattle 編譯器，重現了三個 bug，錯誤訊息貼在文章的補充裡。HN 上這篇約 580 分。

## 其他

- 作者說他也在 Dart 的 parser 和 drift 用的 SQLite parser 裡找過類似的 bug。
- 文章沒有提到 Anthropic 的回應。Anthropic 當初就說明 Rattle 是研究預覽，不維護、不收貢獻。

原文：[Three bugs in Anthropic's verified Rattle parser](https://modulovalue.com/blog/bugs-in-a-verified-parser/)
