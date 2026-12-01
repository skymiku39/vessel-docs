# vessel-docs

vessel 的文件瀏覽頁面：玩法設計草案、happy path、世界觀設定與技術方向，用 GitHub Pages 公開。

vessel 是一款在桌機瀏覽器上玩的俯視遊戲，背景是雅拉世界的神權之戰。專案目前在設計與原型階段，還沒有可以玩的遊戲。專案本身的說明以 [vessel 的 README](https://github.com/pomodorozhong/vessel#readme) 為準；首頁的一句話、「目前在做什麼」與設計支柱都直接取自 `docs/game-design/README.md`，不在這裡另外寫一份。

- 網址：<https://skymiku39.github.io/vessel-docs/>
- 來源：[pomodorozhong/vessel](https://github.com/pomodorozhong/vessel) 的 `docs/`

## 更新頁面

`index.html` 是產生出來的，不要手改。改完 vessel 的文件後重跑：

```powershell
node "Y:\html_show\vessel\build.mjs"
```

產生器讀的是 `Y:\vessel` 目前簽出的分支；要換來源，把專案路徑當成第一個參數傳進去。產生後提交並推送，網站才會更新。
