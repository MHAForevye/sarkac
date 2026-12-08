# SARKAÇ — Çatı Parkuru

SARKAÇ bu sürümde otomatik koşulu bir çatı parkuruna dönüştürülmüştür. Karakter ileri doğru kendi kendine koşar; oyuncu sağa-sola yön verir, engellerin altından eğilerek geçer, çatı boşluklarını zıplayarak aşar ve yüksekten düşerken bina pencerelerine kement atarak kurtulur.

## Kontroller

| Eylem | Bilgisayar | Telefon / tablet |
|---|---|---|
| Sola / sağa hareket | `A` / `D` veya `←` / `→` (basılı tut) | SOL / SAĞ (basılı tut) |
| Eğil | `S` veya `↓` (basılı tut) | EĞİL (basılı tut) |
| Zıpla | `Space`, `W` veya `↑` | ZIPLA |
| Kement | `E` veya `Shift` | KEMENT |
| Duraklat | `Esc` veya `P` | Sağ üstteki düğme |

Koşu otomatik ilerler; ileri/koşma düğmesi yoktur. Kement düğmesi görüş alanındaki uygun pencerelerden en yakınına yönelir.

## Şehir ve ışık tasarımı

Şehir; tuğla apartmanlar, art deco kuleler, neoklasik yapılar, kumtaşı bloklar, cam ofisler, endüstriyel binalar ve teraslı modern yapıları karıştırarak üretir. Çatılar, bina gövdeleri, parapetler, havalandırmalar, su depoları, balkonlar ve yangın merdivenleri parkurun parçasıdır. Neon yoğunluğu düşürülmüş, bloom/parlama varsayılan olarak kapatılmış ve pencere ışıkları daha mat tutulmuştur.

## Çalıştırma

Derleme gerektirmez. `index.html` dosyasını açabilir veya dosyaları GitHub Pages gibi statik bir barındırma hizmetine yükleyebilirsin.

## Geliştirme dosyaları

- `index.html`, `style.css`: menü, HUD ve mobil kontrol yüzeyi
- `js/core.js`: otomatik koşu, çatı üretimi, zıplama, eğilme, engel ve kement fiziği
- `js/scene.js`: farklı bina mimarileri, şehir cepheleri, çatı geometrileri ve ışıklandırma
- `js/gfx.js`: kamera, perspektif, görüntü kalitesi ve bloom
- `js/actors.js`: karakter, kement, pencereler, kıvılcımlar ve parçacıklar
- `js/audio.js`: WebAudio sesleri ve müzik
- `js/render.js`, `js/main.js`: çizim döngüsü, kamera takibi ve girişler
