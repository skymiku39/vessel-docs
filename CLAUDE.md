# vessel-docs

vessel 的文件瀏覽頁面，用 GitHub Pages 從 `main` 的根目錄公開。推上去的東西任何人都看得到。

這個 repo 的本機位置是 `Y:\html_show\vessel`。上一層的 `Y:\html_show` 是使用者放各專案頁面的綜合資料夾，本身不是 repo，也不公開；每個專案的頁面各自是獨立的 repo，名稱另外取。

## 指令
- 重產頁面：`node "Y:\html_show\vessel\build.mjs"`

## 結構
- `index.html`：產生出來的單檔頁面，要能離線開啟（不引用 CDN）。
- `build.mjs`：把 `Y:\vessel\docs` 的 Markdown 打包成 `index.html`，沒有相依套件。

## 慣例
- 可以直接在 `main` 上工作。
- `index.html` 不手改，改產生器或來源文件。
- 產生器裡的流程圖是手畫的 SVG，以「文件 key#第幾張」對應來源的 mermaid 區塊；來源新增 mermaid 圖時要補一張，否則會顯示成原始碼。
- 例外：mermaid 區塊裡有 `%% happy-path` 這一行的，由 `happyPath()` 自動畫成「左欄步驟、右欄例外」的圖，不用手畫。節點代號的規則寫在那個函式上方的註解。

- 首頁的一句話、「目前在做什麼」與設計支柱，由產生器從 `docs/game-design/README.md` 的同名小節取出。要改首頁的文字就改那份文件，不要寫死在產生器裡。

## 注意事項
- 這個 repo 是公開的。只放來源本身已經公開、或使用者同意公開的內容。
