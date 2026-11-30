/* Öğrencinin gece yarısı açılışı ve kişisel anı kitabı. */
(function () {
  'use strict';

  const ss = window.SonSayfa;
  const { depo, el, ekran, git, kalan, tarih, bildir } = ss;
  const azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cift = window.matchMedia('(min-width: 900px)');
  const nedenler = ['Hakaret', 'Zorbalık', 'İzinsiz fotoğraf', 'Taciz veya tehdit', 'Diğer'];

  const dugme = (metin, tikla, sinif = '', oz = {}) => el('button', {
    type: 'button', class: `dugme ${sinif}`, onclick: tikla, ...oz
  }, metin);

  function kimlik() {
    const kisi = depo.ogrenci(depo.durum.ben);
    return { ad: kisi.ad, sinif: kisi.sinif, donem: depo.durum.donem.ad };
  }

  function kapak({ ad, sinif, donem }) {
    const on = el('div', { class: 'kt-kapak-on' },
      el('div', { class: 'etiket kt-kapak-etiketi' },
        el('strong', {}, ad), el('span', {}, sinif), el('span', {}, donem)));
    return el('div', { class: 'kt-kapak' },
      el('div', { class: 'kt-kapak-tabani defter', 'aria-hidden': 'true' }),
      el('div', { class: 'kt-kapak-yaprak' }, on,
        el('div', { class: 'kt-kapak-arka kareli', 'aria-hidden': 'true' })));
  }

  function sayacBirimleri(ms) {
    const sure = kalan(ms);
    return [sure.gun, sure.saat, sure.dakika, sure.saniye].map(n => String(n).padStart(2, '0'));
  }

  function hareketSonu(oge, bitir) {
    const sure = window.setTimeout(tamamla, 900);
    function temizle() {
      window.clearTimeout(sure);
      oge.removeEventListener('animationend', tamamla);
    }
    function tamamla(olay) {
      if (olay && olay.target !== oge) return;
      temizle();
      bitir();
    }
    oge.addEventListener('animationend', tamamla);
    return temizle;
  }

  ekran('acilis', {
    rol: 'ogrenci', baslik: 'Açılış', gece: () => true,
    ciz(kok) {
      const alan = el('div', { class: 'kt-acilis' });
      kok.append(alan);
      let onceki, rakamlar, kapakOgesi, hareketiTemizle;
      let aciliyor = false;
      let gidiyor = false;

      function kitapEkranina() {
        if (gidiyor) return;
        const asama = depo.asama();
        if (asama === 'kapali') return yenile();
        gidiyor = true;
        if (asama === 'bitti') location.replace('#/bitti');
        else git('kitap');
      }

      function ac() {
        if (aciliyor || gidiyor) return;
        if (depo.asama() !== 'acik') return yenile();
        aciliyor = true;
        if (azalt.matches) return kitapEkranina();
        const eylem = alan.querySelector('button');
        if (eylem) {
          eylem.textContent = 'Kitabın açılıyor';
          eylem.setAttribute('aria-disabled', 'true');
        }
        hareketiTemizle = hareketSonu(kapakOgesi.querySelector('.kt-kapak-yaprak'), kitapEkranina);
        kapakOgesi.classList.add('kt-kapak-aciliyor');
      }

      function yenile() {
        if (gidiyor) return;
        const asama = depo.asama();
        if (asama === 'bitti') {
          alan.replaceChildren();
          return kitapEkranina();
        }
        if (asama !== onceki) {
          hareketiTemizle?.();
          aciliyor = false;
          const geceYarisi = onceki === 'kapali' && asama === 'acik';
          onceki = asama;
          if (asama === 'kapali') {
            rakamlar = ['Gün', 'Saat', 'Dakika', 'Saniye'].map(() => el('strong', { class: 'kt-rakam' }));
            alan.replaceChildren(el('h1', {}, 'Gece yarısına kalan süre'),
              el('div', { class: 'kt-sayac', role: 'timer', 'aria-label': 'Kitabın açılmasına kalan süre' },
                ['Gün', 'Saat', 'Dakika', 'Saniye'].map((birim, n) => el('div', {}, rakamlar[n], el('span', {}, birim)))),
              el('p', {}, `${tarih(depo.ACILIS)} itibarıyla anı kitabını okuyabilirsin.`));
          } else {
            kapakOgesi = kapak(kimlik());
            alan.replaceChildren(el('h1', {}, 'Kitabın açıldı'), kapakOgesi,
              geceYarisi ? el('p', { role: 'status' }, 'Kitabın açılıyor.') : dugme('Kitabımı aç', ac, 'kt-gece-dugme'));
            if (geceYarisi) ac();
          }
        }
        if (asama === 'kapali') {
          sayacBirimleri(depo.ACILIS - depo.simdi()).forEach((metin, n) => {
            if (rakamlar[n].textContent !== metin) rakamlar[n].textContent = metin;
          });
        }
      }

      function hareketTercihi() {
        if (aciliyor && azalt.matches) kitapEkranina();
      }

      const abonelik = depo.abone(yenile);
      const saat = window.setInterval(yenile, 200);
      azalt.addEventListener('change', hareketTercihi);
      yenile();
      return () => {
        gidiyor = true;
        abonelik();
        window.clearInterval(saat);
        azalt.removeEventListener('change', hareketTercihi);
        hareketiTemizle?.();
      };
    }
  });

  function hatiraIcerigi(hatira) {
    const gonderen = depo.ogrenci(hatira.kimden);
    return [
      el('header', { class: 'kt-gonderen' }, el('h2', {}, gonderen.ad), el('p', {}, gonderen.sinif)),
      el('p', { class: 'kt-elyazi' }, hatira.metin),
      hatira.cizim && typeof ss.cizim === 'function' ? el('figure', { class: 'kt-fotograf' }, ss.cizim(hatira.cizim)) : null
    ];
  }

  function diyalog(alan, baslik, aciklama, odagaDon, odagaKaydir = false) {
    const pencere = el('dialog', { 'aria-labelledby': 'kt-dialog-baslik', 'aria-describedby': 'kt-dialog-aciklama' },
      el('h2', { id: 'kt-dialog-baslik' }, baslik), el('p', { id: 'kt-dialog-aciklama' }, aciklama));
    pencere.addEventListener('close', () => {
      const odak = pencere.isConnected && alan.isConnected ? odagaDon() : null;
      pencere.remove();
      odak?.focus({ preventScroll: !odagaKaydir });
    });
    return pencere;
  }

  function acikKitap(alan) {
    const baslik = el('h1', { tabindex: -1 }, 'Kitabım');
    const uyarilar = el('div', { class: 'kt-uyari-alani', 'aria-live': 'polite' });
    const yuzey = el('div', { class: 'kt-yuzey' });
    const kagitlar = el('div', { class: 'kt-kagitlar' });
    const konum = el('span', { class: 'kt-konum', role: 'status', 'aria-atomic': 'true' });
    const onceki = dugme('Önceki', () => cevir(-1), 'ikincil');
    const sonraki = dugme('Sonraki', () => cevir(1), 'ikincil');
    const kumanda = el('div', { class: 'kt-kumanda', role: 'group', 'aria-label': 'Sayfa çevirme' }, onceki, konum, sonraki);
    const duzSecim = el('input', { type: 'checkbox', onchange: gorunumDegistir });
    const pdf = dugme('PDF indir (yazdır penceresi)', pdfDiyalogu, 'ikincil');
    const gizlenenSatirlar = el('ul', { class: 'kt-gizlenen-satirlar' });
    const gizlenenBos = el('p', { class: 'kt-gizlenen-bos' }, 'Şu anda geri alınabilecek hatıra yok.');
    const gizlenenBaslik = el('summary', {}, 'Gizlenenler');
    const gizlenen = el('details', { class: 'kt-gizlenen' }, gizlenenBaslik,
      el('p', {}, 'Bir hatırayı geri almak, yaptığın şikâyeti iptal etmez.'), gizlenenBos, gizlenenSatirlar);
    const ekranIcerigi = el('div', { class: 'kt-ekran' },
      el('header', { class: 'kt-kitap-ust' }, baslik, el('div', { class: 'kt-araclar' },
        el('label', { class: 'kt-duz-secim' }, duzSecim, 'Düz görünüm'), pdf)),
      uyarilar, yuzey, kumanda, gizlenen);
    const baski = el('div', { class: 'kt-baski' });
    yuzey.append(kagitlar);
    alan.replaceChildren(ekranIcerigi, baski);

    let sahip = kimlik();
    let sayfalar = [];
    let konumNo = 0;
    let gizliSatirlar = new Map();
    let donus, temizleDonus, seciliHatira, dokunma;
    let yazdiriliyor = false;

    function sayfaOgesi(sayfa, etkilesimli = true) {
      if (!sayfa) return el('div', { class: 'kt-eslik', 'aria-hidden': 'true' });
      let icerik;
      if (sayfa.tip === 'ic') {
        icerik = el('div', { class: 'kt-ic-icerik' }, el('h2', {}, sahip.ad),
          el('p', {}, `${sahip.sinif} · ${sahip.donem}`),
          sayfalar.length === 2 ? el('p', { class: 'kt-bos' }, 'Kitabında henüz görünür bir hatıra yok.') : null);
      } else if (sayfa.tip === 'son') {
        icerik = el('h2', {}, 'Son sayfa');
      } else {
        const hatira = sayfa.hatira;
        icerik = [...hatiraIcerigi(hatira), etkilesimli ? dugme('Kaldır', olay => kaldirDiyalogu(hatira, olay.currentTarget), 'ikincil kt-kaldir', {
          'aria-label': `${depo.ogrenci(hatira.kimden).ad} hatırasını kaldır`
        }) : null];
      }
      return el(sayfa.tip === 'hatira' ? 'article' : 'section', { class: `kt-sayfa defter kt-sayfa-${sayfa.tip}` }, icerik,
        el('span', { class: 'kt-numara', 'aria-label': `Sayfa ${sayfa.no}` }, String(sayfa.no)));
    }

    function adim() { return cift.matches ? 2 : 1; }

    function ilkNo(indeks) { return Math.floor(indeks / adim()) * adim(); }

    function sayfalariGoster() {
      const duz = duzSecim.checked;
      yuzey.classList.toggle('kt-duz', duz);
      kumanda.hidden = duz;
      if (duz) {
        kagitlar.replaceChildren(...sayfalar.map(sayfa => sayfaOgesi(sayfa)));
        return;
      }
      const ilk = ilkNo(konumNo);
      kagitlar.replaceChildren(sayfaOgesi(sayfalar[ilk]), cift.matches ? sayfaOgesi(sayfalar[ilk + 1]) : '');
      kumandayiGuncelle();
    }

    function kumandayiGuncelle() {
      const ilk = ilkNo(konumNo);
      onceki.setAttribute('aria-disabled', String(ilk === 0));
      sonraki.setAttribute('aria-disabled', String(ilk + adim() >= sayfalar.length));
      const son = Math.min(ilk + adim(), sayfalar.length);
      const aralik = son === ilk + 1 ? `Sayfa ${son}` : `Sayfa ${ilk + 1}–${son}`;
      const metin = `${aralik} / ${sayfalar.length}`;
      if (konum.textContent !== metin) konum.textContent = metin;
    }

    function donusuBitir() {
      temizleDonus?.();
      temizleDonus = null;
      if (donus) {
        donus.remove();
        donus = null;
        kagitlar.style.minHeight = '';
        kagitlar.inert = false;
      }
    }

    function cevir(yon) {
      if (duzSecim.checked || alan.querySelector('dialog[open]') || depo.asama() !== 'acik') return;
      const eski = ilkNo(konumNo);
      const yeni = eski + yon * adim();
      if (yeni < 0 || yeni >= sayfalar.length) return;
      donusuBitir();
      const animasyonlu = !azalt.matches;
      if (animasyonlu) kagitlar.style.minHeight = `${kagitlar.offsetHeight}px`;
      if (kagitlar.contains(document.activeElement)) (yon === 1 ? sonraki : onceki).focus({ preventScroll: true });
      konumNo = yeni;
      sayfalariGoster();
      if (!cift.matches) kagitlar.scrollTop = 0;
      if (!animasyonlu) return;

      const ileri = yon === 1;
      const on = sayfaOgesi(sayfalar[eski + (cift.matches && ileri ? 1 : 0)], false);
      const arka = cift.matches ? sayfaOgesi(sayfalar[yeni + (ileri ? 0 : 1)], false) : el('div', { class: 'kt-sayfa defter' });
      const yaprak = el('div', { class: 'kt-donus-yaprak' },
        el('div', { class: 'kt-donus-on' }, on), el('div', { class: 'kt-donus-arka' }, arka));
      const kalanYuz = cift.matches ? el('div', { class: 'kt-donus-sabit' }, sayfaOgesi(sayfalar[eski + (ileri ? 0 : 1)], false)) : null;
      donus = el('div', { class: `kt-donus ${ileri ? 'kt-ileri' : 'kt-geri'}`, 'aria-hidden': 'true', inert: true }, kalanYuz, yaprak);
      yuzey.append(donus);
      kagitlar.inert = true;
      temizleDonus = hareketSonu(yaprak, donusuBitir);
    }

    function gorunumDegistir() {
      const odak = kagitlar.contains(document.activeElement) ? baslik : null;
      donusuBitir();
      sayfalariGoster();
      odak?.focus({ preventScroll: true });
    }

    function klavye(olay) {
      if (olay.defaultPrevented || olay.altKey || olay.ctrlKey || olay.metaKey || olay.shiftKey) return;
      if (olay.target.closest?.('input, textarea, select, [contenteditable], dialog, summary')) return;
      if (!alan.contains(olay.target) && olay.target !== alan.parentElement && olay.target !== document.body) return;
      if (duzSecim.checked || alan.querySelector('dialog[open]')) return;
      if (olay.key !== 'ArrowLeft' && olay.key !== 'ArrowRight') return;
      olay.preventDefault();
      cevir(olay.key === 'ArrowRight' ? 1 : -1);
    }

    function dokunusBasla(olay) {
      dokunma = null;
      if (duzSecim.checked || olay.touches.length !== 1 || olay.target.closest('button, a')) return;
      const { identifier, clientX, clientY } = olay.touches[0];
      dokunma = { identifier, clientX, clientY };
    }

    function dokunusBitir(olay) {
      if (!dokunma) return;
      const baslangic = dokunma;
      dokunma = null;
      const son = Array.from(olay.changedTouches).find(oge => oge.identifier === baslangic.identifier);
      if (!son || olay.touches.length) return;
      const dx = son.clientX - baslangic.clientX;
      const dy = son.clientY - baslangic.clientY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) cevir(dx < 0 ? 1 : -1);
    }

    function kaldirDiyalogu(hatira, tetik) {
      const duz = duzSecim.checked;
      const hatiraSirasi = sayfalar.findIndex(sayfa => sayfa.hatira === hatira);
      const pencere = diyalog(alan, 'Hatırayı kaldır',
        'Bu hatıra kitabında ve PDF çıktısında görünmeyecek. Geri alma süresini Gizlenenler bölümünde görebilirsin.',
        () => {
          if (tetik.isConnected) return tetik;
          if (!duz || !duzSecim.checked) return baslik;
          const sira = Math.min(hatiraSirasi, sayfalar.length - 2);
          return kagitlar.children[sira]?.querySelector('.kt-kaldir') || baslik;
        }, duz);
      const vazgec = dugme('Vazgeç', () => pencere.close(), 'ikincil', { autofocus: true });
      const yalniz = dugme('Yalnızca sil', () => sil(), 'ikincil');
      const sikayet = dugme('Şikâyet et ve sil', formuAc, 'tehlike', { 'aria-expanded': 'false', 'aria-controls': 'kt-sikayet-alanlari' });
      const secim = el('select', { id: 'kt-neden', required: true }, el('option', { value: '' }, 'Neden seç'),
        nedenler.map(neden => el('option', { value: neden }, neden)));
      const aciklama = el('textarea', { id: 'kt-aciklama', rows: 3 });
      const form = el('form', { id: 'kt-sikayet-alanlari', hidden: true, onsubmit: olay => {
        olay.preventDefault();
        if (nedenler.includes(secim.value)) sil({ neden: secim.value, aciklama: aciklama.value.trim() });
      } }, el('div', { class: 'alan' }, el('label', { for: 'kt-neden' }, 'Şikâyet nedeni'), secim),
      el('div', { class: 'alan' }, el('label', { for: 'kt-aciklama' }, 'Açıklama (isteğe bağlı)'), aciklama));
      const onayla = el('button', { type: 'submit', form: form.id, class: 'dugme tehlike', hidden: true }, 'Şikâyeti gönder ve sil');

      function formuAc() {
        form.hidden = false;
        onayla.hidden = false;
        sikayet.setAttribute('aria-expanded', 'true');
        sikayet.hidden = true;
        secim.focus();
      }

      function sil(basvuru) {
        pencere.close();
        if (depo.gizle(hatira.id, basvuru)) {
          bildir(basvuru ? 'Hatıra gizlendi ve şikâyetin gönderildi.' : 'Hatıra gizlendi.');
        } else {
          guncelle();
          if (depo.asama() === 'acik') bildir('Hatıra artık görünür değil.');
        }
      }

      seciliHatira = hatira.id;
      pencere.addEventListener('close', () => { if (seciliHatira === hatira.id) seciliHatira = null; });
      pencere.append(form, el('div', { class: 'kt-diyalog-dugmeleri' }, vazgec, yalniz, sikayet, onayla));
      ekranIcerigi.append(pencere);
      pencere.showModal();
    }

    function baskiyiHazirla() {
      baski.replaceChildren();
      if (!yazdiriliyor) {
        baski.append(el('p', {}, 'PDF için sayfadaki düğmeyi kullan.'));
        return;
      }
      if (depo.asama() !== 'acik') return;
      const { ad, sinif, donem } = kimlik();
      const hatiralar = depo.gorunurKitap();
      const alt = no => el('footer', { class: 'kt-baski-numara' }, `Sayfa ${no}`);
      baski.append(el('section', { class: 'kt-baski-sayfa kt-baski-kapak' },
        el('div', { class: 'kt-logo-yeri', role: 'img', 'aria-label': 'Okul logosu için boş alan' }),
        el('h1', {}, 'Son Sayfa'), el('h2', {}, ad), el('p', {}, sinif), el('p', {}, `Dönem ${donem}`),
        el('p', { class: 'kt-kurucu' }, 'Kurucu ekip bilgisi izinle eklenecek.'), alt(1)),
      ...hatiralar.map((hatira, n) => el('article', { class: 'kt-baski-sayfa' }, hatiraIcerigi(hatira), alt(n + 2))));
    }

    function baskiyiTemizle() {
      yazdiriliyor = false;
      baski.replaceChildren();
    }

    function pdfDiyalogu() {
      const pencere = diyalog(alan, 'PDF olarak kaydet',
        'Başkalarının mesajlarını ve fotoğraflarını izin almadan paylaşma. Yazdırma penceresinde PDF olarak kaydet seçeneğini kullanabilirsin.', () => pdf);
      pencere.append(el('div', { class: 'kt-diyalog-dugmeleri' },
        dugme('Vazgeç', () => pencere.close(), 'ikincil', { autofocus: true }),
        dugme('Yazdır penceresini aç', () => {
          pencere.close();
          if (depo.asama() !== 'acik') return guncelle();
          yazdiriliyor = true;
          baskiyiHazirla();
          window.print();
        })));
      ekranIcerigi.append(pencere);
      pencere.showModal();
    }

    function geriAl(id) {
      if (depo.geriAl(id)) bildir('Hatıra kitabına geri alındı.');
      else guncelle();
    }

    function gizlenenleriGuncelle() {
      const hatiralar = depo.gizlenenler();
      const sonrakiSatirlar = new Map();
      const odak = gizlenenSatirlar.contains(document.activeElement) ? document.activeElement : null;
      let degisti = gizliSatirlar.size !== hatiralar.length;
      hatiralar.forEach(hatira => {
        let oge = gizliSatirlar.get(hatira.id);
        if (!oge) {
          degisti = true;
          const ad = depo.ogrenci(hatira.kimden).ad;
          const sure = el('span', { class: 'kt-geri-sure' });
          const eylem = dugme('Geri al', () => geriAl(hatira.id), 'ikincil', { 'aria-label': `${ad} hatırasını geri al` });
          oge = { satir: el('li', {}, el('div', {}, el('strong', {}, ad), sure), eylem), sure };
        }
        const sure = kalan(depo.geriAlSonu(hatira) - depo.simdi());
        const saat = sure.gun * 24 + sure.saat;
        const metin = `Kalan süre ${[saat, sure.dakika, sure.saniye].map(n => String(n).padStart(2, '0')).join(':')}`;
        if (oge.sure.textContent !== metin) oge.sure.textContent = metin;
        sonrakiSatirlar.set(hatira.id, oge);
      });
      if (!degisti) return;
      gizliSatirlar.forEach((oge, id) => { if (!sonrakiSatirlar.has(id)) oge.satir.remove(); });
      sonrakiSatirlar.forEach((oge, id) => { if (!gizliSatirlar.has(id)) gizlenenSatirlar.append(oge.satir); });
      gizliSatirlar = sonrakiSatirlar;
      gizlenenBos.hidden = !!hatiralar.length;
      if (odak && !odak.isConnected) gizlenenBaslik.focus({ preventScroll: true });
    }

    function guncelle() {
      if (depo.asama() !== 'acik') return;
      const ms = depo.BITIS - depo.simdi();
      const uyari = ms <= depo.GUN ? 'Kitabının kapanmasına en fazla 24 saat kaldı. İstersen PDF olarak kaydet.'
        : ms <= depo.GUN * 7 ? 'Kitabının kapanmasına en fazla 7 gün kaldı. İstersen PDF olarak kaydet.' : '';
      if (uyarilar.textContent !== uyari) uyarilar.replaceChildren(uyari ? el('p', { class: 'kt-uyari' }, uyari) : '');
      const hatiralar = depo.gorunurKitap();
      const yeniSahip = kimlik();
      if (sahip.ad !== yeniSahip.ad || sahip.sinif !== yeniSahip.sinif || sahip.donem !== yeniSahip.donem ||
          hatiralar.length + 2 !== sayfalar.length || hatiralar.some((hatira, n) => sayfalar[n + 1].hatira !== hatira)) {
        if (seciliHatira && !hatiralar.some(hatira => hatira.id === seciliHatira)) ekranIcerigi.querySelector('dialog[open]')?.close();
        const oncekiOdak = kagitlar.contains(document.activeElement);
        const oncekiHatira = sayfalar[konumNo]?.hatira;
        const sonSayfadaydi = sayfalar[konumNo]?.tip === 'son';
        sahip = yeniSahip;
        sayfalar = [{ tip: 'ic', no: 1 }, ...hatiralar.map((hatira, n) => ({ tip: 'hatira', hatira, no: n + 2 })),
          { tip: 'son', no: hatiralar.length + 2 }];
        const indeks = oncekiHatira ? sayfalar.findIndex(sayfa => sayfa.hatira?.id === oncekiHatira.id) : -1;
        konumNo = sonSayfadaydi ? sayfalar.length - 1 : indeks < 0 ? Math.min(konumNo, sayfalar.length - 1) : indeks;
        donusuBitir();
        sayfalariGoster();
        if (oncekiOdak) baslik.focus({ preventScroll: true });
      }
      gizlenenleriGuncelle();
    }

    function dokunusIptal() { dokunma = null; }
    document.addEventListener('keydown', klavye);
    yuzey.addEventListener('touchstart', dokunusBasla, { passive: true });
    yuzey.addEventListener('touchend', dokunusBitir, { passive: true });
    yuzey.addEventListener('touchcancel', dokunusIptal);
    cift.addEventListener('change', gorunumDegistir);
    azalt.addEventListener('change', gorunumDegistir);
    window.addEventListener('beforeprint', baskiyiHazirla);
    window.addEventListener('afterprint', baskiyiTemizle);
    guncelle();
    return { guncelle, temizle() {
      donusuBitir();
      document.removeEventListener('keydown', klavye);
      yuzey.removeEventListener('touchstart', dokunusBasla);
      yuzey.removeEventListener('touchend', dokunusBitir);
      yuzey.removeEventListener('touchcancel', dokunusIptal);
      cift.removeEventListener('change', gorunumDegistir);
      azalt.removeEventListener('change', gorunumDegistir);
      window.removeEventListener('beforeprint', baskiyiHazirla);
      window.removeEventListener('afterprint', baskiyiTemizle);
      ekranIcerigi.querySelector('dialog[open]')?.close();
      baskiyiTemizle();
      ekranIcerigi.remove();
    } };
  }

  ekran('kitap', {
    rol: 'ogrenci', baslik: 'Kitabım', menu: true,
    ciz(kok) {
      const alan = el('div', { class: 'kt-kitap' });
      kok.append(alan);
      let onceki, acik, gidiyor = false;

      function yenile() {
        if (gidiyor) return;
        const asama = depo.asama();
        if (asama !== onceki) {
          onceki = asama;
          acik?.temizle();
          acik = null;
          alan.replaceChildren();
          if (asama === 'bitti') {
            gidiyor = true;
            location.replace('#/bitti');
          } else if (asama === 'kapali') {
            alan.append(el('div', { class: 'kt-kilitli' }, el('h1', {}, 'Kitabım'), kapak(kimlik()),
              el('p', {}, 'Kitabın açılış gecesine kadar kapalı.'),
              el('a', { class: 'dugme ikincil', href: '#/anasayfa' }, 'Ana sayfaya dön')));
          } else {
            acik = acikKitap(alan);
          }
        } else {
          acik?.guncelle();
        }
      }

      const abonelik = depo.abone(yenile);
      const saat = window.setInterval(yenile, 250);
      yenile();
      return () => {
        gidiyor = true;
        abonelik();
        window.clearInterval(saat);
        acik?.temizle();
      };
    }
  });
})();
