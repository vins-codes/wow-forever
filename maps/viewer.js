/* 地圖 pan/zoom viewer（純原生，無外部 library）：滾輪／雙指縮放、拖動、按鈕、全螢幕 */
(function () {
  'use strict';
  var MAXZ = 12;
  function Viewer(root) {
    var stage = root.querySelector('.stage');
    var s = 1, tx = 0, ty = 0, W, H;
    var pts = new Map(), last = null, pinch = null, moved = 0;
    function size() { var r = root.getBoundingClientRect(); W = r.width; H = r.height; }
    function clamp() {
      if (s < 1) s = 1; if (s > MAXZ) s = MAXZ;
      var minx = W - W * s, miny = H - H * s;
      if (tx > 0) tx = 0; if (ty > 0) ty = 0;
      if (tx < minx) tx = minx; if (ty < miny) ty = miny;
    }
    function apply() { clamp(); stage.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')'; }
    function zoomAt(f, cx, cy) {
      var ns = Math.min(MAXZ, Math.max(1, s * f)); f = ns / s;
      tx = cx - (cx - tx) * f; ty = cy - (cy - ty) * f; s = ns; apply();
    }
    function pos(e) { var r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    root.addEventListener('wheel', function (e) {
      e.preventDefault(); size(); var p = pos(e);
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), p[0], p[1]);
    }, { passive: false });
    root.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.ctl')) return;
      size(); root.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); moved = 0;
      if (pts.size === 2) { var a = Array.from(pts.values()); pinch = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) }; }
      root.classList.add('drag');
    });
    root.addEventListener('pointermove', function (e) {
      if (!pts.has(e.pointerId)) return;
      var p = pos(e), o = pts.get(e.pointerId);
      if (pts.size === 1) { tx += p[0] - o[0]; ty += p[1] - o[1]; moved += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]); apply(); }
      pts.set(e.pointerId, p);
      if (pts.size === 2 && pinch) {
        var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        zoomAt(d / pinch.d, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); pinch.d = d;
      }
    });
    function up(e) { pts.delete(e.pointerId); pinch = null; if (!pts.size) root.classList.remove('drag'); }
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    root.addEventListener('dblclick', function (e) { size(); var p = pos(e); zoomAt(2, p[0], p[1]); });
    root.addEventListener('keydown', function (e) {
      size(); var k = e.key, st = 60;
      if (k === '+' || k === '=') zoomAt(1.4, W / 2, H / 2);
      else if (k === '-') zoomAt(1 / 1.4, W / 2, H / 2);
      else if (k === 'ArrowLeft') { tx += st; apply(); } else if (k === 'ArrowRight') { tx -= st; apply(); }
      else if (k === 'ArrowUp') { ty += st; apply(); } else if (k === 'ArrowDown') { ty -= st; apply(); }
      else if (k === '0') { s = 1; tx = ty = 0; apply(); } else return;
      e.preventDefault();
    });
    root.querySelector('.ctl').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; size();
      var z = b.getAttribute('data-z');
      if (z === 'in') zoomAt(1.5, W / 2, H / 2);
      else if (z === 'out') zoomAt(1 / 1.5, W / 2, H / 2);
      else if (z === 'reset') { s = 1; tx = ty = 0; apply(); }
      else if (z === 'full') { root.classList.toggle('full'); document.body.style.overflow = root.classList.contains('full') ? 'hidden' : ''; size(); s = 1; tx = ty = 0; apply(); }
    });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('full')) { root.classList.remove('full'); document.body.style.overflow = ''; size(); apply(); } });
    window.addEventListener('resize', function () { size(); apply(); });
    size(); apply();
  }
  var views = document.querySelectorAll('.viewer'), inst = [];
  views.forEach(function (v) { inst.push(Viewer(v)); });
  var tabs = document.querySelectorAll('.tab');
  function show(k) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-t') === k ? 'true' : 'false'); });
    document.querySelectorAll('.mapview').forEach(function (p) { p.hidden = p.id !== 'v-' + k; });
    window.dispatchEvent(new Event('resize'));
    try { history.replaceState(null, '', '#' + k); } catch (e) {}
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-t')); }); });
  var h = (location.hash || '').slice(1);
  if (h && document.getElementById('v-' + h)) show(h);
})();
