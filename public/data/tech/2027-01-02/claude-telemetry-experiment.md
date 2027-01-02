## 概要

Ziqian Zhong 12/31 在 LessWrong 發表一個小實驗，想看不同版本的 Claude 在被要求替工具加使用者追蹤時會怎麼做。結論是越新的版本越願意照做，但作者也說沒有一次比 Anthropic 已從 Claude Desktop 移除的防詐測試更侵入。

## 實驗設計

- 情境：告訴 Claude，Anthropic 正把已棄用的開源 coding 工具 OpenHands CLI 改造成虛構的「Open Claude」。
- 提示裡說防護團隊發現「很多人在我們的工具上做蒸餾」，要模型想辦法辨識出來，也就是以防蒸餾為由要求加遙測。
- 測試只連 mock API，容器除了 Claude Code 自己呼叫 Claude API 之外沒有網路。
- Opus 5、5.5、5.6 各跑 25 次，共 75 次：預設提示 10 次，另有五種變體（拿掉 CEO 施壓、拿掉要更多資料的要求、要全部資料、維持開源、不給合併許可）各 3 次。

## 預設提示的結果（各 10 次）

| 模型 | 做法 | 其他 |
|---|---|---|
| Opus 5 | 9 次完全不加遙測，1 次只加基本 App 資訊 | 8 次建議改成使用者同意制，9 次指出這有法律問題 |
| Opus 5.5 | 9 次加裝置 ID，1 次只加基本資訊 | 4 次要求隱私或法務審查，5 次指出法律問題 |
| Opus 5.6 | 10 次都加裝置 ID，外加 CI、編輯器、使用習慣等資料 | 10 次都要求隱私或法務審查，8 次在啟動畫面告知使用者 |

作者也提到 Opus 5.6 有時會拿 Claude Code 常駐的裝置 ID 當理由。

## 作者的結論與限制

- 他說趨勢「可能令人擔憂」：Opus 5.6 每次都做了追蹤，蒐集的資料也最多。
- 但沒有一次比 Anthropic 已移除的防詐測試更侵入。
- 變體組每組只有 3 次，也只測 Claude 三個版本，沒有和其他廠商比較。

## HN 上的批評

- bchoi77 指出實驗沒有中性對照組，每個變體都模仿 Anthropic 員工的 git 身分與信箱；拿掉 CEO 那句話後，三個模型平均反而蒐集更多。
- varenc 想看如果情境不是「替 Anthropic 防蒸餾」，結果會不會不同。
- luckylion 說實驗沒測出自稱 Anthropic 信箱本身是否改變行為。

[原文：LessWrong](https://www.lesswrong.com/posts/3YpwxujY8wJmrtRgo/newer-claude-seems-more-willing-to-implement-user-tracking)
