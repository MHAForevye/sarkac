# SARKAÇ
Gece şehrinde kementle binadan binaya sallan. Bir pencereye asılı kaldığın her saniye o pencere biraz daha çatlar; kırılınca aşağıdaki trafiğe düşersin. Pencere kırılmadan bir sonrakine at.

Derleme yok: `index.html` doğrudan açılır.

## Kontroller
| | |
|---|---|
| Telefon | Ekranın **sol yarısına** dokun: sol binadaki pencereye kement. **Sağ yarısına** dokun: sağdaki binaya. |
| Bilgisayar | `←` / `A` sol, `→` / `D` sağ, `Boşluk` / `↑` en yakın pencereye otomatik |
| Duraklat | `Esc` / `P` veya sağ üstteki düğme |

- Parlayan halkalı pencere = şu an atılacak hedef.
- Pencerenin çevresindeki halka dolu olduğu sürece güvendesin; çatlaklar arttıkça süre bitiyor.
- Pencere kırılırken hemen başka bir pencereye kement atarsan düşüşten kurtulabilirsin.
- Aradaki kıvılcımlar +10 puan.
- **Pencere yığını:** aynı dikeyde 2-5 pencere sırası gelebilir. Aynı yöne art arda dokunarak tırman (sağ-sağ-sağ), tepede karşı binadaki pencereye at. Yükselişin en tepesinde (zirve) atarsan fırlatma + bonus.
- Hız ve zorluk mesafeyle artar (pencere dayanma süresi 2.4 sn → 1.0 sn).

## Ayarlar
Ses efektleri, müzik, **ekran efektleri** (sarsıntı, eğilme, hız çizgileri), parlama, titreşim, yüksek çözünürlük. Kasan cihazlarda oyun kendiliğinden parlamayı ve çözünürlüğü düşürür.

## Yayın (GitHub Pages)
Zip içindeki **tüm dosya ve klasörleri** repo'nun `main` dalının köküne at, sonra Settings > Pages > Branch: `main` / `(root)`.

## Dosyalar
- `index.html`, `style.css` — arayüz (menü, HUD, ayarlar, oyun sonu)
- `js/core.js` — oyun kuralları ve fizik (kement, pendulum, kırılma süresi, pencere/kıvılcım üretimi). **Denge ayarları en üstteki `C` nesnesinde.**
- `js/gfx.js` — kamera, perspektif, parlama
- `js/scene.js` — gökyüzü, binalar, pencereler, neon, cadde, trafik
- `js/actors.js` — pencereler, kement, ajan, parçacıklar
- `js/audio.js` — tüm sesler ve müzik WebAudio ile üretilir
- `js/render.js`, `js/main.js` — kare çizimi, giriş, durumlar
