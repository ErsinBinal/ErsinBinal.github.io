# Tik ile Işıl: doku ve kütüphane kaynakları

Bu klasördeki JPEG'ler ambientCG'nin CC0 (kamu malı) yüzey dokularından küçültüldü. `kaya-Color.jpg` ayrıca açıldı.

| Dosyalar | Kaynak | Lisans |
| --- | --- | --- |
| `tas-*.jpg` (taş zemin) | https://ambientcg.com/view?id=PavingStones070 | CC0 1.0 |
| `kaya-*.jpg` (ada altı, kayalık) | https://ambientcg.com/view?id=Rock035 | CC0 1.0 |
| `yosun-*.jpg` (yosun) | https://ambientcg.com/view?id=Moss002 | CC0 1.0 |
| `tahta-*.jpg` (sal, köprü, çark) | https://ambientcg.com/view?id=Planks023A | CC0 1.0 |
| `tugla-*.jpg` (duvar, kule) | https://ambientcg.com/view?id=Bricks076A | CC0 1.0 |
| `kum-*.jpg` (kumsal) | https://ambientcg.com/view?id=Ground080 | CC0 1.0 |
| `bazalt-*.jpg` (kıyı kayası) | https://ambientcg.com/view?id=Rock062 | CC0 1.0 |
| `levha-*.jpg` (kuyu ve tapınak taşı) | https://ambientcg.com/view?id=PavingStones128 | CC0 1.0 |

`assets/js/three.min.js`: three.js 0.160.0, MIT lisansı, https://github.com/mrdoob/three.js

Tik, makineler ve adalar `assets/js/tik-isil-cizim.js` içinde kodla üretilir. Işıl'ın gövdesi MakeHuman temel modelinden (CC0 1.0, https://github.com/makehumancommunity/makehuman) uyarlandı; yüz boyası, saç, giysiler ve anka kuşu kodla üretilir.
Müzik ve ortam sesleri `assets/js/tik-isil-muzik.js` içinde Web Audio ile anında üretilir.

`assets/audio/tik-isil/*.wav` darbe, su ve zincir sesleri iki CC0 1.0 paketindeki kayıtların yavaşlatılıp üst üste bindirilmesiyle hazırlandı: https://opengameart.org/content/100-cc0-sfx ve https://opengameart.org/content/40-cc0-water-splash-slime-sfx

Aynı ses dosyalarını ve `three.min.js` kütüphanesini Kül Hattı Neo (`games/kul-hatti-neo.html`) da kullanır. O oyunun modelleri, dokuları ve müziği `assets/js/kul-hatti-neo-*.js` içinde kodla üretilir. İnsan gövdeleri ve yüz biçimleri `assets/js/kul-hatti-neo-bveri.js` içindeki veriden kurulur; bu veri MakeHuman topluluğunun CC0 lisanslı temel insan modelinden ve biçim hedeflerinden türetildi (https://github.com/makehumancommunity/makehuman).
