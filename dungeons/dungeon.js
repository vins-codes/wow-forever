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
