/* Ürün pencereleri: karta basınca adres #urun olur ve o ürünün penceresi açılır.
   Böylece telefondaki geri tuşu pencereyi kapatır, ürün bağlantısı da doğrudan paylaşılabilir. */
(function () {
  if (!window.HTMLDialogElement) { document.querySelectorAll('dialog.urun').forEach(function (d) { d.setAttribute('open', ''); }); return; }
  var icerden = false;   // pencereye sayfadaki karttan mı gelindi
  function hedef() { try { var d = document.getElementById(decodeURIComponent(location.hash.slice(1))); return d && d.matches('dialog.urun') ? d : null; } catch (e) { return null; } }
  function esitle() {
    var h = hedef();
    document.querySelectorAll('dialog.urun[open]').forEach(function (d) { if (d !== h) d.close(); });
    if (h && !h.open) { h.showModal(); h.scrollTop = 0; }
    document.documentElement.style.overflow = h ? 'hidden' : '';
    if (!h) icerden = false;
  }
  function kapat() { if (icerden) history.back(); else { history.replaceState(null, '', location.pathname + location.search); esitle(); } }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && document.querySelector('dialog.urun' + a.getAttribute('href'))) { if (location.hash !== a.getAttribute('href')) icerden = true; return; }
    if (e.target.closest('.kapat') || e.target.matches('dialog.urun')) kapat();
  });
  document.querySelectorAll('dialog.urun').forEach(function (d) { d.addEventListener('cancel', function (e) { e.preventDefault(); kapat(); }); });
  addEventListener('hashchange', esitle);
  esitle();
})();
