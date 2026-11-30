/* Fotoğraf yer tutucuları. Tanıtım sayfası da çekirdeksiz kullanabilir. */
(function () {
  'use strict';

  const ss = window.SonSayfa || (window.SonSayfa = {});
  const NS = 'http://www.w3.org/2000/svg';
  const kagit = 'var(--kagit, #fbfcf8)';
  const acik = 'var(--cizgi, #c9d9ee)';
  const mavi = 'var(--kap, #1d4ea3)';
  const kirmizi = 'var(--kenar, #d9324a)';
  const yesil = 'var(--tamam, #1c7a4d)';
  const murekkep = 'var(--murekkep, #17244d)';

  function svg(ad, nitelikler, ...cocuklar) {
    const oge = document.createElementNS(NS, ad);
    Object.entries(nitelikler).forEach(([anahtar, deger]) => oge.setAttribute(anahtar, deger));
    oge.append(...cocuklar);
    return oge;
  }

  const yol = (d, fill = 'none', stroke = 'currentColor', kalinlik = 2) => svg('path', { d, fill, stroke, 'stroke-width': kalinlik });
  const kutu = (x, y, width, height, fill, rx = 0) => svg('rect', { x, y, width, height, fill, rx, stroke: 'currentColor', 'stroke-width': 2 });
  const daire = (cx, cy, r, fill = kagit) => svg('circle', { cx, cy, r, fill, stroke: 'currentColor', 'stroke-width': 2 });
  const grup = (transform, ...cocuklar) => svg('g', { transform }, ...cocuklar);

  function yildiz(x, y) {
    return grup(`translate(${x} ${y})`, yol('M0-7Q0 0 7 0Q0 0 0 7Q0 0-7 0Q0 0 0-7Z', kirmizi));
  }

  function portre(renk, sac) {
    return svg('g', {},
      yol('M-22 46Q-20 24-7 21L7 21Q22 25 24 46Z', renk),
      yol('M-6 15V23Q0 30 7 23V15', kagit),
      yol('M-12 1Q-14-12 0-14Q13-15 13-1L11 10Q8 20 0 20Q-9 19-11 11Z', kagit),
      yol(sac ? 'M-13 7Q-19-11-7-14Q-2-21 9-14Q20-11 14 7L10 1L7-6Q0 0-11 1Z' : 'M-13 7Q-19-11-6-15Q9-22 15-8L13 5Q8 1 7-7Q0-1-11-1Z', murekkep),
      yol('M-5 6v1m10-1v1m-8 5q3 3 6 0m-17 22l-1 11m29-10l2 10', 'none', 'currentColor', 1.5));
  }

  function tahta() {
    return [
      yol('M16 36L300 37M16 174L301 174M29 175L16 225M284 175L302 225', 'none', acik, 3),
      kutu(32, 33, 253, 127, mavi, 2), kutu(42, 44, 233, 105, acik),
      yol('M54 134q40-7 90-2m42 3q46-6 77 0m-150-86l-54 75m82-74l-56 77', 'none', kagit, 2),
      yol('M66 68h14m-7 0v25m-7 0h14m-7-32v1m16 6 8 13 8-13m-8 13v12m15-25h14m-7 0v25m-7 0h14m-7-32v1m24 6v25m0-12 14-13m-14 13 15 12m10-25h14m-7 0v25m-7 0h14m-7-32v1', 'none', mavi, 3),
      yildiz(209, 75), yildiz(243, 96), yildiz(205, 117),
      yol('M40 153h239v11H40Z', kagit), yol('M88 156h23m5 0h10', 'none', kirmizi, 3),
      grup('translate(92 160) scale(1.12)', portre(kirmizi, true)),
      grup('translate(145 169) scale(.94)', portre(mavi, false)),
      yol('M27 195l120 2 15 14-138-1Zm149-4l102 1 18 19-133-1Z', acik),
      yol('M37 210l-2 20m110-19 4 19m29-20-3 20m111-19 4 19m-74-33 34 1 8 6-34-1Z', 'none', 'currentColor', 2),
      yol('M47 187l29 1 7 8-32-1Zm6 3 17 1', kagit)
    ];
  }

  function kantin() {
    return [
      yol('M19 44H303M19 88H303M18 133H300M56 44v89m105-89v89m105-89v89', 'none', acik, 2),
      kutu(36, 30, 248, 100, acik, 2), kutu(43, 40, 234, 83, kagit),
      yol('M36 38h249l15 32H22Z', mavi),
      yol('M61 39L50 70m45-31-6 31m42-31-2 31m38-31 1 31m37-31 6 31m27-31 11 31m18-31 14 31', 'none', kagit, 3),
      yol('M22 70q6 17 23 3q13 17 29 0q12 18 29 0q13 17 29 0q14 17 29 0q13 17 29 0q14 17 29 0q14 17 29 0q14 17 29 0q13 16 23-3', acik),
      yol('M51 111h104m8 0h104m-220 17h226v17H47Z', mavi),
      grup('translate(217 102)', portre(kirmizi, false)),
      yol('M175 143h106l16 27H163Z', acik),
      yol('M195 152l20-2 10 9-31 1Z', kagit), yol('M236 145l3 14h10l4-14Zm8-2 4-9', kagit),
      grup('translate(74 141) scale(1.43)', portre(mavi, true)),
      grup('translate(137 146) scale(1.23)', portre(kirmizi, false)),
      yol('M40 174q16-6 26 9v38H41Zm93 4q11-7 24 0l5 40h-35Z', acik),
      yol('M19 222H299m-17-48v39m-95-30v31', 'none', acik, 2)
    ];
  }

  function gezi() {
    return [
      yol('M16 120L83 49l47 52 58-67 114 111V187H16Z', acik),
      yol('M57 76l26-27 26 29-19-6-7 8-10-9Zm102-6 29-36 44 43-22-10-14 11-10-15-11 9Z', kagit),
      yol('M16 163Q83 127 141 162Q208 122 304 153V228H16Z', kagit),
      yol('M17 214q102-58 287-27v40H16Z', acik),
      yol('M22 226l41-16m23-6 45-8m28-3 57-1m24 1 49 4', 'none', kagit, 3),
      yol('M49 102Q52 86 69 85h135q18 0 34 30l17 29v31l-12 9H53l-9-10v-52Z', mavi),
      yol('M54 144h198l3 18-11 16H51l-7-12v-18Z', kagit),
      kutu(62, 98, 37, 35, acik, 2), kutu(107, 98, 42, 35, acik, 2), kutu(157, 98, 41, 35, acik, 2),
      yol('M207 99q12 4 23 22l10 14h-32Z', acik),
      yol('M66 125l19-22m26 23 19-23m31 23 20-23m33 24 10-12m-128 28v17m48-17v17m29-16v15', 'none', kagit, 2.5),
      daire(81, 176, 18, murekkep), daire(81, 176, 6, kagit), daire(215, 176, 18, murekkep), daire(215, 176, 6, kagit),
      yol('M46 152h12v11H46Zm197 0h12v8h-12Z', kirmizi),
      yol('M267 150l7-15 5 3 6-17m-16 50 9-10 7 2 9-10m-28 33 18-5', 'none', mavi, 2)
    ];
  }

  function top() {
    return [
      yol('M15 144h288v80H15Z', acik),
      yol('M16 215l139-72h62l83 60m-211 18q92-63 208-35m-127-37-15 20m85-15 20 21', 'none', kagit, 3),
      yol('M23 61h85v63H23Zm-1 29h81m-81 17h74m-65 17v17m62-17v17', 'none', mavi, 2.5),
      grup('translate(53 84) scale(.57)', portre(mavi, false)),
      grup('translate(86 108) scale(.62)', portre(mavi, true)),
      yol('M275 41v116l13 13h-15l-12-11V63h-16V52Z', mavi),
      kutu(211, 43, 61, 44, kagit, 2), kutu(220, 58, 30, 20, acik, 1),
      yol('M214 88l5 19h20l6-19m-25 2 13 17m4-17-12 17', 'none', 'currentColor', 1.5),
      svg('ellipse', { cx: 229, cy: 88, rx: 17, ry: 4, fill: 'none', stroke: kirmizi, 'stroke-width': 3 }),
      yol('M143 147l-25 20 5 25 16 6 5-7-12-8 1-13 23-11m3-2 14 26 27 14-3 8-35-11-19-27', kagit),
      yol('M135 114l19-15 12 13-13 13 9 29-24 15-20-21-20-4 1-10 27-3Z', mavi),
      yol('M154 102l19-20 9-25 9 2-5 30-20 26Zm-56 32-11 3-4 8 17-1Z', kagit),
      grup('translate(140 106) rotate(-22)',
        daire(0, 0, 13), yol('M-12 6q-8-14 5-19Q6-20 14-6L5-3 1-6-7 1Z', murekkep), yol('M5 3l2 2m-1 5h3')),
      daire(190, 40, 15, kirmizi),
      yol('M176 40q17-8 27 7m-22-19q9 10 10 27m-2-24q5 11-6 21m-26-17-16 8m16 1-9 6', 'none', 'currentColor', 1.5)
    ];
  }

  function sahne() {
    return [
      kutu(18, 24, 284, 188, mavi, 2),
      yol('M110 44h103l55 142H53Z', acik, 'none'),
      yol('M23 187h274v25H23Zm-2 26h278v10H21Z', kagit),
      yol('M34 199h250m-244 17h240', 'none', acik, 2),
      yol('M19 28h280v15q-27 28-69 5q-35 23-70-1q-35 24-70 1q-43 23-71-5Z', kirmizi),
      yol('M22 38h62q0 60-41 96q12 18 20 50H20Zm276 0h-62q0 60 41 96q-12 18-20 50h43Z', kirmizi),
      yol('M34 48q3 49-6 89l7 38m17-126q1 34-18 85m251-86q-3 49 6 89l-7 38m-17-126q-1 34 18 85', 'none', 'currentColor', 1.5),
      yol('M22 129q11 6 24 2m252-2q-11 6-24 2', 'none', kagit, 3),
      grup('translate(154 125) scale(1.07)', portre(mavi, true)),
      yol('M134 165l12-13 24 8-13 17H141Z', kagit),
      yol('M148 158l13 3m-16 2 12 3m33-21-3 50m0 0-10 0m10 0h10m-5-52 8-4', 'none', 'currentColor', 2),
      daire(202, 138, 3, murekkep),
      yol('M69 223q1-14 12-14t12 14m6 0q2-19 16-19q11 0 13 19m67 0q2-19 15-19q13 0 15 19m6 0q2-14 13-14q11 0 14 14', murekkep)
    ];
  }

  function bahce() {
    return [
      yol('M15 162l30-16 21 5 33-19 33 14 32-10 20 5 29-14 37 15 28-5 27 15v64H15Z', acik),
      yol('M16 176q60-15 120 1t162-8m-276 42q54-28 123-13t157-2', 'none', kagit, 3),
      yol('M65 174l4-43-22-45 8-5 22 34 13-46 8 3-9 57 2 47Z', kagit),
      yol('M39 106Q19 99 25 79Q15 56 39 46Q43 24 64 31Q84 15 102 33Q125 28 134 49Q156 63 142 85Q136 111 111 105Q94 123 77 108Q58 120 39 106Z', yesil),
      yol('M42 83q10 10 18 4m24-26q7-13 18-12m3 37q14 2 21-9m-72-21 8-6m13 46 4-8', 'none', kagit, 2),
      yol('M230 155l6-52-17-25 4-6 19 20 9-29 7 3-7 37 2 52Z', kagit),
      yol('M213 89q-15 1-19-14q-10-12 3-25q0-20 21-20q16-13 28 1q21-4 24 14q22 8 15 26q-4 19-23 15q-9 15-25 4q-12 7-24-1Z', yesil),
      yol('M210 61q7 14 15 6m20-9 8-8m4 22 10-5', 'none', kagit, 2),
      yol('M89 143h120v35H89Zm0 15h120m-108 20-5 27m106-28 8 27m-116-32h115l14 13H79Z', mavi),
      yol('M139 172l-2 20-12 12h-11l10-19 4-17m53 3 12 17v14l-9-1-4-12-10-9', kagit),
      grup('translate(141 122) scale(.96)', portre(mavi, false)),
      grup('translate(172 128) scale(.87)', portre(yesil, true)),
      yol('M53 208l4-8 6 8 5-10m162 16 6-7 3 8m35-18 5-11 4 8 6-5m-267-15 4-6 7 4', 'none', yesil, 2)
    ];
  }

  const sahneler = [
    { id: 'tahta', ad: 'Sınıf tahtası', alt: 'Mavi sınıf tahtasının önünde, iki öğrenci sıralarında oturuyor.', ciz: tahta },
    { id: 'kantin', ad: 'Kantin sırası', alt: 'Çizgili kantin tentesinin altında iki öğrenci sırada bekliyor.', ciz: kantin },
    { id: 'gezi', ad: 'Gezi otobüsü', alt: 'Mavi gezi otobüsü dağların arasındaki virajlı yolda ilerliyor.', ciz: gezi },
    { id: 'top', ad: 'Basketbol maçı', alt: 'Bir öğrenci basket potasına doğru sıçrıyor, tribündeki öğrenciler izliyor.', ciz: top },
    { id: 'sahne', ad: 'Okul sahnesi', alt: 'Kırmızı perdelerin arasında, bir öğrenci elindeki kâğıttan şiir okuyor.', ciz: sahne },
    { id: 'bahce', ad: 'Bahçedeki bank', alt: 'Okul bahçesinde iki öğrenci ağaçların arasındaki bankta oturuyor.', ciz: bahce }
  ];

  ss.CIZIMLER = sahneler.map(({ id, ad }) => ({ id, ad }));
  ss.cizim = function (id, aciklama) {
    const sahne = sahneler.find(oge => oge.id === id);
    const baslik = aciklama || sahne?.alt || 'Çizim bulunamadı.';
    const resim = svg('svg', {
      class: 'kt-cizim', role: 'img', 'aria-label': baslik, viewBox: '0 0 320 240',
      color: murekkep, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, svg('title', {}, baslik),
    svg('rect', { width: 320, height: 240, fill: kagit }));
    if (sahne) resim.append(...sahne.ciz());
    return resim;
  };
})();
