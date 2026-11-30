# html_show

各專案的瀏覽頁面，一個專案一個資料夾，用 GitHub Pages 公開。

- 網址：<https://skymiku39.github.io/html_show/>
- `index.html`：專案清單。新增專案時在這裡加一張卡片。
- `vessel/`：vessel 的玩法設計草案、世界觀設定與技術方向。

## 更新 vessel 的頁面

`vessel/index.html` 是產生出來的，不要手改。來源是 vessel 專案的 `docs/`，改完文件後重跑：

```powershell
node "Y:\html_show\vessel\build.mjs"
```

產生器讀的是 `Y:\vessel` 目前簽出的分支；要換來源，把專案路徑當成第一個參數傳進去。產生後提交並推送，網站才會更新。
