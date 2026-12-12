# CINEradar

Türkçe sinema salonu formatları ve koltuk deneyimleri için statik web sitesi.

## Proje yapısı

- `index.html` ana sayfa
- `*.html` salon inceleme, sinemalar ve deneyim paylaşma sayfaları
- `css/style.css` site stilleri
- `js/script.js` etkileşimler ve deneyim formu arayüzü
- `img/` sayfalarda kullanılan, yayın için hazırlanmış görseller
- `VERSION` bu çalışma kopyasının sürümü (`2.0.0`)
- `newimg/` yayın sayfalarında kullanılmayan ham/yeni görsellerdir; yerelde korunur ve Git'e eklenmez.

## Yerelde çalıştırma

Proje klasöründe şu komutu çalıştırın:

```sh
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın. Derleme adımı veya paket yükleme gerekmez.

## Deneyim formu

Form şu anda yalnızca tarayıcıda onay mesajı gösterir; gönderilen verileri bir sunucuya kaydetmez.

## Sürümleme ve yayınlama

Bu kopya CINEradar `v2.0.0` yayını için hazırlanmıştır. Önceki sürüm etiketleri korunur; bu sürüm `main` geçmişindeki yeni bir commit ve `v2.0.0` etiketi olarak yayımlanır.
