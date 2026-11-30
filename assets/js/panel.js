/* Son Sayfa öğretmen defteri ve moderasyon kuyruğu. */
(function () {
  'use strict';

  const { depo, el, ekran, tarih } = SonSayfa;
  const TARIH = { day: 'numeric', month: 'long', year: 'numeric' };
  const ASAMALAR = ['Hazırlık', 'Toplanıyor', 'Açık', 'Süre doldu', 'İmha edildi'];
  const KARARLAR = [
    { kod: 'kaldirildi', eylem: 'İçeriği kaldır', sonuc: 'İçerik kaldırıldı' },
    { kod: 'uyari', eylem: 'Uyar', sonuc: 'Uyarı verildi' },
    { kod: 'reddedildi', eylem: 'Şikâyeti reddet', sonuc: 'Şikâyet reddedildi' }
  ];
  const IMHA_KALEMLERI = [
    'Öğrenci hesapları, sınıf listeleri ve giriş kodları',
    'Mesajlar ve fotoğraflar',
    'Sistemdeki PDF dosyaları ve geçici dosyalar',
    'Oturumlar ve kişisel önbellek'
  ];
  const gerekceTaslaklari = new WeakMap();

  function dugme(metin, tikla, ikincil = false) {
    return el('button', { type: 'button', class: ikincil ? 'dugme ikincil' : 'dugme', onclick: tikla }, metin);
  }

  function sayfa(kok, baslik, bilgi, ogretmen = true) {
    const icerik = el('div', { class: 'pn-icerik' });
    kok.append(el('article', { class: 'pn-defter' },
      el('header', { class: 'pn-kapak' }, el('h1', {}, baslik), el('p', {}, bilgi)),
      ogretmen && el('p', { class: 'pn-mahremiyet' }, 'Öğretmenler öğrencilerin özel mesajlarını okuyamaz.'),
      icerik));
    return icerik;
  }

  function zamanIzle(ciz, esikler) {
    let onceki = null;
    let sayac;
    function kontrol() {
      clearTimeout(sayac);
      const simdi = depo.simdi();
      const sonraki = esikler.find(an => an > simdi);
      if (sonraki !== onceki) {
        onceki = sonraki;
        ciz();
      }
      if (sonraki != null) sayac = setTimeout(kontrol, Math.min(sonraki - simdi, 2147483647));
    }
    kontrol();
    const abonelik = depo.abone(kontrol);
    document.addEventListener('visibilitychange', kontrol);
    return () => {
      clearTimeout(sayac);
      abonelik();
      document.removeEventListener('visibilitychange', kontrol);
    };
  }

  function adimlar(baslik, adlar, guncel) {
    return el('ol', { class: 'pn-adimlar', role: 'list', 'aria-label': baslik }, adlar.map((ad, n) => el('li', {
      'aria-current': n === guncel ? 'step' : null,
      class: n < guncel ? 'pn-gecildi' : null
    }, ad)));
  }

  function bilgiListesi(satirlar) {
    return el('dl', { class: 'pn-bilgiler' }, satirlar.map(([baslik, deger]) => el('div', {},
      el('dt', {}, baslik), el('dd', {}, deger))));
  }

  function cizDonem(kok) {
    const icerik = sayfa(kok, 'Dönem', `${depo.durum.donem.ad} eğitim yılı`);
    const durum = el('section', { class: 'pn-bolum', 'aria-labelledby': 'pn-donem-asamasi' });
    const katilim = el('section', { class: 'pn-bolum', 'aria-labelledby': 'pn-katilim' },
      el('header', { class: 'pn-bolum-baslik' }, el('h2', { id: 'pn-katilim' }, 'Sınıf katılımı'),
        el('p', { class: 'pn-soluk' }, 'Örnek sayılar')),
      el('ul', { class: 'pn-katilim', role: 'list' }, depo.durum.donem.siniflar.map(sinif => el('li', {},
        el('strong', {}, sinif.ad),
        el('progress', { max: sinif.ogrenci, value: sinif.katilan, 'aria-label': `${sinif.ad} katılımı` }),
        el('span', {}, `${sinif.katilan} / ${sinif.ogrenci}`)))));
    icerik.append(durum, katilim);
    return zamanIzle(() => {
      const guncel = { kapali: 1, acik: 2, bitti: 3 }[depo.asama()];
      durum.replaceChildren(el('h2', { id: 'pn-donem-asamasi' }, 'Dönem aşaması'),
        adimlar('Dönem aşamaları', ASAMALAR, guncel),
        bilgiListesi([['Açılış', tarih(depo.ACILIS)], ['İmha başlangıcı', tarih(depo.BITIS)]]));
    }, [depo.ACILIS, depo.BITIS]);
  }

  function tablo(basliklar, satirlar) {
    return el('table', { class: 'pn-tablo' },
      el('thead', {}, el('tr', {}, basliklar.map(ad => el('th', { scope: 'col' }, ad)))),
      el('tbody', {}, satirlar));
  }

  function pencere(kok, baslik, ...icerik) {
    const dialog = el('dialog', { class: 'pn-pencere', 'aria-labelledby': 'pn-pencere-baslik' },
      el('h2', { id: 'pn-pencere-baslik' }, baslik), icerik);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    kok.append(dialog);
    dialog.showModal();
    return dialog;
  }

  function csvOnizleme(kok) {
    const satirlar = [
      ['Örnek Öğrenci 1', depo.SINIFLAR[0], 'Aktarıma hazır'],
      ['Örnek Öğrenci 2', depo.SINIFLAR[1], 'Aktarıma hazır'],
      ['Örnek Öğrenci 3', '', 'Sınıf eksik. Satır atlanır.']
    ];
    const dialog = pencere(kok, 'CSV aktarım önizlemesi',
      el('p', {}, 'Hazır örnek listeyi kontrol et. Bu önizleme öğrenci eklemez.'),
      tablo(['Ad soyad', 'Sınıf', 'Kontrol'], satirlar.map(([ad, sinif, durum]) => el('tr', {},
        el('th', { scope: 'row' }, ad), el('td', {}, sinif || 'Boş'),
        el('td', { class: sinif ? 'pn-tamam' : 'pn-hata' }, durum)))),
      el('div', { class: 'pn-eylemler' }, dugme('Kapat', () => dialog.close(), true)));
  }

  function ogrenciListesi(icerik) {
    const arama = el('input', { id: 'pn-ara', type: 'search', autocomplete: 'off' });
    const sinif = el('select', { id: 'pn-sinif' }, el('option', { value: '' }, 'Tüm sınıflar'),
      depo.SINIFLAR.map(ad => el('option', { value: ad }, ad)));
    const liste = el('section', { 'aria-labelledby': 'pn-ornek-liste' });
    const baslik = el('h2', { id: 'pn-ornek-liste' }, `Örnek liste: ${depo.OGRENCILER.length} öğrenci`);
    const sonuclar = el('div', {});
    const sayi = el('p', { class: 'pn-soluk', role: 'status' });
    const bildirim = el('p', { class: 'pn-bildirim', role: 'status' });
    const yenilenen = new Set();

    function kodYenile(ogrenci, kodDurumu) {
      if (depo.asama() === 'bitti') return;
      const dialog = pencere(icerik, 'Giriş kodunu yenile',
        el('p', {}, `${ogrenci.ad} için giriş kodunu yenilemek istiyor musun?`),
        el('p', { class: 'pn-soluk' }, 'Bu işlem yalnızca ekranda canlandırılır.'),
        el('div', { class: 'pn-eylemler' }, dugme('Vazgeç', () => dialog.close(), true),
          dugme('Kodu yenile', () => {
            dialog.close();
            if (depo.asama() === 'bitti') return;
            yenilenen.add(ogrenci.id);
            kodDurumu.textContent = 'Yenilendi (demo)';
            bildirim.textContent = `${ogrenci.ad} için kod yenileme canlandırıldı.`;
          })));
    }

    function listeyiCiz() {
      if (depo.asama() === 'bitti') {
        sonuclar.replaceChildren();
        sayi.textContent = '';
        return;
      }
      const aranan = arama.value.trim().toLocaleLowerCase('tr-TR');
      const ogrenciler = depo.OGRENCILER.filter(o => (!sinif.value || o.sinif === sinif.value)
        && o.ad.toLocaleLowerCase('tr-TR').includes(aranan));
      sayi.textContent = `${ogrenciler.length} öğrenci`;
      sonuclar.replaceChildren(ogrenciler.length ? tablo(['Öğrenci', 'Katılım', 'Giriş kodu'], ogrenciler.map(o => {
        const kodDurumu = el('small', { class: 'pn-soluk' }, yenilenen.has(o.id) ? 'Yenilendi (demo)' : '');
        const yenile = dugme('Kodu yenile', () => kodYenile(o, kodDurumu), true);
        yenile.setAttribute('aria-label', `Kodu yenile (${o.ad})`);
        return el('tr', {}, el('th', { scope: 'row' }, o.ad, el('small', { class: 'pn-soluk' }, o.sinif)),
          el('td', { class: o.katildi ? 'pn-tamam' : 'pn-soluk' }, o.katildi ? 'Katıldı' : 'Bekliyor'),
          el('td', {}, el('span', { 'aria-hidden': 'true' }, '••••••••'),
            el('span', { class: 'sr' }, 'Kod maskeli'), kodDurumu, yenile));
      })) : el('p', { class: 'pn-bos' }, 'Aramana uyan öğrenci yok.'));
    }

    arama.addEventListener('input', listeyiCiz);
    sinif.addEventListener('change', listeyiCiz);
    liste.append(baslik,
      el('div', { class: 'pn-suzgecler' },
        el('div', { class: 'pn-alan' }, el('label', { for: 'pn-ara' }, 'Öğrenci ara'), arama),
        el('div', { class: 'pn-alan' }, el('label', { for: 'pn-sinif' }, 'Sınıf'), sinif),
        dugme('Listeden ekle', () => { if (depo.asama() !== 'bitti') csvOnizleme(icerik); })),
      sayi, sonuclar, bildirim);
    icerik.append(liste);
    listeyiCiz();
  }

  function cizOgrenciler(kok) {
    const icerik = sayfa(kok, 'Öğrenciler', 'Sınıf listesi ve giriş kodları');
    const temizle = zamanIzle(() => {
      const odakIceride = icerik.contains(document.activeElement);
      icerik.querySelector('dialog[open]')?.close();
      icerik.replaceChildren();
      if (depo.asama() === 'bitti') {
        const kapandi = el('p', { class: 'pn-bos', tabindex: -1 }, 'Dönemin süresi doldu. Öğrenci listesi kapatıldı.');
        icerik.append(kapandi,
          el('a', { class: 'dugme ikincil', href: '#/imha' }, 'İmha özetini gör'));
        if (odakIceride) kapandi.focus();
      } else {
        ogrenciListesi(icerik);
      }
    }, [depo.BITIS]);
    return () => {
      temizle();
      icerik.querySelector('dialog[open]')?.close();
    };
  }

  function cizYeniDonem(kok) {
    const icerik = sayfa(kok, 'Yeni dönem', 'Bu bir önizleme. Dönem bilgileri kaydedilmez.');
    const adlar = ['Dönem ve sınıflar', 'Açılış tarihi', 'Özet'];
    let adim = 0;
    let acilisGunu;
    const taslak = { ad: '', siniflar: '', acilis: '' };
    const geceYarisi = gun => `${tarih(gun, TARIH)}, 00.00`;

    function ciz(odakla) {
      const baslik = el('h2', { tabindex: -1 }, adlar[adim]);
      const form = el('form', { novalidate: true });
      const eylemler = el('div', { class: 'pn-eylemler' });
      let sakla = () => {};

      function alan(id, etiket, deger, tip = 'text', ipucu = '') {
        const ipucuId = ipucu ? `${id}-ipucu` : null;
        const hataId = `${id}-hata`;
        const girdi = el('input', { id, type: tip, value: deger, required: true,
          'aria-describedby': ipucuId });
        const hata = el('p', { id: hataId, class: 'pn-hata', role: 'alert' });
        form.append(el('div', { class: 'pn-alan' }, el('label', { for: id }, etiket),
          ipucu && el('small', { id: ipucuId, class: 'pn-soluk' }, ipucu), girdi, hata));
        return { girdi, hata, ipucuId };
      }

      function dogrula({ girdi, hata, ipucuId }, mesaj) {
        hata.textContent = mesaj;
        if (mesaj) girdi.setAttribute('aria-invalid', 'true');
        else girdi.removeAttribute('aria-invalid');
        const aciklama = [ipucuId, mesaj && hata.id].filter(Boolean).join(' ');
        if (aciklama) girdi.setAttribute('aria-describedby', aciklama);
        else girdi.removeAttribute('aria-describedby');
        return mesaj ? girdi : null;
      }

      let ilkHata;
      if (adim === 0) {
        const ad = alan('pn-donem-adi', 'Dönem adı', taslak.ad);
        const siniflar = alan('pn-donem-siniflari', 'Sınıflar', taslak.siniflar, 'text', 'Sınıfları virgülle ayır. Örneğin 12-A, 12-B.');
        sakla = () => {
          taslak.ad = ad.girdi.value.trim();
          taslak.siniflar = siniflar.girdi.value;
        };
        ilkHata = () => {
          const adHatasi = dogrula(ad, taslak.ad ? '' : 'Dönem adını gir.');
          const sinifAdlari = taslak.siniflar.split(',').map(s => s.trim());
          const tekil = new Set(sinifAdlari.map(s => s.toLocaleLowerCase('tr-TR')));
          let mesaj = '';
          if (!taslak.siniflar.trim()) mesaj = 'En az bir sınıf gir.';
          else if (sinifAdlari.some(s => !s)) mesaj = 'Virgüller arasında sınıf adı eksik.';
          else if (tekil.size !== sinifAdlari.length) mesaj = 'Her sınıfı bir kez yaz.';
          const sinifHatasi = dogrula(siniflar, mesaj);
          return adHatasi || sinifHatasi;
        };
      } else if (adim === 1) {
        const acilis = alan('pn-acilis', 'Açılış tarihi', taslak.acilis, 'date', 'Kitaplar bu tarihte saat 00.00’da açılır. Saat dilimi Europe/Istanbul.');
        const imha = el('output', { for: 'pn-acilis', class: 'pn-tarih-cikti' });
        const imhaGunu = () => new Date(acilis.girdi.valueAsNumber + 30 * depo.GUN).getTime();
        function tarihiGoster() {
          const gun = imhaGunu();
          imha.textContent = Number.isFinite(gun) ? `İmha tarihi: ${geceYarisi(gun)}` : 'Açılış tarihini seçince imha tarihi hesaplanır.';
        }
        acilis.girdi.addEventListener('input', tarihiGoster);
        tarihiGoster();
        form.append(imha);
        sakla = () => {
          taslak.acilis = acilis.girdi.value;
          acilisGunu = acilis.girdi.valueAsNumber;
        };
        ilkHata = () => {
          if (!Number.isFinite(imhaGunu())) return dogrula(acilis, 'Geçerli bir açılış tarihi seç.');
          // Tarih alanı UTC gece yarısını, açılış ise İstanbul gece yarısını temsil eder.
          const ileriTarih = acilisGunu > depo.simdi() + 3 * depo.SAAT;
          return dogrula(acilis, ileriTarih ? '' : 'İleri bir tarih seç.');
        };
      } else {
        form.append(bilgiListesi([
          ['Dönem adı', taslak.ad], ['Sınıflar', taslak.siniflar.split(',').map(s => s.trim()).join(', ')],
          ['Açılış', geceYarisi(acilisGunu)], ['İmha', geceYarisi(acilisGunu + 30 * depo.GUN)],
          ['Saat dilimi', 'Europe/Istanbul']
        ]));
      }

      if (adim > 0) eylemler.append(dugme('Geri', () => { sakla(); adim -= 1; ciz(true); }, true));
      if (ilkHata) {
        eylemler.append(el('button', { class: 'dugme', type: 'submit' }, adim === 0 ? 'Açılış tarihine geç' : 'Özeti gör'));
      } else {
        eylemler.append(el('a', { class: 'dugme', href: '#/panel' }, 'Döneme dön'));
      }
      form.addEventListener('submit', olay => {
        olay.preventDefault();
        if (!ilkHata) return;
        sakla();
        const hata = ilkHata();
        if (hata) { hata.focus(); return; }
        adim += 1;
        ciz(true);
      });
      form.append(eylemler);
      icerik.replaceChildren(adimlar('Yeni dönem adımları', adlar, adim),
        el('section', { class: 'pn-bolum pn-form' }, baslik, form));
      if (odakla) baslik.focus();
    }

    ciz(false);
  }

  function cizImha(kok) {
    const icerik = sayfa(kok, 'Veri imhası', 'Kitaplar açılıştan itibaren 30 gün erişime açık kalır.');
    const takvim = el('section', { class: 'pn-bolum', 'aria-labelledby': 'pn-imha-takvim' });
    const ozet = el('section', { class: 'pn-bolum', 'aria-labelledby': 'pn-imha-ozet', hidden: true });
    const kalemler = el('ul', { class: 'pn-kalemler' });
    const takvimGunleri = [
      ['Açılış', 'Kitaplar açılır.', depo.ACILIS],
      ['23. gün', 'PDF indirmek için son 7 gün uyarısı gösterilir.', depo.BITIS - 7 * depo.GUN],
      ['29. gün', 'PDF indirmek için son 24 saat uyarısı gösterilir.', depo.BITIS - depo.GUN],
      ['30. gün', 'Erişim kapanır ve veri imhası başlar.', depo.BITIS]
    ];
    icerik.append(takvim, ozet,
      el('section', { class: 'pn-bolum' }, el('h2', {}, 'İmha kapsamı'), kalemler),
      el('section', { class: 'pn-bolum' }, el('h2', {}, 'Saklama istisnaları'),
        el('p', {}, 'Yedekler ayrı bir takvimle imha edilir. Geri yükleme sırasında süresi dolmuş veriler, erişim açılmadan önce temizlenir.'),
        el('p', {}, 'Şikâyet kanıtı yalnızca gerekçeli durumlarda, sınırlı erişimle ve okulun belirlediği süre boyunca saklanabilir.')));
    return zamanIzle(() => {
      const simdi = depo.simdi();
      takvim.replaceChildren(el('h2', { id: 'pn-imha-takvim' }, '30 günlük takvim'),
        el('ol', { class: 'pn-takvim', role: 'list' }, takvimGunleri.map(([gun, aciklama, an], n) => el('li', {
          'aria-current': simdi >= an && simdi < (takvimGunleri[n + 1]?.[2] ?? Infinity) ? 'step' : null
        }, el('strong', {}, gun), el('time', { datetime: new Date(an).toISOString() }, tarih(an, TARIH)), el('p', {}, aciklama)))));
      const basladi = depo.asama() === 'bitti';
      kalemler.replaceChildren(...IMHA_KALEMLERI.map((kalem, n) => el('li', {}, kalem,
        el('small', { class: 'pn-soluk' }, basladi && n === 0 ? 'Başladı' : 'Sırada'))));
      ozet.hidden = !basladi;
      if (basladi) {
        ozet.replaceChildren(el('h2', { id: 'pn-imha-ozet' }, 'İmha özeti'),
          el('p', {}, 'Erişim kapandı, imha başladı.'),
          bilgiListesi([['Dönem', depo.durum.donem.ad], ['Kapanış', tarih(depo.BITIS)]]));
      } else {
        ozet.replaceChildren();
      }
    }, takvimGunleri.map(([, , an]) => an));
  }

  function cizSikayetler(kok) {
    const icerik = sayfa(kok, 'Şikâyetler', 'Şikâyet edilen içeriği incele ve kararının gerekçesini yaz.', false);
    const kuyruk = el('aside', { class: 'pn-kuyruk', 'aria-label': 'Şikâyet kuyruğu' });
    const ayrinti = el('section', { class: 'pn-bolum pn-sikayet', 'aria-labelledby': 'pn-sikayet-baslik' });
    const bildirim = el('p', { class: 'pn-bildirim', role: 'status' });
    icerik.append(bildirim, el('div', { class: 'pn-moderasyon' }, kuyruk, ayrinti));
    let seciliId;

    function ciz(odakla = false) {
      const durum = depo.durum;
      const sikayetler = durum.sikayetler;
      const bekleyen = sikayetler.filter(s => s.durum === 'bekliyor');
      const sonuclanan = sikayetler.filter(s => s.durum !== 'bekliyor');
      const secili = sikayetler.find(s => s.id === seciliId) || bekleyen[0] || sonuclanan[0];
      seciliId = secili?.id;

      function grup(baslik, liste, bosMetin) {
        return el('section', { class: 'pn-kuyruk-grup' }, el('h2', {}, baslik), liste.length ?
          el('ul', { role: 'list' }, liste.map(s => el('li', {}, el('button', {
            type: 'button', 'aria-current': s.id === seciliId ? 'true' : null,
            onclick: () => { seciliId = s.id; bildirim.textContent = ''; ciz(true); }
          }, el('small', {}, `#${s.id}`), s.neden)))) : el('p', { class: 'pn-soluk' }, bosMetin));
      }

      kuyruk.replaceChildren(grup('Bekleyen', bekleyen, 'Bekleyen şikâyet yok.'),
        grup('Sonuçlanan', sonuclanan, 'Sonuçlanan şikâyet yok.'));
      const baslik = el('h2', { id: 'pn-sikayet-baslik', tabindex: -1 }, secili ? secili.neden : 'İncelenecek şikâyet yok');
      ayrinti.replaceChildren(baslik);
      if (odakla) baslik.focus();
      if (!secili) return;

      const cizim = secili.cizim && typeof SonSayfa.cizim === 'function'
        ? SonSayfa.cizim(secili.cizim, 'Şikâyet edilen çizim') : null;
      ayrinti.append(el('figure', { class: 'pn-kanit' }, el('figcaption', {}, 'Şikâyet edilen içerik'),
        el('blockquote', {}, secili.metin), cizim,
        secili.cizim && !cizim && el('p', { class: 'pn-soluk' }, 'Çizim önizlemesi yüklenemedi.')));
      if (secili.aciklama) ayrinti.append(bilgiListesi([['Öğrencinin açıklaması', secili.aciklama]]));
      if (secili.durum !== 'bekliyor') {
        const karar = KARARLAR.find(k => k.kod === secili.durum);
        ayrinti.append(bilgiListesi([['Karar', karar?.sonuc || 'Sonuçlandı'], ['Gerekçe', secili.gerekce]]));
        return;
      }

      let taslaklar = gerekceTaslaklari.get(durum);
      if (!taslaklar) {
        taslaklar = new Map();
        gerekceTaslaklari.set(durum, taslaklar);
      }
      const form = el('form', { novalidate: true });
      const gerekce = el('textarea', { id: 'pn-karar-gerekce', required: true, rows: 4, 'aria-describedby': 'pn-karar-hata' });
      gerekce.value = taslaklar.get(secili.id) ?? '';
      const hata = el('p', { id: 'pn-karar-hata', class: 'pn-hata', role: 'alert' });
      gerekce.addEventListener('input', () => {
        taslaklar.set(secili.id, gerekce.value);
        if (gerekce.value.trim()) { hata.textContent = ''; gerekce.removeAttribute('aria-invalid'); }
      });
      form.append(el('div', { class: 'pn-alan' }, el('label', { for: 'pn-karar-gerekce' }, 'Karar gerekçesi (zorunlu)'), gerekce, hata),
        el('div', { class: 'pn-eylemler' }, KARARLAR.map(({ kod, eylem }) => el('button', {
          type: 'submit', value: kod, class: kod === 'kaldirildi' ? 'dugme tehlike' : 'dugme ikincil'
        }, eylem))));
      form.addEventListener('submit', olay => {
        olay.preventDefault();
        const karar = KARARLAR.find(k => k.kod === olay.submitter?.value);
        if (!karar) return;
        if (!gerekce.value.trim()) {
          hata.textContent = 'Karar gerekçesini yaz.';
          gerekce.setAttribute('aria-invalid', 'true');
          gerekce.focus();
          return;
        }
        if (depo.sikayetKarar(secili.id, karar.kod, gerekce.value)) {
          taslaklar.delete(secili.id);
          bildirim.textContent = karar.sonuc + '.';
          ayrinti.querySelector('h2').focus();
        } else {
          hata.textContent = 'Karar kaydedilemedi. Şikâyetin durumunu kontrol et.';
        }
      });
      ayrinti.append(form);
    }

    ciz();
    return depo.abone(() => ciz());
  }

  ekran('panel', { rol: 'ogretmen', menu: true, baslik: 'Dönem', ciz: cizDonem });
  ekran('ogrenciler', { rol: 'ogretmen', menu: true, baslik: 'Öğrenciler', ciz: cizOgrenciler });
  ekran('yenidonem', { rol: 'ogretmen', menu: true, baslik: 'Yeni dönem', ciz: cizYeniDonem });
  ekran('imha', { rol: 'ogretmen', menu: true, baslik: 'Veri imhası', ciz: cizImha });
  ekran('sikayetler', { rol: 'moderator', menu: true, baslik: 'Şikâyetler', ciz: cizSikayetler });
})();
