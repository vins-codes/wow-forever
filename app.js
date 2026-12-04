/* 首頁渲染：所有內容喺 data.json，呢個檔只負責顯示，平時唔使改。
   Section 用 blocks 組成，支援嘅 block type：
   text | callout | subheading | table | steps | list | props | code | links | image | checklist | html(唔建議)
   行內格式：**粗體**、`code`、[字](網址)  */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const inline = (s) =>
    esc(s == null ? "" : s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+)\)/g, (m, t, u) => {
        const ext = /^https?:/.test(u);
        return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + t + "</a>";
      });
  const STATUS = { done: "已點", here: "你喺呢度", upcoming: "未到" };

  function table(b) {
    const cols = b.columns || [];
    const num = new Set(b.numericColumns || []);
    let h = '<div class="table-wrap"><table><thead><tr>';
    cols.forEach((c, i) => (h += "<th" + (num.has(i) ? ' class="num"' : "") + ">" + inline(c) + "</th>"));
    h += "</tr></thead><tbody>";
    (b.rows || []).forEach((r) => {
      const cells = Array.isArray(r) ? r : r.cells;
      const cls = Array.isArray(r) ? "" : r.status || "";
      h += '<tr class="' + esc(cls) + '">';
      cells.forEach((c, i) => {
        let v = inline(c);
        if (b.statusColumn === i && STATUS[c]) v = '<span class="badge ' + c + '">' + STATUS[c] + "</span>";
        h += "<td" + (num.has(i) ? ' class="num"' : "") + ">" + v + "</td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }
  function links(items, numbered) {
    return (
      '<ul class="cards' + (numbered ? " numbered" : "") + '">' +
      items.map((l) => {
        const ext = /^https?:/.test(l.href);
        return '<li><a href="' + esc(l.href) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + "><b>" + inline(l.title) + "</b>" +
          (l.site || l.date || l.note ? "<small>" + esc([l.site, l.date, l.note].filter(Boolean).join(" · ")) + "</small>" : "") + "</a></li>";
      }).join("") + "</ul>"
    );
  }
  function block(b, data) {
    switch (b.type) {
      case "text": return "<p>" + inline(b.text) + "</p>";
      case "subheading": return "<h3" + (b.id ? ' id="' + esc(b.id) + '"' : "") + ">" + inline(b.text) + "</h3>";
      case "callout":
        return '<div class="callout ' + esc(b.tone || "info") + '">' + (b.lead ? '<b class="lead">' + inline(b.lead) + "</b>" : "") + inline(b.text) + "</div>";
      case "table": return table(b);
      case "steps":
        return '<ol class="steps">' + b.items.map((s) => "<li><b>" + inline(s.title) + "</b>" + (s.detail ? "<span>" + inline(s.detail) + "</span>" : "") + "</li>").join("") + "</ol>";
      case "list": return '<ul class="plain">' + b.items.map((i) => "<li>" + inline(i) + "</li>").join("") + "</ul>";
      case "props":
        return '<dl class="props">' + b.items.map((i) => "<dt>" + inline(i.label) + "</dt><dd>" + inline(i.value) + "</dd>").join("") + "</dl>";
      case "code": return "<pre><code>" + esc(b.text) + "</code></pre>";
      case "links": return links(b.items || data[b.source] || [], b.numbered);
      case "image":
        return "<figure><img loading=\"lazy\" src=\"" + esc(b.src) + "\" alt=\"" + esc(b.alt || "") + "\">" + (b.caption ? "<figcaption>" + inline(b.caption) + "</figcaption>" : "") + "</figure>";
      case "html": return b.html; // 只放自己寫嘅內容
      default: return "";
    }
  }
  function render(data) {
    const m = data.meta || {};
    document.title = m.title || document.title;
    document.getElementById("title").textContent = m.title || "";
    document.getElementById("subtitle").innerHTML = inline(m.summary || "") + " <span class=\"badge\">最後更新 " + esc(m.lastUpdated || "") + "</span>";
    const secs = data.sections || [];
    let h = '<nav class="toc" aria-label="目錄"><strong>目錄</strong><ul>' +
      secs.map((s) => '<li class="depth-' + (s.depth || 0) + '"><a href="#' + esc(s.id) + '">' + inline(s.heading) + "</a></li>").join("") + "</ul></nav>";
    if (m.calloutBody) h += '<div class="callout info"><b class="lead">' + inline(m.calloutLead || "") + "</b>" + inline(m.calloutBody) + "</div>";
    secs.forEach((s) => {
      const tag = s.depth ? "h3" : "h2";
      h += "<section><" + tag + ' id="' + esc(s.id) + '">' + inline(s.heading) + "</" + tag + ">" + (s.blocks || []).map((b) => block(b, data)).join("") + "</section>";
    });
    document.getElementById("app").innerHTML = h;
    document.getElementById("footer").innerHTML = inline(m.footer || "") + " 最後更新 " + esc(m.lastUpdated || "") + "。";
  }
  fetch("data.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch((e) => {
      const el = document.getElementById("app");
      el.innerHTML = '<p id="error">載入 data.json 失敗（' + esc(e.message) + '）。如果係喺本機直接開 index.html，請用 <code>python3 -m http.server</code> 開。</p>';
    });
})();
