/* Son Sayfa öğrenci ekranları: giris, anasayfa, yaz, gonderilerim, bitti. */
(function () {
'use strict';
const S = window.SonSayfa;
const { depo, el, tarih, kalan, bildir, ekran, git, yenile } = S;
const SINIR = 320;

/* ---------- ortak yardımcılar ---------- */
const ben = () => depo.ogrenci(depo.durum.ben);
const gunu = t => tarih(t, { day: 'numeric', month: 'long', year: 'numeric' });
const iki = n => String(n).padStart(2, '0');
// Geri tuşunda takılmamak için yönlendirme geçmişe yazılmaz.
const yonlendir = h => { location.replace('#/' + h); return null; };
const cizimler = () => Array.isArray(S.CIZIMLER) ? S.CIZIMLER : [];
const cizimAdi = id => (cizimler().find(c => c.id === id) || {}).ad || '';
function cizim(id, aciklama) {
  if (!id || typeof S.cizim !== 'function') return null;
  try { return S.cizim(id, aciklama) || null; } catch (e) { console.error(e); return null; }
}
function fotograf(id) {
  const c = cizim(id, 'Örnek fotoğraf: ' + cizimAdi(id));
  return c && el('div', { class: 'og-foto' }, c);
}
const SVG = 'http://www.w3.org/2000/svg';
function tik() {
  const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: '22', height: '22', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) s.setAttribute(k, v);
  p.setAttribute('d', 'M4 13l5 5L20 6'); s.append(p); return s;
}
/* Aşama değişirse bir kez degisince() çağrılır. Durdurma işlevi döndürür. */
function nobet(degisince, herTur) {
  const ilk = depo.asama();
  const z = setInterval(() => {
    const a = depo.asama();
    if (a !== ilk) { clearInterval(z); degisince(a); } else if (herTur) herTur();
  }, 250);
  return () => clearInterval(z);
}
function ekraniTazele() {
  yenile();
  const k = document.getElementById('ekran'); if (k) k.focus({ preventScroll: true });
}
const imza = k => el('p', { class: 'og-imza' }, el('strong', {}, k.ad), ', ' + k.sinif);
const yazilanlar = () => new Set(depo.durum.gonderiler.map(g => g.kime));

/* Yarım kalan yazılar yalnız bellekte durur. Demo sıfırlanınca depo.durum değişir, taslaklar da düşer. */
const taslakDefteri = new WeakMap();
function taslaklar() {
  let t = taslakDefteri.get(depo.durum);
  if (!t) taslakDefteri.set(depo.durum, t = { son: '', sinif: ben().sinif, m: new Map() });
  return t;
}
const dolu = s => !!s && (s.metin.trim() !== '' || !!s.cizim);

/* ---------- giris ---------- */
ekran('giris', {
  rol: 'ogrenci', baslik: 'Giriş',
  ciz(kok) {
    if (depo.asama() === 'bitti') return yonlendir('bitti');
    const alan = el('div', { class: 'og-kap-etiket' });
    kok.append(el('section', { class: 'og-kap' }, alan));

    function adim1(odakla) {
      const kod = el('input', { id: 'og-kod', value: 'demo', readOnly: true, autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'og-kod-not' });
      alan.replaceChildren(el('form', { class: 'og-giris', onsubmit: e => { e.preventDefault(); adim2(); } },
        el('h1', {}, 'Son Sayfa'),
        el('p', {}, 'Sınıf arkadaşlarına yaz. Hepsi aynı gece açılsın.'),
        el('div', { class: 'og-satir' }, el('label', { for: 'og-kod' }, 'Giriş kodu'), kod),
        el('p', { class: 'kucuk soluk', id: 'og-kod-not' }, 'Kod bu demo için hazır yazıldı. Gerçek kullanımda kodu öğretmenin verir.'),
        el('button', { class: 'dugme', type: 'submit' }, 'Kodla devam et')));
      if (odakla) kod.focus();
    }
    function adim2() {
      const bas = el('h1', { tabindex: '-1' }, 'Yeni parola belirle');
      const sahte = (id, ad) => el('div', { class: 'og-satir' }, el('label', { for: id }, ad),
        el('input', { id, value: '••••••••', disabled: true, autocomplete: 'off' }));
      alan.replaceChildren(el('form', { class: 'og-giris', onsubmit: e => { e.preventDefault(); depo.girisYap(); git('anasayfa'); } },
        bas,
        el('p', {}, 'İlk girişte kodun yerine yalnız senin bildiğin bir parola geçer.'),
        sahte('og-p1', 'Yeni parola'), sahte('og-p2', 'Yeni parola, tekrar'),
        el('p', { class: 'og-uyari' }, 'Bu bir demo. Alanlar kapalı: buraya gerçek parolanı yazma, demoda parola gerekmez.'),
        el('div', { class: 'og-dugmeler' },
          el('button', { class: 'dugme', type: 'submit' }, 'Demoya gir'),
          el('button', { class: 'dugme ikincil', type: 'button', onclick: () => adim1(true) }, 'Koda dön'))));
      bas.focus();
    }
    adim1(false);
    return null;
  }
});

/* ---------- anasayfa ---------- */
ekran('anasayfa', {
  rol: 'ogrenci', baslik: 'Ana sayfa', menu: true,
  ciz(kok) {
    const a = depo.asama();
    return a === 'bitti' ? yonlendir('bitti') : a === 'acik' ? anaAcik(kok) : anaKapali(kok);
  }
});

function anaKapali(kok) {
  const b = ben(), yazilan = yazilanlar();
  const eksik = depo.OGRENCILER.filter(o => o.sinif === b.sinif && o.id !== b.id && !yazilan.has(o.id));
  const sayilar = [['gun', 'gün'], ['saat', 'saat'], ['dakika', 'dakika'], ['saniye', 'saniye']].map(([k, ad]) => {
    const sayi = el('span', { class: 'og-sayi' });
    return { k, sayi, kutu: el('div', {}, sayi, ' ', el('span', { class: 'og-birim' }, ad)) };
  });
  const sayac = () => {
    const k = kalan(depo.ACILIS - depo.simdi());
    sayilar.forEach(x => { const m = x.k === 'gun' ? String(k.gun) : iki(k[x.k]); if (x.sayi.textContent !== m) x.sayi.textContent = m; });
  };
  sayac();
  kok.append(
    el('section', { class: 'og-gerisayim', 'aria-labelledby': 'og-gs' },
      el('div', { class: 'og-gs-etiket' },
        el('h1', { id: 'og-gs' }, 'Kitabın açılmasına kalan'),
        el('div', { class: 'og-sayac', role: 'timer', 'aria-labelledby': 'og-gs' }, sayilar.map(x => x.kutu)),
        el('p', {}, gunu(depo.ACILIS) + ', saat 00.00. O ana kadar kitabına sen de bakamazsın.'))),
    el('section', { class: 'og-liste defter', 'aria-labelledby': 'og-ls' },
      el('h2', { id: 'og-ls' }, yazilan.size
        ? ['Şu ana kadar ', el('mark', { class: 'og-fosfor' }, yazilan.size + ' kişiye'), ' yazdın']
        : 'Henüz kimseye yazmadın'),
      el('p', { class: 'og-liste-alt' }, eksik.length
        ? b.sinif + ' sınıfından ' + eksik.length + ' kişiye henüz yazmadın:'
        : b.sinif + ' sınıfındaki herkese yazdın. Sırada başka sınıflar var.'),
      eksik.length ? el('ul', {}, eksik.map(o => el('li', {}, el('span', {}, o.ad),
        el('a', { class: 'dugme ikincil', href: '#/yaz/' + o.id, 'aria-label': 'Yaz: ' + o.ad }, 'Yaz')))) : null,
      el('div', { class: 'og-dugmeler' },
        el('a', { class: 'dugme', href: '#/yaz' }, 'Hatıra yaz'),
        yazilan.size ? el('a', { class: 'dugme ikincil', href: '#/gonderilerim' }, 'Yazdıklarıma bak') : null)));
  return nobet(x => x === 'acik' ? git('acilis') : yonlendir('bitti'), sayac);
}

function anaAcik(kok) {
  const b = ben();
  const sure = el('mark', { class: 'og-fosfor' }), uyari = el('div', { class: 'og-sonuyari', role: 'status' });
  let seviye = null;
  const guncelle = () => {
    const ms = depo.BITIS - depo.simdi(), k = kalan(ms);
    const m = k.gun ? k.gun + ' gün ' + k.saat + ' saat' : k.saat || k.dakika ? k.saat + ' saat ' + k.dakika + ' dakika' : k.saniye + ' saniye';
    if (sure.textContent !== m) sure.textContent = m;
    const y = ms <= depo.GUN ? 1 : ms <= 7 * depo.GUN ? 7 : 0;
    if (y === seviye) return;
    seviye = y; uyari.hidden = !y;
    uyari.replaceChildren(...(y ? [
      el('strong', {}, y === 1 ? 'Son 24 saat.' : 'Son 7 gün.'),
      ' ' + (y === 1 ? 'Kitabını PDF olarak indirmediysen şimdi indir. Süre dolunca geri getirilemez.'
        : 'Kitabını kapanmadan PDF olarak indir. Kapandıktan sonra buradan ulaşamazsın.')] : []));
  };
  guncelle();
  kok.append(
    el('div', { class: 'og-davet' },
      el('a', { class: 'og-kitap', href: '#/kitap', 'aria-label': 'Kitabımı aç' },
        el('span', { class: 'og-kitap-etiket' }, el('strong', {}, b.ad), el('span', {}, b.sinif), el('span', {}, depo.durum.donem.ad))),
      el('section', { 'aria-labelledby': 'og-acildi' },
        uyari,
        el('h1', { id: 'og-acildi' }, 'Kitabın açıldı'),
        el('p', {}, 'Arkadaşlarının sana yazdıklarını artık okuyabilirsin. Acele etme, sayfaları tek tek çevir.'),
        el('p', {}, 'Kitabın kapanmasına ', sure, ' var. Kapanış: ' + gunu(depo.BITIS) + ', saat 00.00.'),
        el('div', { class: 'og-dugmeler' }, el('a', { class: 'dugme', href: '#/kitap' }, 'Kitabımı aç'),
          el('a', { class: 'dugme ikincil', href: '#/gonderilerim' }, 'Yazdıklarıma bak')))),
    el('aside', { class: 'og-hatirlatma kareli', 'aria-labelledby': 'og-pdf' },
      el('h2', { id: 'og-pdf' }, 'PDF sende kalır'),
      el('p', {}, 'Süre dolunca mesajlar ve fotoğraflar imha edilir. Saklamak istiyorsan kitabını açıp PDF indir. İndirdiğin dosyada arkadaşlarının yazıları ve fotoğrafları var: onlara sormadan paylaşma.')));
  return nobet(() => yonlendir('bitti'), guncelle);
}

/* ---------- yaz ---------- */
ekran('yaz', {
  rol: 'ogrenci', baslik: 'Hatıra yaz', menu: true,
  ciz(kok, param) {
    const a = depo.asama();
    if (a === 'bitti') return yonlendir('bitti');
    if (a === 'acik') return yazKapali(kok);
    return yazForm(kok, param || []);
  }
});

function yazKapali(kok) {
  const yarim = [...taslaklar().m].map(([k, s]) => {
    const duzen = k.startsWith('d:');
    const g = duzen ? depo.durum.gonderiler.find(x => 'd:' + x.id === k) : null;
    if (!s.metin.trim() || (duzen && (!g || g.metin === s.metin.trim()))) return null;
    const kisi = depo.ogrenci(g ? g.kime : k);
    return el('li', {}, el('p', { class: 'kucuk soluk' }, (duzen ? 'Kaydedilmemiş düzenleme' : 'Gönderilmemiş yazı') + (kisi ? ': ' + kisi.ad : '')),
      el('p', { class: 'og-elyazi' }, s.metin));
  }).filter(Boolean);
  kok.append(el('section', { class: 'og-durak defter' },
    el('h1', {}, 'Yazma zamanı bitti'),
    el('p', {}, 'Kitaplar açıldı, artık yeni not gönderilemez ve gönderilenler değiştirilemez.'),
    yarim.length ? [el('h2', {}, 'Yarım kalanlar'), el('p', {}, 'Bunlar gönderilmedi. Sayfayı kapatınca kaybolur.'), el('ul', { class: 'og-yarim' }, yarim)] : null,
    el('div', { class: 'og-dugmeler' },
      el('a', { class: 'dugme', href: '#/kitap' }, 'Kitabımı aç'),
      el('a', { class: 'dugme ikincil', href: '#/gonderilerim' }, 'Yazdıklarıma bak'))));
  return nobet(() => yonlendir('bitti'));
}

function yazForm(kok, param) {
  const t = taslaklar(), b = ben();
  const digerleri = depo.OGRENCILER.filter(o => o.id !== b.id);
  const duzenlenen = param[0] === 'duzenle' ? depo.durum.gonderiler.find(g => g.id === param[1]) : null;
  if (param[0] === 'duzenle' && !duzenlenen) { bildir('Düzenlenecek not bulunamadı.'); return yonlendir('gonderilerim'); }

  let anahtar; // '' kişi seçilmedi, öğrenci id'si, ya da 'd:' + gönderi id'si
  if (duzenlenen) anahtar = 'd:' + duzenlenen.id;
  else if (param[0]) {
    const o = digerleri.find(x => x.id === param[0]);
    if (!o) bildir('Bu kişiye yazılamıyor. Listeden birini seç.');
    anahtar = o ? o.id : '';
  } else anahtar = t.son;
  let s = t.m.get(anahtar) || (duzenlenen ? { metin: duzenlenen.metin, cizim: duzenlenen.cizim } : { metin: '', cizim: null });
  t.m.set(anahtar, s);
  if (!duzenlenen) {
    t.son = anahtar;
    const o = depo.ogrenci(anahtar); if (o) t.sinif = o.sinif;
  }
  const alici = () => depo.ogrenci(duzenlenen ? duzenlenen.kime : anahtar);

  /* alanlar */
  const sinifSec = el('select', { id: 'og-sinif' }, depo.SINIFLAR.filter(x => digerleri.some(o => o.sinif === x)).map(x => el('option', { value: x }, x)));
  const kisiSec = el('select', { id: 'og-kisi', 'aria-describedby': 'og-kisi-hata og-kisi-not' });
  const kisiHata = el('p', { class: 'og-hata', id: 'og-kisi-hata' }), kisiNot = el('p', { class: 'kucuk soluk og-kisi-not', id: 'og-kisi-not' });
  const metin = el('textarea', { id: 'og-metin', class: 'og-yazi', maxLength: SINIR, rows: 6, spellcheck: 'true', placeholder: 'Aklına ilk gelen anıyla başla', 'aria-describedby': 'og-metin-hata og-sayac' });
  const metinHata = el('p', { class: 'og-hata', id: 'og-metin-hata' });
  const sayac = el('p', { class: 'og-harf', id: 'og-sayac' }), sayacSes = el('span', { class: 'sr', role: 'status' });
  const onayHata = el('p', { class: 'og-hata', id: 'og-onay-hata' });
  const onay = el('input', { type: 'checkbox', id: 'og-onay', 'aria-describedby': 'og-onay-hata', onchange: () => { if (onay.checked) hata(onay, onayHata, ''); } });
  const sayfaKime = el('p', { class: 'og-kime' });
  const ekliFoto = el('div', { class: 'og-ekli' });

  function hata(alan, yer, m) {
    yer.textContent = m;
    if (m) alan.setAttribute('aria-invalid', 'true'); else alan.removeAttribute('aria-invalid');
  }
  function boyla() {
    metin.style.height = 'auto';
    metin.style.height = metin.scrollHeight + 'px';
  }
  let sonEsik = null;
  function say(sesli) {
    const n = metin.value.length, k = SINIR - n;
    sayac.textContent = n + ' / ' + SINIR;
    sayac.classList.toggle('og-dolu', k <= 20);
    const esik = k <= 0 ? 0 : k <= 20 ? 20 : k <= 50 ? 50 : null;
    if (sesli && esik !== sonEsik) sayacSes.textContent = esik === null ? '' : k <= 0 ? 'Sayfa doldu.' : k + ' karakter kaldı.';
    sonEsik = esik;
  }
  const radyolar = [];
  function fotoGoster() {
    const f = fotograf(s.cizim);
    ekliFoto.replaceChildren(...(f ? [f] : []));
    ekliFoto.hidden = !f;
    radyolar.forEach(r => { r.checked = r.value === (s.cizim || ''); });
  }
  function kisileriDoldur() {
    sinifSec.value = t.sinif;
    kisiSec.replaceChildren(el('option', { value: '' }, 'Kişi seç'),
      ...digerleri.filter(o => o.sinif === t.sinif).map(o => el('option', { value: o.id }, o.ad)));
    kisiSec.value = anahtar;
  }
  function kisiYaz() {
    const o = alici();
    sayfaKime.textContent = o ? 'Kime: ' + o.ad + ', ' + o.sinif : 'Kime yazacağını henüz seçmedin';
    const onceki = !duzenlenen && o ? depo.durum.gonderiler.find(g => g.kime === o.id) : null;
    kisiNot.replaceChildren(...(onceki ? ['Bu kişiye daha önce yazdın. ', el('a', { href: '#/yaz/duzenle/' + onceki.id }, 'O notu düzenle'), ' ya da yeni bir not yaz.'] : []));
    kisiNot.hidden = !onceki;
  }
  function kisiDegis(y) {
    if (y === anahtar) return;
    const hedef = t.m.get(y);
    if (!dolu(s)) { t.m.delete(anahtar); s = hedef || { metin: '', cizim: null }; }
    else if (anahtar && y) s = hedef || { metin: '', cizim: null }; // önceki kişinin taslağı kendi kaydında kalır
    else if (anahtar && !y) s = { metin: '', cizim: null }; // sınıf değişti, kişi henüz seçilmedi
    else if (dolu(hedef)) { s = hedef; bildir('Yarım kalan yazın açıldı. Önceki yazın da duruyor.'); }
    else t.m.delete(anahtar); // yazılan metin yeni kişiyle birlikte taşınır
    anahtar = t.son = y; t.m.set(y, s);
    onay.checked = false;
    if (metin.value !== s.metin) { metin.value = s.metin; boyla(); say(false); }
    fotoGoster(); kisiYaz();
    if (y) hata(kisiSec, kisiHata, '');
  }
  sinifSec.addEventListener('change', () => { t.sinif = sinifSec.value; kisiDegis(''); kisileriDoldur(); });
  kisiSec.addEventListener('change', () => kisiDegis(kisiSec.value));
  metin.addEventListener('input', () => {
    s.metin = metin.value; boyla(); say(true);
    if (s.metin.trim()) hata(metin, metinHata, '');
  });

  const secenek = (id, ad, resim) => {
    const r = el('input', { type: 'radio', name: 'og-foto', value: id, class: 'sr', onchange: () => { s.cizim = id || null; fotoGoster(); } });
    radyolar.push(r);
    return el('label', { class: 'og-secenek' }, r, el('span', { class: 'og-secenek-ic' },
      el('span', { class: 'og-kucukresim', 'aria-hidden': 'true' }, resim), el('span', {}, ad)));
  };
  const varMi = cizimler().length > 0;
  const fotoAlani = el('fieldset', { class: 'og-fotolar' }, el('legend', {}, 'Örnek fotoğraf (isteğe bağlı)'),
    el('p', { class: 'kucuk soluk' }, varMi
      ? 'Demoda gerçek fotoğraf yüklenmez, onun yerine bir çizim seçersin. Gerçek kullanımda fotoğraftaki kişilerden izin al.' : 'Örnek fotoğraflar şu an yüklenemedi. Notunu fotoğrafsız gönderebilirsin.'),
    varMi ? el('div', { class: 'og-secenekler' }, secenek('', 'Fotoğrafsız', null),
      cizimler().map(c => secenek(c.id, c.ad, cizim(c.id, '')))) : null);

  /* önizleme */
  const pencere = el('dialog', { class: 'og-onizleme', 'aria-labelledby': 'og-on' });
  function onizle() {
    if (!s.metin.trim()) { hata(metin, metinHata, 'Önizlemek için önce bir şeyler yaz.'); metin.focus(); return; }
    const o = alici();
    pencere.replaceChildren(
      el('h2', { id: 'og-on' }, o ? o.ad + ' bunu böyle görecek' : 'Kitapta böyle görünecek'),
      el('div', { class: 'og-sayfa-on' }, fotograf(s.cizim), el('p', { class: 'og-elyazi' }, s.metin.trim()), imza(b)),
      el('p', { class: 'kucuk soluk' }, 'Bu sayfa ' + gunu(depo.ACILIS) + ', saat 00.00\'a kadar açılmaz.'),
      el('button', { class: 'dugme', type: 'button', onclick: () => pencere.close() }, 'Yazmaya dön'));
    pencere.showModal();
  }
  function gonder(e) {
    e.preventDefault();
    const m = s.metin.trim(), o = alici();
    hata(kisiSec, kisiHata, o ? '' : 'Kime yazdığını seç.');
    hata(metin, metinHata, m ? '' : 'Sayfa boş. Bir şeyler yaz.');
    hata(onay, onayHata, onay.checked ? '' : 'Göndermek için bunu onayla.');
    const ilkHata = !o ? kisiSec : !m ? metin : !onay.checked ? onay : null;
    if (ilkHata) { ilkHata.focus(); return; }
    const oldu = duzenlenen ? depo.gonderiDuzenle(duzenlenen.id, m, s.cizim) : depo.gonder(o.id, m, s.cizim);
    if (!oldu) { bildir('Gönderim kapandı, bu not kaydedilmedi.'); ekraniTazele(); return; }
    t.m.delete(anahtar);
    if (!duzenlenen) t.son = '';
    s = { metin: '', cizim: null };
    bildir(duzenlenen ? 'Değişiklik kaydedildi.' : o.ad + ' için yazdığın not kitaba kondu.');
    git('gonderilerim');
  }

  kok.append(
    el('form', { class: 'og-yaz', novalidate: true, onsubmit: gonder },
      el('header', { class: 'og-yaz-bas' }, el('h1', {}, duzenlenen ? 'Notunu düzenle' : 'Hatıra yaz'),
        duzenlenen ? null : el('div', { class: 'og-secimler' },
          el('div', { class: 'alan' }, el('label', { for: 'og-sinif' }, 'Sınıf'), sinifSec),
          el('div', { class: 'alan' }, el('label', { for: 'og-kisi' }, 'Kişi'), kisiSec, kisiHata, kisiNot))),
      el('div', { class: 'og-sayfa' },
        sayfaKime,
        el('label', { class: 'sr', for: 'og-metin' }, 'Notun'), metin,
        el('div', { class: 'og-sayfa-alt' }, imza(b), sayac, sayacSes),
        metinHata, ekliFoto),
      el('div', { class: 'og-yan' },
        fotoAlani,
        el('div', { class: 'og-onay' }, el('label', { for: 'og-onay' }, onay,
          el('span', {}, 'Adımın ve sınıfımın notun altında görüneceğini biliyorum. Yazdıklarımdan ve eklediğim fotoğraftan ben sorumluyum.')), onayHata),
        el('div', { class: 'og-dugmeler' },
          el('button', { class: 'dugme', type: 'submit' }, duzenlenen ? 'Değişikliği kaydet' : 'Notu gönder'),
          el('button', { class: 'dugme ikincil', type: 'button', onclick: onizle }, 'Önizle'),
          duzenlenen ? el('button', { class: 'dugme ikincil', type: 'button', onclick: () => { t.m.delete(anahtar); git('gonderilerim'); } }, 'Vazgeç') : null),
        el('p', { class: 'kucuk soluk' }, 'Açılışa kadar notunu düzenleyebilir ya da silebilirsin.'))),
    pencere);

  kisileriDoldur(); kisiYaz();
  metin.value = s.metin; fotoGoster(); say(false); boyla();
  window.addEventListener('resize', boyla);
  const dur = nobet(() => { bildir('Gece yarısı oldu, yazma zamanı bitti.'); ekraniTazele(); });
  return () => {
    dur(); window.removeEventListener('resize', boyla);
    if (pencere.open) pencere.close();
    if (!dolu(s) && t.m.get(anahtar) === s) t.m.delete(anahtar);
  };
}

/* ---------- gonderilerim ---------- */
ekran('gonderilerim', {
  rol: 'ogrenci', baslik: 'Yazdıklarım', menu: true,
  ciz(kok) {
    const a = depo.asama();
    if (a === 'bitti') return yonlendir('bitti');
    const acik = a === 'kapali';
    const bas = el('h1', { tabindex: '-1' }, 'Yazdıklarım'), aciklama = el('p'), yer = el('div');
    const pencere = el('dialog', { 'aria-labelledby': 'og-sil' });
    kok.append(bas, aciklama, yer, pencere);

    function silSor(g, k) {
      pencere.replaceChildren(
        el('h2', { id: 'og-sil' }, 'Bu not silinsin mi?'),
        el('p', {}, k.ad + ' için yazdığın not kitaptan çıkar. Geri alınamaz.'),
        el('div', { class: 'og-dugmeler' },
          el('button', { class: 'dugme ikincil', type: 'button', onclick: () => pencere.close() }, 'Vazgeç'),
          el('button', { class: 'dugme tehlike', type: 'button', onclick: () => {
            pencere.close();
            if (!depo.gonderiSil(g.id)) { bildir('Kitaplar açıldı, not silinemedi.'); ekraniTazele(); return; }
            taslaklar().m.delete('d:' + g.id);
            bildir('Not silindi.'); listele(); bas.focus();
          } }, 'Notu sil')));
      pencere.showModal();
    }
    function listele() {
      const liste = [...depo.durum.gonderiler].reverse();
      aciklama.hidden = !liste.length;
      aciklama.textContent = acik
        ? 'Kitaplar açılana kadar düzenleyebilir ya da silebilirsin.'
        : 'Kitaplar açıldı. Notların artık yerinde, değiştirilemez.';
      if (!liste.length) {
        yer.replaceChildren(el('div', { class: 'og-durak defter' },
          el('h2', {}, acik ? 'Bu sayfa daha boş' : 'Kimseye not yazmadın'),
          el('p', {}, acik ? 'Bir arkadaşına yazdığında notun burada durur.' : 'Yazma zamanı kitaplar açılınca bitti.'),
          acik ? el('a', { class: 'dugme', href: '#/yaz' }, 'İlk notunu yaz') : el('a', { class: 'dugme', href: '#/kitap' }, 'Kitabımı aç')));
        return;
      }
      yer.replaceChildren(el('ul', { class: 'og-notlar' }, liste.map((g, n) => {
        const k = depo.ogrenci(g.kime);
        return el('li', { class: 'og-not ' + (n % 2 ? 'kareli' : 'defter') },
          el('h2', {}, k.ad, el('span', { class: 'soluk' }, ' ' + k.sinif)),
          fotograf(g.cizim),
          el('p', { class: 'og-elyazi' }, g.metin),
          acik ? el('div', { class: 'og-dugmeler' },
            el('a', { class: 'dugme ikincil', href: '#/yaz/duzenle/' + g.id, 'aria-label': 'Düzenle: ' + k.ad }, 'Düzenle'),
            el('button', { class: 'dugme ikincil og-sil', type: 'button', 'aria-label': 'Sil: ' + k.ad, onclick: () => silSor(g, k) }, 'Sil'))
            : el('p', { class: 'og-yerinde' }, tik(), 'Kitabına girdi'));
      })));
    }
    listele();
    const dur = nobet(() => ekraniTazele());
    return () => { dur(); if (pencere.open) pencere.close(); };
  }
});

/* ---------- bitti ---------- */
ekran('bitti', {
  rol: 'ogrenci', baslik: 'Süre doldu', gece: () => true,
  ciz(kok) {
    if (depo.asama() !== 'bitti') return yonlendir('anasayfa');
    taslakDefteri.delete(depo.durum);
    kok.append(el('section', { class: 'og-son' },
      el('div', { class: 'og-son-kagit defter' },
        el('h1', {}, 'Son sayfa kapandı'),
        el('p', {}, '30 gün doldu. Erişim kapandı. Mesajların, fotoğrafların ve öğrenci hesaplarının imhası başladı. Buradan geri getirilemez.'),
        el('p', {}, 'İndirdiğin PDF sende kalır. O kopya okulun sunucusunda değil, yalnız senin cihazında.'),
        el('p', { class: 'kucuk soluk' }, 'Yedekler kendi takvimiyle silinir. İncelenen bir şikâyet varsa kaydı, okulun belirlediği süre boyunca yalnız yetkililerde kalabilir.'),
        el('a', { class: 'dugme ikincil', href: 'index.html' }, 'Tanıtım sayfasına dön'))));
    return null;
  }
});
})();
