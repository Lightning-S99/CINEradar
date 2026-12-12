/* =========================================================
   CINEradar — ANA JAVASCRIPT DOSYASI
   1) Masaüstü ve mobil uyumlu, kasma yapmayan gerçekçi fener efekti
   2) Ana sayfa ihtiyaca göre salon filtreleme & detay yaka filtreleme
   3) Etkileşimli CINEradar koltuk radarı bilgi satırı
   4) İleri-geri ve dokunmatik kaydırma (swipe) destekli Lightbox
   5) Deneyim formu doğrulama, görsel önizleme, URL salon seçimi
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* 1. YUMUŞAK VE AKICI FENER EFEKTİ (Masaüstü + Dokunmatik Ekran) */
  const fenerAlani = document.getElementById("fener-alani");
  const fenerIsik = document.getElementById("fener-isik-izi");

  if (fenerAlani && fenerIsik) {
    let hedefX = 0;
    let hedefY = 0;
    let mevcutX = 0;
    let mevcutY = 0;
    let ilkTemasOldu = false;
    let animasyonId = null;

    const konumuUygula = () => {
      mevcutX += (hedefX - mevcutX) * 0.16;
      mevcutY += (hedefY - mevcutY) * 0.16;

      fenerAlani.style.setProperty("--fener-x", `${mevcutX.toFixed(1)}px`);
      fenerAlani.style.setProperty("--fener-y", `${mevcutY.toFixed(1)}px`);
      fenerIsik.style.transform = `translate3d(${(mevcutX - 450).toFixed(1)}px, ${(mevcutY - 450).toFixed(1)}px, 0)`;

      if (Math.abs(hedefX - mevcutX) > 0.25 || Math.abs(hedefY - mevcutY) > 0.25) {
        animasyonId = requestAnimationFrame(konumuUygula);
      } else {
        animasyonId = null;
      }
    };

    const hedefBelirle = (istemciX, istemciY) => {
      const kutu = fenerAlani.getBoundingClientRect();
      hedefX = istemciX - kutu.left;
      hedefY = istemciY - kutu.top;

      if (!ilkTemasOldu) {
        ilkTemasOldu = true;
        mevcutX = hedefX;
        mevcutY = hedefY;
        fenerAlani.classList.add("fener-aktif");
      }

      if (animasyonId === null) {
        animasyonId = requestAnimationFrame(konumuUygula);
      }
    };

    fenerAlani.addEventListener("mousemove", (olay) => {
      hedefBelirle(olay.clientX, olay.clientY);
    });

    fenerAlani.addEventListener(
      "touchstart",
      (olay) => {
        if (olay.touches.length > 0) {
          hedefBelirle(olay.touches[0].clientX, olay.touches[0].clientY);
        }
      },
      { passive: true }
    );

    fenerAlani.addEventListener(
      "touchmove",
      (olay) => {
        if (olay.touches.length > 0) {
          hedefBelirle(olay.touches[0].clientX, olay.touches[0].clientY);
        }
      },
      { passive: true }
    );
  }

  /* 2A. ANA SAYFA — İHTİYACA GÖRE HIZLI SALON FİLTRELEME */
  const salonFiltreButonlari = document.querySelectorAll(".salon-filtre-buton");
  const salonKartlari = document.querySelectorAll(".salon-kart[data-kategori]");

  if (salonFiltreButonlari.length > 0 && salonKartlari.length > 0) {
    salonFiltreButonlari.forEach((buton) => {
      buton.addEventListener("click", () => {
        const kategori = buton.dataset.salonFiltre;
        salonFiltreButonlari.forEach((b) => {
          const aktif = b === buton;
          b.classList.toggle("aktif", aktif);
          b.setAttribute("aria-pressed", aktif ? "true" : "false");
        });

        salonKartlari.forEach((kart) => {
          const kategoriler = (kart.dataset.kategori || "").split(" ");
          const goster = kategori === "tumu" || kategoriler.includes(kategori);
          kart.hidden = !goster;
        });
      });
    });
  }

  /* 2B. DETAY SAYFALARI — YAKA HIZLI FİLTRELEME */
  const filtreButonlari = document.querySelectorAll(".yaka-filtre-buton");
  const sinemaKutulari = document.querySelectorAll(".sinema-kutu[data-yaka]");

  if (filtreButonlari.length > 0 && sinemaKutulari.length > 0) {
    filtreButonlari.forEach((buton) => {
      buton.addEventListener("click", () => {
        const secilenYaka = buton.dataset.filtre;
        filtreButonlari.forEach((b) => {
          const aktif = b === buton;
          b.classList.toggle("aktif", aktif);
          b.setAttribute("aria-pressed", aktif ? "true" : "false");
        });

        sinemaKutulari.forEach((kutu) => {
          const goster = secilenYaka === "tumu" || kutu.dataset.yaka === secilenYaka;
          kutu.hidden = !goster;
        });
      });
    });
  }

  /* 3. ETKİLEŞİMLİ CINEradar KOLTUK HARİTASI */
  const koltukRadarlari = document.querySelectorAll(".koltuk-radari");

  koltukRadarlari.forEach((radar) => {
    const bloklar = radar.querySelectorAll(".radar-blok");
    if (bloklar.length === 0) return;

    const bilgiSatiri = document.createElement("p");
    bilgiSatiri.className = "radar-canli-bilgi";
    bilgiSatiri.setAttribute("aria-live", "polite");
    bilgiSatiri.textContent = "Haritadaki koltuk bloklarına dokunarak açı notunu görebilirsiniz.";
    radar.appendChild(bilgiSatiri);

    bloklar.forEach((blok) => {
      blok.setAttribute("tabindex", "0");
      blok.setAttribute("role", "button");

      let mesaj = "Standart Bölge: Dengeli görüş açısı, hafif yan veya üst perspektif.";
      if (blok.classList.contains("radar-blok-ideal")) {
        mesaj = "★ İdeal Radar Bölgesi: Perde tam göz hizasında, ses dengesi ve altyazı okunabilirliği maksimum.";
      } else if (blok.classList.contains("radar-blok-yakin")) {
        mesaj = "Dikkat Bölgesi: Perdeye çok yakın veya dik yan açı; boyun ve altyazı takibi yorucu olabilir.";
      }
      blok.setAttribute("aria-label", mesaj);

      const guncelle = () => {
        bilgiSatiri.textContent = mesaj;
      };

      blok.addEventListener("mouseenter", guncelle);
      blok.addEventListener("click", guncelle);
      blok.addEventListener("focus", guncelle);
    });
  });

  /* 4. FOTOĞRAF VE ŞEMA TAM BOYUT ÖNİZLEME (İLERİ / GERİ + SWIPE LIGHTBOX) */
  const lightbox = document.getElementById("foto-lightbox");
  const lightboxGorsel = document.getElementById("lightbox-gorsel");
  const lightboxBaslik = document.getElementById("lightbox-baslik");
  const lightboxAciklama = document.getElementById("lightbox-aciklama");
  const lightboxSayac = document.getElementById("lightbox-sayac");
  const lightboxGecisGrup = document.getElementById("lightbox-gecis-grup");
  const oncekiButon = document.getElementById("lightbox-onceki");
  const sonrakiButon = document.getElementById("lightbox-sonraki");
  const zoomButonlar = Array.from(document.querySelectorAll(".foto-zoom-buton"));

  if (lightbox && lightboxGorsel && zoomButonlar.length > 0) {
    let aktifIndeks = 0;
    let dokunmaBaslangicX = 0;

    const gorselGoster = (indeks) => {
      aktifIndeks = (indeks + zoomButonlar.length) % zoomButonlar.length;
      const buton = zoomButonlar[aktifIndeks];
      const img = buton.querySelector("img");
      if (!img) return;

      lightboxGorsel.src = img.currentSrc || img.src;
      lightboxGorsel.alt = img.alt;
      if (lightboxBaslik) lightboxBaslik.textContent = buton.dataset.baslik || "Salon Görseli";
      if (lightboxAciklama) lightboxAciklama.textContent = buton.dataset.aciklama || "";
      if (lightboxSayac) lightboxSayac.textContent = `${aktifIndeks + 1} / ${zoomButonlar.length}`;
      if (lightboxGecisGrup) lightboxGecisGrup.hidden = zoomButonlar.length <= 1;
    };

    zoomButonlar.forEach((buton, indeks) => {
      buton.addEventListener("click", () => {
        gorselGoster(indeks);
        lightbox.showModal();
      });
    });

    if (oncekiButon) {
      oncekiButon.addEventListener("click", () => gorselGoster(aktifIndeks - 1));
    }

    if (sonrakiButon) {
      sonrakiButon.addEventListener("click", () => gorselGoster(aktifIndeks + 1));
    }

    document.addEventListener("keydown", (olay) => {
      if (!lightbox.open || zoomButonlar.length <= 1) return;
      if (olay.key === "ArrowLeft") gorselGoster(aktifIndeks - 1);
      if (olay.key === "ArrowRight") gorselGoster(aktifIndeks + 1);
    });

    /* Mobil dokunmatik sağa/sola kaydırma (swipe) desteği */
    lightbox.addEventListener(
      "touchstart",
      (olay) => {
        if (olay.touches.length > 0) dokunmaBaslangicX = olay.touches[0].clientX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      (olay) => {
        if (zoomButonlar.length <= 1 || olay.changedTouches.length === 0) return;
        const farkX = olay.changedTouches[0].clientX - dokunmaBaslangicX;
        if (Math.abs(farkX) > 45) {
          gorselGoster(farkX < 0 ? aktifIndeks + 1 : aktifIndeks - 1);
        }
      },
      { passive: true }
    );

    lightbox.addEventListener("click", (olay) => {
      if (olay.target === lightbox) {
        lightbox.close();
      }
    });
  }

  /* 5. KULLANICI DENEYİM KAYIT FORMU, GÖRSEL ÖNİZLEME VE GÜVENLİK */
  const deneyimFormu = document.getElementById("salon-kayit-formu");
  const sonucKutusu = document.getElementById("form-sonuc-mesaji");
  const temizleButonu = document.querySelector(".buton-temizle");
  const dosyaGirdisi = document.getElementById("salon-fotografi");
  const dosyaOnizlemeKutu = document.getElementById("dosya-onizleme-kutu");
  const dosyaOnizlemeThumb = document.getElementById("dosya-onizleme-thumb");
  const dosyaOnizlemeBilgi = document.getElementById("dosya-onizleme-bilgi");
  const salonFormatiSecim = document.getElementById("salon-formati");

  if (salonFormatiSecim) {
    const parametreler = new URLSearchParams(window.location.search);
    const gelenSalon = parametreler.get("salon");
    if (gelenSalon) {
      const eslesenSecenek = Array.from(salonFormatiSecim.options).find(
        (sec) => sec.value.toUpperCase() === gelenSalon.toUpperCase()
      );
      if (eslesenSecenek) {
        salonFormatiSecim.value = eslesenSecenek.value;
      }
    }
  }

  const IZINLI_GORSEL_TIPLERI = ["image/jpeg", "image/png", "image/webp"];
  const MAKS_DOSYA_BOYUTU = 8 * 1024 * 1024; /* 8 MB */
  let aktifOnizlemeUrl = null;

  const onizlemeTemizle = () => {
    if (aktifOnizlemeUrl) {
      URL.revokeObjectURL(aktifOnizlemeUrl);
      aktifOnizlemeUrl = null;
    }
    if (dosyaOnizlemeThumb) dosyaOnizlemeThumb.removeAttribute("src");
    if (dosyaOnizlemeKutu) dosyaOnizlemeKutu.hidden = true;
  };

  const dosyaGecerliMi = (girdi) => {
    if (!girdi || !girdi.files || girdi.files.length === 0) {
      if (girdi) girdi.setCustomValidity("");
      onizlemeTemizle();
      return true;
    }
    const dosya = girdi.files[0];
    if (!IZINLI_GORSEL_TIPLERI.includes(dosya.type) || dosya.size > MAKS_DOSYA_BOYUTU) {
      girdi.setCustomValidity("Geçersiz dosya formatı veya boyutu.");
      girdi.classList.add("hatali-alan");
      onizlemeTemizle();
      return false;
    }
    girdi.setCustomValidity("");
    girdi.classList.remove("hatali-alan");

    if (dosyaOnizlemeKutu && dosyaOnizlemeBilgi) {
      onizlemeTemizle();
      const boyutMb = (dosya.size / (1024 * 1024)).toFixed(2);
      dosyaOnizlemeBilgi.textContent = `Seçilen görsel: ${dosya.name} (${boyutMb} MB)`;
      if (dosyaOnizlemeThumb) {
        aktifOnizlemeUrl = URL.createObjectURL(dosya);
        dosyaOnizlemeThumb.src = aktifOnizlemeUrl;
      }
      dosyaOnizlemeKutu.hidden = false;
    }
    return true;
  };

  if (deneyimFormu && sonucKutusu) {
    if (dosyaGirdisi) {
      dosyaGirdisi.addEventListener("change", () => {
        dosyaGecerliMi(dosyaGirdisi);
      });
    }

    deneyimFormu.addEventListener(
      "blur",
      (olay) => {
        const alan = olay.target;
        if (alan && alan.matches && alan.matches(".form-girdi, .form-secim, .form-metin-alani") && alan.value !== "") {
          alan.classList.toggle("hatali-alan", !alan.validity.valid);
        }
      },
      true
    );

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
      if (olay.target !== dosyaGirdisi && olay.target.validity && olay.target.validity.valid) {
        olay.target.classList.remove("hatali-alan");
      }
    });

    deneyimFormu.addEventListener("submit", (olay) => {
      olay.preventDefault();

      if (!dosyaGecerliMi(dosyaGirdisi)) {
        dosyaGirdisi.focus();
        return;
      }

      const veriler = new FormData(deneyimFormu);

      if (veriler.get("website_url")) {
        return;
      }

      const adSoyad = String(veriler.get("ad_soyad") || "").trim();
      const ilce = String(veriler.get("ilce") || "").trim();
      const format = String(veriler.get("salon_formati") || "").trim();
      const sinemaAdi = String(veriler.get("sinema_salon") || "").trim();
      const koltukNo = String(veriler.get("sira_koltuk") || "").trim();

      deneyimFormu.reset();
      sonucKutusu.textContent =
        `Teşekkürler ${adSoyad}! ${ilce} — ${sinemaAdi} (${format}, ${koltukNo}) için salon ve koltuk deneyiminiz başarıyla kaydedildi.`;
      sonucKutusu.hidden = false;
      sonucKutusu.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    deneyimFormu.addEventListener("reset", () => {
      if (dosyaGirdisi) dosyaGirdisi.setCustomValidity("");
      onizlemeTemizle();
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
