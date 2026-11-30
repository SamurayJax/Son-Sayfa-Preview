/* Tanıtım sayfası: çizimler, gece yarısı sayacı, sayfa çevirme. JS yoksa içerik zaten açık durur. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('tn-js');

function dugme(yazi, sinif, tikla) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'dugme ' + sinif; b.textContent = yazi;
  b.addEventListener('click', tikla);
  return b;
}

/* Çizimler başka dosyadan gelir; yoksa yerleri boş kalır ve gizlenir */
const cizim = window.SonSayfa && window.SonSayfa.cizim;
if (typeof cizim === 'function') {
  document.querySelectorAll('[data-cizim]').forEach(yer => {
    try {
      const c = cizim(yer.dataset.cizim, yer.dataset.aciklama);
      if (c instanceof Node) yer.append(c);
    } catch (e) { console.warn('Çizim yüklenemedi:', yer.dataset.cizim, e); }
  });
}

/* Gece yarısı: bölüm görününce bir kez son 5 saniye sayılır */
(function () {
  const dk = $('tn-dk'), sn = $('tn-sn'), kitap = $('tn-gecekitap');
  if (!dk || !sn || !kitap || !('IntersectionObserver' in window)) return;
  let sayac = 0;
  function ac() {
    clearInterval(sayac); sayac = 0;
    dk.textContent = '00.00'; sn.textContent = '';
    kitap.classList.remove('tn-kilitli');
  }
  function basla() {
    if (azHareket.matches) return ac();
    clearInterval(sayac);
    let s = 55;
    const goster = () => { dk.textContent = '23.59'; sn.textContent = '.' + s; };
    kitap.classList.add('tn-kilitli'); goster();
    sayac = setInterval(() => { if (++s > 59) ac(); else goster(); }, 1000);
  }
  const gozcu = new IntersectionObserver(g => {
    if (g.some(x => x.isIntersecting)) { gozcu.disconnect(); basla(); }
  }, { threshold: 0.4 });
  gozcu.observe(kitap);
  const oynat = dugme('Geri sayımı yeniden oynat', 'tn-oynat', basla);
  const guncelle = () => { oynat.hidden = azHareket.matches; if (azHareket.matches) ac(); };
  azHareket.addEventListener('change', guncelle); guncelle();
  $('tn-oynat').append(oynat);
  addEventListener('beforeprint', ac);
})();

/* Açık kitap: geniş ekranda iki, dar ekranda tek sayfa */
(function () {
  const kitap = $('tn-kitap'), yer = $('tn-cevir');
  if (!kitap || !yer) return;
  const sayfalar = [...kitap.querySelectorAll('.tn-sayfa')];
  const dar = matchMedia('(max-width: 640px)');
  let i = 0;
  const durum = document.createElement('p'); durum.setAttribute('role', 'status');
  const geri = dugme('Önceki', 'ikincil', () => git(-1));
  const ileri = dugme('Sonraki', 'ikincil', () => git(1));
  function ciz() {
    const adim = dar.matches ? 1 : 2;
    i -= i % adim;
    sayfalar.forEach((s, n) => { s.hidden = n < i || n >= i + adim; });
    durum.textContent = 'Sayfa ' + (adim === 1 ? i + 1 : (i + 1) + '-' + (i + 2)) + ' / ' + sayfalar.length;
    geri.disabled = i === 0; ileri.disabled = i + adim >= sayfalar.length;
  }
  function git(yon) {
    const adim = dar.matches ? 1 : 2;
    i = Math.max(0, Math.min(sayfalar.length - adim, i + yon * adim));
    ciz();
    if (yon > 0 && ileri.disabled) geri.focus();
    if (yon < 0 && geri.disabled) ileri.focus();
  }
  yer.append(geri, durum, ileri);
  dar.addEventListener('change', ciz);
  ciz();
})();
})();
