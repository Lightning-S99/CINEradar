# CINEradar

Türkçe sinema salonu formatları ve koltuk deneyimleri için statik web sitesi.

## Proje yapısı

- `index.html` ana sayfa
- `*.html` salon formatları ve deneyim paylaşım sayfası
- `css/style.css` site stilleri
- `js/script.js` etkileşimler ve deneyim formu arayüzü
- `img/` sayfalarda kullanılan SVG görselleri
- `VERSION` geçerli sürüm

`taslaklar/` klasöründeki PDF proje referansı yerel olarak saklanır ve site kodunun parçası olmadığı için GitHub'a gönderilmez. `img/taslak-*.svg` görselleri ise HTML sayfalarında kullanıldığından projede tutulmalıdır.

## Çalıştırma

`index.html` dosyasını tarayıcıda açabilir veya proje klasöründe yerel sunucu başlatabilirsiniz:

```sh
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın. Derleme adımı veya paket yükleme gerektirmez.

> Deneyim paylaşım formu şu an yalnızca tarayıcı arayüzünde onay mesajı gösterir; verileri bir sunucuya kaydetmez.

## Sürüm yayınlama

Sürümler `MAJOR.MINOR.PATCH` biçiminde tutulur. Yeni bir yüklemede `VERSION` dosyasını güncelleyin ve aynı sürüm numarasıyla Git etiketi oluşturun:

```sh
git add .
git commit -m "Release vX.Y.Z"
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin main
git push origin vX.Y.Z
```

İlk yükleme `VERSION` dosyasındaki `1.0.0` sürümünü `v1.0.0` etiketiyle yayınlar.
