# CINEradar

İstanbul'daki özel sinema salonu teknolojilerini gerçek saha fotoğrafları, salon özellikleri ve ideal koltuk şemalarıyla tanıtan statik web sitesi.

**Sürüm:** `v2.5.0` · **Tür:** Statik ön yüz (derleme veya paket kurulumu gerektirmez)

## Özellikler

- **Çift katmanlı açılış ve fener efekti:** Kaydırıldıkça açılan ikinci hero sahnesi, imleç takipli fener aydınlatması ve tek kapsül kontrol çubuğu.
- **5 özel salon incelemesi:** IMAX, 4DX, ScreenX, STARIUM ve Premium Cinema için ayrı detay sayfaları.
- **Gerçek saha galerisi & lightbox:** Her salondan çekilen, EXIF/GPS verileri temizlenmiş fotoğraflar ve harici eklentisiz `<dialog>` büyütme penceresi.
- **Sade koltuk planı şemaları:** Her salon için en iyi, normal ve kötü görüş açılarını gösteren koyu temalı statik SVG oturma düzeni görselleri.
- **İlçe ve format filtreleme:** `sinemalar.html` üzerinde İstanbul'daki 11 sinemayı salon formatına ve yakaya/ilçeye göre filtreleme (`?salon=` URL parametresi destekli).
- **Deneyim paylaşım formu:** İstemci taraflı doğrulama ve anlık fotoğraf önizlemesi sunan statik demo formu (sunucuya veri kaydetmez).

## Teknolojiler

- **HTML5** (semantik etiketler, erişilebilirlik için `aria-*`, `<dialog>`)
- **CSS3** (CSS değişkenleri, Grid/Flexbox, `mask-image`, `backdrop-filter`, `prefers-reduced-motion`)
- **Vanilla JavaScript (ES6+)** (sıfır dış JS/CSS kütüphanesi)
- **SVG** (marka logosu, ikonlar ve koltuk planı şemaları)
- **Google Fonts** (`Sora` ve `Inter`)

## Klasör Yapısı

```text
CINEradar/
├── index.html             # Ana sayfa
├── imax.html              # IMAX detay sayfası
├── 4dx.html               # 4DX detay sayfası
├── screenx.html           # ScreenX detay sayfası
├── starium.html           # STARIUM detay sayfası
├── premium-cinema.html    # Premium Cinema detay sayfası
├── sinemalar.html         # İstanbul sinema rehberi (filtreli)
├── deneyim-paylas.html    # Statik deneyim paylaşım formu (demo)
├── css/
│   └── style.css          # Tüm stiller ve tasarım sistemi
├── js/
│   └── script.js          # Etkileşimler, filtreler ve lightbox
├── img/                   # Salon klasörlerine ayrılmış optimize görseller ve SVG'ler
│   ├── cineradar-logo.svg
│   ├── popcorn-fab.png
│   ├── imax-img/
│   ├── 4dx-img/
│   ├── screenx-img/
│   ├── starium-img/
│   └── premium-img/
├── _headers               # Güvenlik başlıkları (Netlify/Cloudflare Pages uyumlu)
├── VERSION                # Proje sürüm numarası (2.5.0)
└── README.md
```

## Yerelde Çalıştırma

Proje klasöründe aşağıdaki komutu çalıştırıp tarayıcıda `http://localhost:8000` adresini açabilirsiniz:

```sh
python3 -m http.server 8000
```

## Güvenlik ve Gizlilik

- Tüm fotoğraflar yayına alınmadan önce EXIF/GPS ve cihaz metaverilerinden temizlenmiştir.
- HTML sayfalarında `Content-Security-Policy` ve `referrer` meta başlıkları tanımlıdır; `_headers` dosyası ek HTTP güvenlik başlıklarını (`X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`) içerir.
- Deneyim paylaşım formu tamamen istemci taraflı bir ön yüz demosudur; girilen bilgiler ve görseller hiçbir sunucuya gönderilmez.

## GitHub Pages ile Yayınlama

1. Değişiklikleri GitHub deponuza gönderin.
2. Depoda **Settings → Pages** bölümünü açın.
3. **Source** olarak `Deploy from a branch`, branch olarak `main` ve klasör olarak `/ (root)` seçip kaydedin.
