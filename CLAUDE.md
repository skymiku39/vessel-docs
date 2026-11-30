# html_show

各專案的靜態瀏覽頁面，用 GitHub Pages 從 `main` 的根目錄公開。推上去的東西任何人都看得到。

## 指令
- 重產 vessel 頁面：`node "Y:\html_show\vessel\build.mjs"`

## 結構
- `index.html`：專案清單，手寫。
- `<專案>/`：一個專案一個資料夾，裡面的 `index.html` 要能單檔離線開啟（不引用 CDN）。
- `vessel/build.mjs`：把 `Y:\vessel\docs` 的 Markdown 打包成 `vessel/index.html`，沒有相依套件。

## 慣例
- 可以直接在 `main` 上工作。
- 產生出來的 `index.html` 不手改，改產生器或來源文件。
- 產生器裡的流程圖是手畫的 SVG，以「文件 key#第幾張」對應來源的 mermaid 區塊；來源新增 mermaid 圖時要補一張，否則會顯示成原始碼。

## 注意事項
- 這個 repo 是公開的。只放來源本身已經公開、或使用者同意公開的內容。
