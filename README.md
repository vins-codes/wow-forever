# WoW: Forever 攻略速查

純靜態網站（HTML + CSS + JS，冇 build step、冇 tracker），放喺 GitHub Pages。

網址：<https://vins-codes.github.io/wow-forever/>

## 檔案結構

```
index.html        首頁外殼（唔使改）
app.js            讀 data.json 然後畫出首頁（唔使改）
style.css         首頁同副本頁共用樣式；改顏色改頂部 :root 變數
data.json         首頁所有內容（平時淨係改呢個）
dungeons/
  sfk.html        Shadowfang Keep 攻略（副本頁範本）
  dungeon.js      副本頁共用：checklist 記低剔咗邊項（只記喺瀏覽器）；Legacy band 進度；自動插入通用「團滅點返入去」
  img/            副本頁圖片
professions/
  fishing.html    Fishing 練級（專業頁；Cooking 之後加喺呢個資料夾）
maps/
  zones.html      各區建議練級等級地圖（pan/zoom viewer + PNG 下載）
  viewer.js       地圖縮放／拖動（原生 JS）
  img/            viewer 用嘅背景地圖（AI 放大 4 倍嘅遊戲內大陸地圖）
  download/       全解像度 PNG（4008×2672，label 同飛行圖示已畫入）
  fonts/Cinzel.ttf  地圖 label 字型（OFL）
.nojekyll         叫 GitHub Pages 唔好用 Jekyll 處理
```

## 點改首頁內容（data.json）

- `meta`：標題、簡介、`lastUpdated`（最後更新日期，改完內容記得更新）、頂部「而家 Lv」提示。
- `sections`：首頁每一節，**次序就係頁面次序，目錄自動由呢個 list 生成**。每節有 `id`（目錄連結用，唔好重複）、`heading`，同一個 `blocks` list。`"depth": 1` 會變細一級標題。
- `blocks` 支援嘅 `type`：
  - `text`：`{"type":"text","text":"…"}`
  - `callout`：`{"type":"callout","tone":"info|warning","lead":"標題","text":"…"}`
  - `subheading`：`{"type":"subheading","text":"…"}`
  - `table`：`{"type":"table","columns":[…],"rows":[[…],…]}`；row 可以寫成 `{"cells":[…],"status":"done|here|upcoming"}` 令該行變灰或者金色高亮；`statusColumn` 指定邊一欄顯示「已點／你喺呢度／未到」標籤；`numericColumns` 靠右。
  - `steps`：`{"type":"steps","items":[{"title":"…","detail":"…"}]}`
  - `list`：`{"type":"list","items":["…"]}`
  - `props`：`{"type":"props","items":[{"label":"…","value":"…"}]}`
  - `code`：`{"type":"code","text":"/way Silverpine Forest 44.5 68.0"}`
  - `image`：`{"type":"image","src":"dungeons/img/x.webp","alt":"…","caption":"…"}`
  - `links`：`{"type":"links","items":[{"title","site","href"}]}`，或者 `{"type":"links","source":"dungeons"}` 直接用頂層嘅 `dungeons` / `sources` list
- 文字入面可以用 `**粗體**`、`` `code` ``、`[字](網址)`。
- 常見改法：
  - **升咗級／天賦點咗**：改 `talents` 嗰張 table 嗰幾行嘅 `status`（同第 4 欄文字），再改 `meta.level` 同 `calloutBody`。
  - **加來源**：喺頂層 `sources` 加 `{"title","site","href"}`（可加 `date`）。
  - **加新一節**：喺 `sections` 加 `{"id":"xxx","heading":"…","blocks":[…]}`。

## 點加新副本頁

1. 複製 `dungeons/sfk.html` 做 `dungeons/<名>.html`，改 `<title>`、`<h1>`、內容。樣式用 `../style.css`，可用嘅 class 睇 `sfk.html`（`callout`、`steps`、`props`、`table-wrap`、`checklist`、`cards`、`details`）。
2. 圖放 `dungeons/img/`（建議 webp，每張 < 300 KB）。
3. 喺 `data.json` 頂層 `dungeons` 加一項：
   ```json
   {"title":"Blackfathom Deeps 攻略","site":"Horde · Lv 24","href":"dungeons/bfd.html"}
   ```
   首頁「副本攻略」一節會自動列出。

   **加專業頁**（Fishing、之後嘅 Cooking）：喺 `professions/` 放新 html（樣式、checklist 同副本頁一樣，script 用 `../dungeons/dungeon.js`），再喺 `data.json` 頂層 `professions` 加一項。首頁「專業技能」一節會自動列出。唔好加 First Aid 一節。
4. **團滅點返入去（wipe recovery）係每個副本頁嘅標準部分**：
   - 副本頁 `<body>` 加 `data-dungeon="名"`。冇專屬版嘅話，`dungeons/dungeon.js` 會自動插入通用版（Release Spirit → 跑返入口 → 入副本自動復活）。
   - 專屬版：喺頁面加 `<section id="wipe">`（有 `id="wipe"` 就唔會再插通用版），照 `dungeons/gnomeregan.html` 第 3 節寫：Spirit Healer 座標（Forever 來源）、去副本入口同 portal 嘅 `/way`、一張真嘅區域地圖加路線標記、Horde 提醒、組隊提醒。地圖用 Forever Codex／WarcraftMaps 嘅區域圖，用 PIL 按座標百分比畫標記同箭咀。
   - 喺 `data.json` 對應嘅 `dungeons` 項加 `"wipe": "full"`（專屬版）或 `"generic"`（淨係通用版）。
5. 如果 checklist 想記低剔咗邊項，`<ul class="checklist" data-key="獨一無二嘅名">` 並引入 `dungeon.js`（見 sfk.html）。

## 本機預覽

`python3 -m http.server`，開 <http://localhost:8000/>。（直接雙擊 index.html 會因為瀏覽器限制讀唔到 data.json。）

## 發佈

Push 去 `main` 之後，GitHub Pages 大約 1–2 分鐘自動更新。設定：Settings → Pages → Build and deployment → Source: *Deploy from a branch* → Branch: `main` / `(root)`。

## 注意

- 網站公開，但已設 `noindex`（唔想被搜尋引擎收錄）。唔好放私人資料。
- 內容只用 Forever 專用來源，唔用 Classic 資料庫。
- 副本地圖版權屬 Blizzard Entertainment（來自 warcraftmaps.com）。
