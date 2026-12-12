# CINEradar

Türkçe sinema salonu formatları ve koltuk deneyimleri için statik web sitesi.

## Proje yapısı

- `index.html` ana sayfa
- `*.html` salon inceleme ve deneyim paylaşım sayfaları
- `css/style.css` site stilleri
- `js/script.js` etkileşimler ve deneyim formu arayüzü
- `img/` sayfalarda kullanılan görseller
- `VERSION` bu çalışma kopyasının sürümü (`1.5.0`)

`newimg/` içindeki ham/yeni görseller ve `Floating Action Button.png` mevcut sayfalarda kullanılmayan çalışma dosyalarıdır. Yerelde korunurlar, ancak yayın paketine dahil edilmezler. Yayında kullanılan görseller `img/` altındadır.

## Yerelde çalıştırma

Proje klasöründe şu komutu çalıştırın:

```sh
python3 -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın. Derleme adımı veya paket yükleme gerekmez.

## Deneyim formu

Form şu anda yalnızca tarayıcıda onay mesajı gösterir; gönderilen verileri bir sunucuya kaydetmez.

## Sürümleme ve yayınlama

Bu kopya CINEradar `v1.5.0` yayını için hazırlanmıştır. Mevcut `v1.0.0` etiketi değiştirilmemeli veya silinmemelidir. Yeni sürümü depoya aktarırken `VERSION` dosyasını ve `v1.5.0` etiketini kullanın; önceki sürüm etiketi geçmişteki kodu korur.
