/* Son Sayfa ön yüz çekirdeği: sahte veri, benzetilmiş saat, yönlendirme. Ağ ve kalıcı kayıt yok. */
(function () {
'use strict';
const SAAT = 3600e3, GUN = 24 * SAAT;
const ACILIS = Date.parse('2027-06-12T00:00:00+03:00'), BITIS = ACILIS + 30 * GUN;
const SAHNELER = [
  { id: 'topla', ad: 'Açılışa 12 gün var', an: ACILIS - 12 * GUN + 3 * SAAT },
  { id: 'sondakika', ad: 'Gece yarısına 10 saniye', an: ACILIS - 10e3 },
  { id: 'acik1', ad: 'Açıldı: 1. gün', an: ACILIS + 10 * SAAT },
  { id: 'acik23', ad: 'Son 7 gün uyarısı', an: BITIS - 7 * GUN },
  { id: 'acik29', ad: 'Son 24 saat uyarısı', an: BITIS - 24 * SAAT },
  { id: 'bitti', ad: '30 gün doldu', an: BITIS + SAAT }
];
const SINIFLAR = ['12-A', '12-B', '12-C', '12-D'];
const OGRENCILER = [
  ['o1', 'Mira Solmaz', '12-A'], ['o2', 'Deniz Kaya', '12-A'], ['o3', 'Arda Tunalı', '12-A'], ['o4', 'Zeynep Akın', '12-A'],
  ['o5', 'Ece Yıldız', '12-B'], ['o6', 'Kerem Doğu', '12-B'], ['o7', 'Nil Ersoy', '12-B'], ['o8', 'Baran Uçar', '12-C'],
  ['o9', 'İpek Şen', '12-C'], ['o10', 'Çınar Öztürk', '12-C'], ['o11', 'Lara Güneş', '12-D'], ['o12', 'Efe Ağaoğlu', '12-D']
].map(([id, ad, sinif], n) => ({ id, ad, sinif, katildi: n !== 2 && n !== 8, kod: 'ÖRNEK-' + (1001 + n) }));

function ilk() {
  return {
    ben: 'o1', rol: 'ogrenci', sahne: 'topla', giris: false,
    // Mira'ya gelenler
    kitap: [
      { id: 'k1', kimden: 'o2', metin: 'Mira, ilk gün yanlış sınıfa girip benim yanıma oturmuştun. İyi ki yanlış girmişsin.', cizim: 'tahta' },
      { id: 'k2', kimden: 'o5', metin: 'Kantin sırasında kurduğumuz planların hiçbiri tutmadı ama hepsi çok eğlenceliydi. Üniversitede de bana tost ısmarlayacaksın, unutma!', cizim: 'kantin' },
      { id: 'k3', kimden: 'o8', metin: 'Gezide otobüsü senin yüzünden kaçırıyorduk. Hâlâ gülüyorum.', cizim: 'gezi' },
      { id: 'k4', kimden: 'o4', metin: 'Sınavdan önce bana verdiğin kalem hâlâ bende. Geri vermeyi düşünmüyorum, uğurlu çıktı. Yolun açık olsun.', cizim: null },
      { id: 'k5', kimden: 'o10', metin: 'Basket maçında tribünden en yüksek sesle bağıran sendin. Kaybettik ama sesin hâlâ kulağımda.', cizim: 'top' },
      { id: 'k6', kimden: 'o7', metin: 'Sahneye çıkmadan önce elimi tutmasaydın o şiiri okuyamazdım. Teşekkür ederim.', cizim: 'sahne' },
      { id: 'k7', kimden: 'o11', metin: 'Bahçedeki bankta çok oturduk, az konuştuk. En sevdiğim tarafı da buydu.', cizim: 'bahce' },
      { id: 'k8', kimden: 'o6', metin: 'Seninle çok konuşamadık ama koridorda her sabah günaydın diyen tek kişiydin.', cizim: null }
    ].map(x => ({ ...x, gizlendi: null, moderasyon: null })),
    // Mira'nın yazdıkları
    gonderiler: [
      { id: 'g1', kime: 'o2', metin: 'Yanına oturmama izin verdiğin için teşekkürler Deniz. Dört yıl boyunca aynı sıra.', cizim: 'tahta' },
      { id: 'g2', kime: 'o7', metin: 'O şiiri senden güzel kimse okuyamazdı.', cizim: null }
    ],
    sikayetler: [
      { id: 's1', neden: 'İzinsiz fotoğraf', aciklama: 'Fotoğrafta olmak istemediğimi söylemiştim.', metin: 'Bu fotoğrafı koymadan olmazdı!', cizim: 'kantin', durum: 'bekliyor' },
      { id: 's2', neden: 'Zorbalık', aciklama: '', metin: '(Kurgusal örnek) Kırıcı bir lakap içeren mesaj.', cizim: null, durum: 'bekliyor' }
    ],
    donem: { ad: '2026–2027', siniflar: SINIFLAR.map((ad, n) => ({ ad, ogrenci: 30, katilan: [27, 24, 21, 18][n] })) }
  };
}
let d = ilk(), baslangic = performance.now(), no = 100;
const aboneler = new Set();
const degisti = () => [...aboneler].forEach(f => f());
const depo = {
  SAHNELER, SINIFLAR, OGRENCILER, ACILIS, BITIS, GUN, SAAT,
  get durum() { return d; },
  simdi() { return SAHNELER.find(s => s.id === d.sahne).an + (performance.now() - baslangic); },
  asama() { const t = depo.simdi(); return t < ACILIS ? 'kapali' : t < BITIS ? 'acik' : 'bitti'; },
  ogrenci(id) { return OGRENCILER.find(o => o.id === id); },
  sahneSec(id) {
    const eski = depo.simdi(); d.sahne = id; baslangic = performance.now();
    if (depo.simdi() < eski) d.kitap.forEach(k => { if (!k.moderasyon) k.gizlendi = null; });
    degisti();
  },
  rolSec(r) { d.rol = r; degisti(); },
  girisYap() { d.giris = true; degisti(); },
  gonder(kime, metin, cizim) {
    if (depo.asama() !== 'kapali') return false;
    d.gonderiler.push({ id: 'g' + (++no), kime, metin, cizim: cizim || null }); degisti(); return true;
  },
  gonderiDuzenle(id, metin, cizim) {
    const g = d.gonderiler.find(x => x.id === id);
    if (!g || depo.asama() !== 'kapali') return false;
    g.metin = metin; g.cizim = cizim || null; degisti(); return true;
  },
  gonderiSil(id) {
    if (depo.asama() !== 'kapali') return false;
    d.gonderiler = d.gonderiler.filter(x => x.id !== id); degisti(); return true;
  },
  gorunurKitap() { return depo.asama() === 'acik' ? d.kitap.filter(k => !k.gizlendi && !k.moderasyon) : []; },
  geriAlSonu(k) { return Math.min(k.gizlendi + GUN, BITIS); },
  gizlenenler() { return depo.asama() === 'acik' ? d.kitap.filter(k => k.gizlendi && !k.moderasyon && depo.simdi() < depo.geriAlSonu(k)) : []; },
  // sikayet: {neden, aciklama} ya da boş
  gizle(id, sikayet) {
    const k = d.kitap.find(x => x.id === id);
    if (!k || k.gizlendi || depo.asama() !== 'acik') return false;
    k.gizlendi = depo.simdi();
    if (sikayet && !d.sikayetler.some(x => x.kitapId === id && x.durum === 'bekliyor')) d.sikayetler.push({ id: 's' + (++no), kitapId: id, neden: sikayet.neden, aciklama: sikayet.aciklama || '', metin: k.metin, cizim: k.cizim, durum: 'bekliyor' });
    degisti(); return true;
  },
  geriAl(id) {
    const k = d.kitap.find(x => x.id === id);
    if (!k || !depo.gizlenenler().includes(k)) return false;
    k.gizlendi = null; degisti(); return true;
  },
  // karar: 'kaldirildi' | 'uyari' | 'reddedildi'
  sikayetKarar(id, karar, gerekce) {
    const s = d.sikayetler.find(x => x.id === id);
    if (!s || s.durum !== 'bekliyor' || !gerekce || !gerekce.trim()) return false;
    s.durum = karar; s.gerekce = gerekce.trim();
    if (karar === 'kaldirildi' && s.kitapId) { const k = d.kitap.find(x => x.id === s.kitapId); if (k) k.moderasyon = 'kaldirildi'; }
    degisti(); return true;
  },
  sifirla() { d = ilk(); baslangic = performance.now(); degisti(); },
  abone(f) { aboneler.add(f); return () => aboneler.delete(f); }
};

/* el('button',{class:'dugme',onclick:f,'aria-label':'x'},'metin',cocuk): metin hep düz metindir */
function el(ad, oz, ...cocuklar) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  cocuklar.flat(9).forEach(c => { if (c != null && c !== false) e.append(c); });
  return e;
}
const tarih = (t, o) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...(o || { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }).format(t);
function kalan(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return { gun: Math.floor(s / 86400), saat: Math.floor(s % 86400 / 3600), dakika: Math.floor(s % 3600 / 60), saniye: s % 60 };
}
let bt;
function bildir(m) {
  const b = document.getElementById('bildirim'); if (!b) return;
  b.textContent = m; clearTimeout(bt); bt = setTimeout(() => { b.textContent = ''; }, 5000);
}

/* SonSayfa.ekran('kitap',{rol:'ogrenci',baslik:'Kitabım',menu:true,gece:()=>true,ciz(kok,param){...return temizle}}) */
const ekranlar = {};
let temizle = null;
function ekran(ad, t) { ekranlar[ad] = t; }
function git(h) { if (location.hash === '#/' + h) ciz(); else location.hash = '#/' + h; }
const ILKLER = { ogrenci: 'giris', ogretmen: 'panel', moderator: 'sikayetler' };
function ciz() {
  const kok = document.getElementById('ekran'); if (!kok) return;
  let adres = '';
  try { adres = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) { /* bozuk bağlantı: varsayılan ekran */ }
  const [ad, ...param] = adres.split('/');
  const t = Object.hasOwn(ekranlar, ad) ? ekranlar[ad] : null;
  if (!t) {
    const y = ILKLER[d.rol];
    if (ekranlar[y]) location.replace('#/' + y); else kok.replaceChildren(el('p', {}, 'Bu ekran yüklenemedi.'));
    return;
  }
  d.rol = t.rol;
  if (t.rol === 'ogrenci' && ad !== 'giris') d.giris = true; // demoda doğrudan bağlantı
  if (temizle) { try { temizle(); } catch (e) { console.error(e); } temizle = null; }
  document.body.classList.toggle('gece', !!(t.gece && t.gece()));
  document.body.dataset.ekran = ad;
  document.title = t.baslik + ' | Son Sayfa';
  kok.replaceChildren();
  document.getElementById('menu').replaceChildren(...(ad === 'giris' ? [] : Object.entries(ekranlar).filter(([, x]) => x.menu && x.rol === d.rol))
    .map(([a, x]) => el('a', { href: '#/' + a, 'aria-current': a === ad ? 'page' : null }, x.baslik)));
  document.getElementById('rolSec').value = d.rol;
  document.getElementById('sahneSec').value = d.sahne;
  temizle = t.ciz(kok, param) || null;
}
function baslat() {
  const r = document.getElementById('rolSec'), s = document.getElementById('sahneSec');
  SAHNELER.forEach(x => s.append(el('option', { value: x.id }, x.ad)));
  const istenen = new URLSearchParams(location.search).get('sahne'); // tanıtımdan derin bağlantı
  if (SAHNELER.some(x => x.id === istenen)) depo.sahneSec(istenen);
  r.onchange = () => { depo.rolSec(r.value); git(r.value === 'ogrenci' && d.giris ? 'anasayfa' : ILKLER[r.value]); };
  s.onchange = () => {
    bildir(""); depo.sahneSec(s.value);
    if (d.rol === 'ogrenci' && d.giris) git(depo.asama() === 'bitti' ? 'bitti' : s.value === 'sondakika' ? 'acilis' : 'anasayfa');
    else ciz();
  };
  addEventListener('hashchange', () => { ciz(); window.scrollTo(0, 0); document.getElementById('ekran').focus({ preventScroll: true }); });
  ciz();
}
window.SonSayfa = { depo, el, tarih, kalan, bildir, ekran, git, yenile: ciz, baslat };
})();
