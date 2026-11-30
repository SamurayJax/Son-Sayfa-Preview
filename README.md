# Son Sayfa · Preview

> Hatıralar sizde, gelenek okulda kalır.

Son Sayfa'nın herkese açık tanıtımı ve gezilebilir ön yüz prototipi (v0.2.0). Ana geliştirme reposu ayrı ve özeldir.

## İçinde ne var?
- `index.html`: okul yönetimi ve öğrenciler için tanıtım sayfası.
- `uygulama.html`: ürünün son halini gösteren demo. Üstteki şeritten rol (öğrenci, öğretmen, moderatör) ve zaman (12 gün kala, gece yarısı, son 7 gün, 30 gün doldu) seçilir.

| Rol | Ekranlar |
|---|---|
| Öğrenci | Giriş, geri sayım, hatıra yazma, yazdıklarım, gece yarısı açılışı, sayfaları çevrilen kitap, silme ve şikâyet, PDF, süre doldu |
| Öğretmen | Dönem, öğrenciler ve kodlar, yeni dönem, veri imhası |
| Moderatör | Şikâyet kuyruğu ve gerekçeli karar |

## Açmak
Derleme ve bağımlılık yok: `index.html` dosyasını tarayıcıda aç.
Yayın (GitHub Pages, `main` dalı): https://samurayjax.github.io/Son-Sayfa-Preview/

Belirli bir zamana bağlantı: `uygulama.html?sahne=acik1#/kitap`. Sahneler: `topla`, `sondakika`, `acik1`, `acik23`, `acik29`, `bitti`.

## Demo sınırları
Gerçek hesap, API, veri tabanı, yetkilendirme veya sunucu imhası yoktur. Bütün adlar, mesajlar, kodlar ve sayılar kurgusaldır; fotoğraf yerine çizim kullanılır. Değişiklikler yalnız açık sekmenin belleğindedir, yenilemede sıfırlanır. Kilit ve imha benzetimdir, güvenlik sağlamaz. PDF, tarayıcının yazdırma penceresini kullanır. Gerçek veri ve sır bu repoya konulmaz.
