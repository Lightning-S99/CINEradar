/* =========================================================
   CINEradar — ANA JAVASCRIPT DOSYASI
   1) Masaüstü ve mobil uyumlu, kasma yapmayan gerçekçi fener efekti
   2) Ana sayfa ihtiyaca göre hızlı salon filtreleme
   3) Etkileşimli CINEradar koltuk radarı bilgi satırı
   4) Sağda kaydırdıkça yüzen Mısır Floating Action Button (Yukarı Çık)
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

  /* 2. ANA SAYFA — İHTİYACA GÖRE HIZLI SALON FİLTRELEME */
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
        mesaj = "★ İdeal Radar Bölgesi: Perde tam göz hizasında, ses dengesi ve görüntü bütünlüğü maksimum.";
      } else if (blok.classList.contains("radar-blok-yakin")) {
        mesaj = "Dikkat Bölgesi: Perdeye çok yakın veya dik yan açı; boyun açısı yorucu olabilir.";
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

  /* 4. SAĞDA KAYDIRDIKÇA YÜZEN MISIR FLOATING ACTION BUTTON */
  const misirFab = document.getElementById("misir-fab");

  if (misirFab) {
    const fabDurumGuncelle = () => {
      misirFab.classList.toggle("gorunur", window.scrollY > 140);
    };

    fabDurumGuncelle();
    window.addEventListener("scroll", fabDurumGuncelle, { passive: true });

    misirFab.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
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
          const gecersiz = !alan.validity.valid;
          alan.classList.toggle("hatali-alan", gecersiz);
          if (gecersiz) {
            alan.setAttribute("aria-invalid", "true");
          } else {
            alan.removeAttribute("aria-invalid");
          }
        }
      },
      true
    );

    deneyimFormu.addEventListener(
      "invalid",
      (olay) => {
        olay.target.classList.add("hatali-alan");
        olay.target.setAttribute("aria-invalid", "true");
      },
      true
    );

    deneyimFormu.addEventListener("input", (olay) => {
      if (olay.target.validity && olay.target.validity.valid) {
        olay.target.classList.remove("hatali-alan");
        olay.target.removeAttribute("aria-invalid");
      }
    });

    deneyimFormu.addEventListener("change", (olay) => {
      if (olay.target !== dosyaGirdisi && olay.target.validity && olay.target.validity.valid) {
        olay.target.classList.remove("hatali-alan");
        olay.target.removeAttribute("aria-invalid");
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
      const hataliAlanlar = deneyimFormu.querySelectorAll(".hatali-alan, [aria-invalid]");
      hataliAlanlar.forEach((alan) => {
        alan.classList.remove("hatali-alan");
        alan.removeAttribute("aria-invalid");
      });
    });

    if (temizleButonu) {
      temizleButonu.addEventListener("click", () => {
        sonucKutusu.hidden = true;
      });
    }
  }

  /* 6. SİNEMALAR SAYFASI — FORMAT, YAKA VE İLÇE FİLTRELEME */
  const formatButonlari = document.querySelectorAll(".sinema-format-buton");
  const ilceSecim = document.getElementById("sinema-ilce-filtre");
  const sinemaRehberKartlari = document.querySelectorAll(".sinema-rehber-kart");
  const sinemaSayac = document.getElementById("sinema-sonuc-sayac");
  const sinemaBosDurum = document.getElementById("sinema-bos-durum");

  if (formatButonlari.length > 0 && sinemaRehberKartlari.length > 0) {
    let aktifFormat = "tumu";

    const gelenParam = new URLSearchParams(window.location.search).get("salon");
    if (gelenParam) {
      const kucuk = gelenParam.trim().toLowerCase();
      const eslesenButon = Array.from(formatButonlari).find(
        (b) => b.dataset.sinemaFormat === kucuk
      );
      if (eslesenButon) {
        aktifFormat = kucuk;
        formatButonlari.forEach((b) => {
          const secili = b === eslesenButon;
          b.classList.toggle("aktif", secili);
          b.setAttribute("aria-pressed", secili ? "true" : "false");
        });
      }
    }

    const sinemalariFiltrele = () => {
      const ilceDeger = ilceSecim ? ilceSecim.value : "tumu";
      let gorunen = 0;

      sinemaRehberKartlari.forEach((kart) => {
        const formatlar = (kart.dataset.formatlar || "").split(" ");
        const formatUygun = aktifFormat === "tumu" || formatlar.includes(aktifFormat);

        let ilceUygun = true;
        if (ilceDeger === "yaka:anadolu") {
          ilceUygun = kart.dataset.yaka === "anadolu";
        } else if (ilceDeger === "yaka:avrupa") {
          ilceUygun = kart.dataset.yaka === "avrupa";
        } else if (ilceDeger !== "tumu") {
          ilceUygun = kart.dataset.ilce === ilceDeger;
        }

        const goster = formatUygun && ilceUygun;
        kart.hidden = !goster;
        if (goster) gorunen++;
      });

      if (sinemaSayac) {
        sinemaSayac.textContent = `${gorunen} sinema listeleniyor`;
      }
      if (sinemaBosDurum) {
        sinemaBosDurum.hidden = gorunen > 0;
      }
    };

    formatButonlari.forEach((buton) => {
      buton.addEventListener("click", () => {
        aktifFormat = buton.dataset.sinemaFormat || "tumu";
        formatButonlari.forEach((b) => {
          const secili = b === buton;
          b.classList.toggle("aktif", secili);
          b.setAttribute("aria-pressed", secili ? "true" : "false");
        });
        sinemalariFiltrele();
      });
    });

    if (ilceSecim) {
      ilceSecim.addEventListener("change", sinemalariFiltrele);
    }

    sinemalariFiltrele();
  }
});
