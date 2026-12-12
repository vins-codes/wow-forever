/* 副本頁共用小 script：checklist 剔咗會記喺呢部機嘅瀏覽器（localStorage），唔會上傳。
   用法：<ul class="checklist" data-key="sfk"> 入面每個 <li><label><input type="checkbox"><span>…</span></label></li> */
(function () {
  document.querySelectorAll("ul.checklist[data-key]").forEach(function (ul) {
    var key = "wf-" + ul.dataset.key;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
    ul.querySelectorAll("input[type=checkbox]").forEach(function (cb, i) {
      cb.checked = (i in saved) ? !!saved[i] : cb.defaultChecked; /* 未剔過就跟 HTML 嘅 checked 預設 */
      cb.addEventListener("change", function () {
        saved[i] = cb.checked;
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
      });
    });
  });
})();

/* Legacy 計劃：band 進度 (已剔/總數) 同「仲欠 N 個」由 checklist 計出嚟，剔／取消剔即時更新。
   用法：<span data-band-count="legacy-novice">4/6</span>、<span data-band-remaining="legacy-novice">2</span>（冇 JS 就顯示 HTML 入面嘅後備文字） */
(function () {
  function update() {
    document.querySelectorAll("[data-band-count], [data-band-remaining]").forEach(function (el) {
      var key = el.dataset.bandCount || el.dataset.bandRemaining;
      var ul = document.querySelector('ul.checklist[data-key="' + key + '"]');
      if (!ul) return;
      var boxes = ul.querySelectorAll("input[type=checkbox]");
      var done = 0;
      boxes.forEach(function (cb) { if (cb.checked) done++; });
      el.textContent = el.hasAttribute("data-band-count") ? done + "/" + boxes.length : String(boxes.length - done);
    });
  }
  update();
  document.querySelectorAll("ul.checklist[data-key]").forEach(function (ul) {
    ul.addEventListener("change", update);
  });
})();

/* 團滅點返入去（wipe recovery）：每個副本頁都要有 <section id="wipe">。
   專屬版（有 Spirit Healer 座標、路線地圖）：照 gnomeregan.html 第 3 節寫。
   未寫專屬版嘅副本頁，body 加 data-dungeon="名"，呢度會自動插入通用版，提醒基本做法。
   Legacy 計劃等非副本頁唔加 data-dungeon，就唔會插。 */
(function () {
  var body = document.body;
  if (!body || !body.hasAttribute("data-dungeon")) return;
  if (document.getElementById("wipe")) return; /* 已經有專屬版 */
  var main = document.querySelector("main");
  if (!main) return;
  var sec = document.createElement("section");
  sec.id = "wipe";
  sec.className = "wipe-generic";
  sec.innerHTML =
    '<h2>團滅點返入去（wipe recovery）</h2>' +
    '<div class="callout info"><b class="lead">一句話</b>全隊死晒：<b>Release Spirit</b>（唔好解散隊）→ 鬼魂喺副本外面嘅 Spirit Healer 出現 → 跑返副本入口 → 行入副本 portal／入口就自動復活，唔使搵條屍。</div>' +
    '<ol class="steps">' +
    '<li><b>Release Spirit，唔好解散隊</b><span>全隊一齊 release，各自跑返去，入面再集合。</span></li>' +
    '<li><b>開地圖，睇你喺邊個 Spirit Healer</b><span>再用呢頁頂部嘅入口座標打 <code>/way 地區 x y</code>，跟箭咀跑返副本入口。</span></li>' +
    '<li><b>行入副本入口</b><span>鬼魂一入副本就自動復活，條屍唔使你去取。</span></li>' +
    '<li><b>開波前同隊友講好</b><span>邊個帶路；有 Soulstone 嘅放定喺 healer 身上；死咗入唔到就唔好放棄，跑返入口就得。</span></li>' +
    '</ol>' +
    '<p class="src-line">呢頁未有專屬嘅 Spirit Healer 位置同路線地圖。完整做法（有座標、真地圖同路線）見 <a href="gnomeregan.html#wipe">Gnomeregan 第 3 節</a>。「入副本即復活」係 Wowhead Forever 喺 Gnomeregan 攻略寫嘅做法，其他副本嘅 Forever 來源未逐個確認，一般 WoW 規則一樣。Horde 玩家要留意，有啲副本喺 Alliance 地頭，鬼魂跑路途中唔好接受別人 resurrect。</p>';
  /* 插喺「資料缺口／來源／打完之後」之前，搵唔到就放 main 最後 */
  var anchor = null;
  main.querySelectorAll("section").forEach(function (s) {
    if (anchor) return;
    var h = s.querySelector("h2");
    if (h && /資料缺口|來源|打完之後|Sources/.test(h.textContent)) anchor = s;
  });
  if (anchor) anchor.parentNode.insertBefore(sec, anchor); else main.appendChild(sec);
})();

