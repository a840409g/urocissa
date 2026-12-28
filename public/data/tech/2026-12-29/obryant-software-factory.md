## 這套環境在解決什麼

Jacob O'Bryant 在 12/28 的文章裡，介紹他替自己「用 agent 寫個人網頁 app」搭的整套環境，他稱之為小型軟體工廠，並說至少會用上幾個月。他平常偏好極簡做法，這次卻用上 Kubernetes。他給的理由有兩個：一是想多累積這類工具的實作經驗，即使對副業來說太重；二是他發現，寫一大堆 YAML 只要不是自己動手寫，其實沒有那麼糟。文章的副標也拿這點自嘲：YAML 解決不了的問題，就是用得還不夠多。

## 組成

- **硬體與叢集**：家裡一台實體伺服器，跑單節點的 k3s。
- **程式碼與設定**：叢集裡自架 Forgejo，放所有 app 的 repo，另有一個 `homelab` repo 存叢集本身的設定。
- **agent 的工作區**：伺服器上一個 Incus 容器當開發環境，登入的是第二個 Forgejo 帳號，對他的 repo 只有唯讀權限。
- **操作方式**：容器裡跑 t3 daemon，他多半在 Android 平板上用 t3 app 跟 agent 互動。
- **網路**：叢集、開發容器和他的個人裝置都在同一個 Tailscale 私網裡，Forgejo 和各個 app 都不對外開放。
- **備份**：叢集的 volume 備份到 DigitalOcean Spaces 物件儲存。

## 關鍵設計：agent 只能開 PR

整套環境的安全邊界放在合併這一步。agent 用的帳號可以 fork 他的 repo、送出 pull request，但不能合併，也就不能部署。真正的部署交給 Forgejo CI 和 ArgoCD：app 的變更合併到 main 就自動部署；`homelab` repo 合併到 main，就會更新叢集本身。

結果是，開一個新 app 只要給 agent 一段 prompt，再合併幾個 PR。人不必自己寫 YAML、也不必自己操作叢集，只需要在合併前看一眼。他目前在叢集上跑 Yakread、BudgetSWU、他網站與電子報背後的 CMS Platypub，以及一個個人理財預算 app，並說這套流程非常方便。

## 取捨

這個做法的代價很明顯：對個人副業而言，k3s、Forgejo、ArgoCD 這一整套都太重，也違背他一貫的極簡習慣。他接受這個代價，一部分是為了學習，一部分是因為繁瑣的設定檔現在由 agent 來寫。換個角度看，這也是把 agent 的權限壓到最低的一種方式：agent 碰得到程式碼，碰不到正式環境，所有變更都留下 PR 紀錄可以回頭查。

## 下一步

他列了三件想做的事：

- 補上觀測工具與儀表板。
- 也許 fork Forgejo，讓 agent 幫他改一些地方，例如更好用的 PR 審查介面。
- 把整套環境包成在新機器（例如 Hetzner 主機）上容易安裝的形式。

## 公開與否

文章最後談到他怎麼看待公開專案。他現在認為，替別人的需求打造通用軟體很難，多數專案比較適合寫成部落格文章，分享高層的概念與設計取捨，而不是直接釋出程式碼。2027 年他打算重啟 Yakread，並把這套叢集和 Platypub 當成寫文章的題材。

原文：[My little software factory](https://obryant.dev/p/little-software-factory/)
