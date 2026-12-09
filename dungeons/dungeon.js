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
