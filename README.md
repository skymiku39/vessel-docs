# vessel-docs

vessel 的文件瀏覽頁面：玩法設計草案、世界觀設定與技術方向，用 GitHub Pages 公開。

- 網址：<https://skymiku39.github.io/vessel-docs/>
- 來源：[pomodorozhong/vessel](https://github.com/pomodorozhong/vessel) 的 `docs/`

## 更新頁面

`index.html` 是產生出來的，不要手改。改完 vessel 的文件後重跑：

```powershell
node "Y:\html_show\vessel\build.mjs"
```

產生器讀的是 `Y:\vessel` 目前簽出的分支；要換來源，把專案路徑當成第一個參數傳進去。產生後提交並推送，網站才會更新。
