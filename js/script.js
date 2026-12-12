/* =========================================================
   SİNEMA SALON VE KOLTUK REHBERİ — ANA JAVASCRIPT DOSYASI
   1) Açılış ekranı imleç fener (spotlight) efekti
   2) Deneyim paylaşma formu doğrulama ve önizleme kontrolü
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* 1. İMLEÇ FENER EFEKTİ (Ana Sayfa Açılış Ekranı) */
  const fenerAlani = document.getElementById("fener-alani");

  if (fenerAlani) {
    const fenerKonumGuncelle = (istemciX, istemciY) => {
      const kutu = fenerAlani.getBoundingClientRect();
      const x = istemciX - kutu.left;
      const y = istemciY - kutu.top;
      fenerAlani.style.setProperty("--fener-x", `${x}px`);
      fenerAlani.style.setProperty("--fener-y", `${y}px`);
    };

    fenerAlani.addEventListener("mousemove", (olay) => {
      fenerKonumGuncelle(olay.clientX, olay.clientY);
    });

    fenerAlani.addEventListener(
      "touchmove",
      (olay) => {
        if (olay.touches.length > 0) {
          fenerKonumGuncelle(olay.touches[0].clientX, olay.touches[0].clientY);
        }
      },
      { passive: true }
    );
  }

  /* 2. KULLANICI DENEYİM KAYIT FORMU KONTROLÜ */
  const deneyimFormu = document.getElementById("salon-kayit-formu");
  const sonucKutusu = document.getElementById("form-sonuc-mesaji");
  const temizleButonu = document.querySelector(".buton-temizle");

  if (deneyimFormu && sonucKutusu) {
    deneyimFormu.addEventListener(
      "invalid",
      (olay) => {
        olay.target.classList.add("hatali-alan");
      },
      true
    );

    deneyimFormu.addEventListener("input", (olay) => {
      if (olay.target.validity && olay.target.validity.valid) {
        olay.target.classList.remove("hatali-alan");
      }
    });

    deneyimFormu.addEventListener("change", (olay) => {
      if (olay.target.validity && olay.target.validity.valid) {
        olay.target.classList.remove("hatali-alan");
      }
    });

    deneyimFormu.addEventListener("submit", (olay) => {
      olay.preventDefault();

      const veriler = new FormData(deneyimFormu);
      const adSoyad = veriler.get("ad_soyad");
      const ilce = veriler.get("ilce");
      const sinemaAdi = veriler.get("sinema_salon");
      const koltukNo = veriler.get("sira_koltuk");

      deneyimFormu.reset();
      sonucKutusu.textContent =
        `Teşekkürler ${adSoyad}! ${ilce} (${sinemaAdi} — ${koltukNo}) için salon ve koltuk deneyiminiz kaydedildi.`;
      sonucKutusu.hidden = false;
    });

    deneyimFormu.addEventListener("reset", () => {
      const hataliAlanlar = deneyimFormu.querySelectorAll(".hatali-alan");
      hataliAlanlar.forEach((alan) => alan.classList.remove("hatali-alan"));
    });

    if (temizleButonu) {
      temizleButonu.addEventListener("click", () => {
        sonucKutusu.hidden = true;
      });
    }
  }
});
