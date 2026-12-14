/* =========================================================
   CINEradar — ANA JAVASCRIPT DOSYASI
   1) Masaüstü ve mobil uyumlu, kasma yapmayan gerçekçi fener efekti
   2) Ana sayfa ihtiyaca göre hızlı salon filtreleme
   3) Etkileşimli CINEradar koltuk radarı bilgi satırı
   4) Sağda kaydırdıkça yüzen Mısır Floating Action Button (Yukarı Çık)
   5) Deneyim formu doğrulama, görsel önizleme, URL salon seçimi
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const hareketAzaltTercihi = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dokunmatikCihazMi = () => window.matchMedia("(pointer: coarse)").matches;

  /* 0. 1. AÇILIŞ SİYAH HERO — KAYDIRDIKÇA YUKARI DOĞRU SİLİNEN SÖZ */
  const acilisHero = document.getElementById("acilis-hero");

  if (acilisHero) {
    let acilisRaf = null;
    const acilisGuncelle = () => {
      acilisRaf = null;
      if (hareketAzaltTercihi()) {
        acilisHero.style.setProperty("--acilis-ilerleme", "0");
        return;
      }
      const menzil = Math.max(180, acilisHero.offsetHeight * 0.58);
      const oran = Math.min(1, Math.max(0, window.scrollY / menzil));
      acilisHero.style.setProperty("--acilis-ilerleme", oran.toFixed(3));
    };

    acilisGuncelle();
    window.addEventListener(
      "scroll",
      () => {
        if (acilisRaf === null) {
          acilisRaf = requestAnimationFrame(acilisGuncelle);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", acilisGuncelle);
  }

  /* 1. YUMUŞAK VE AKICI FENER EFEKTİ (Yalnızca Fine Pointer + Hareket İzniyle) */
  const fenerAlani = document.getElementById("fener-alani");
  const fenerIsik = document.getElementById("fener-isik-izi");
  const fenerButon = document.getElementById("fener-isik-buton");

  if (fenerAlani && fenerIsik) {
    let hedefX = 0;
    let hedefY = 0;
    let mevcutX = 0;
    let mevcutY = 0;
    let merkezHazir = false;
    let animasyonId = null;

    const animasyonuDurdur = () => {
      if (animasyonId !== null) {
        cancelAnimationFrame(animasyonId);
        animasyonId = null;
      }
    };

    const merkezeSabitle = () => {
      const kutu = fenerAlani.getBoundingClientRect();
      mevcutX = kutu.width / 2;
      mevcutY = kutu.height / 2;
      hedefX = mevcutX;
      hedefY = mevcutY;
      merkezHazir = true;
      fenerAlani.style.setProperty("--fener-x", "50%");
      fenerAlani.style.setProperty("--fener-y", "50%");
    };

    const konumuUygula = () => {
      if (fenerAlani.classList.contains("fener-isik-acik") || hareketAzaltTercihi() || dokunmatikCihazMi()) {
        animasyonId = null;
        return;
      }

      mevcutX += (hedefX - mevcutX) * 0.14;
      mevcutY += (hedefY - mevcutY) * 0.14;

      fenerAlani.style.setProperty("--fener-x", `${mevcutX.toFixed(1)}px`);
      fenerAlani.style.setProperty("--fener-y", `${mevcutY.toFixed(1)}px`);

      if (Math.abs(hedefX - mevcutX) > 0.25 || Math.abs(hedefY - mevcutY) > 0.25) {
        animasyonId = requestAnimationFrame(konumuUygula);
      } else {
        animasyonId = null;
      }
    };

    const hedefBelirle = (istemciX, istemciY) => {
      if (fenerAlani.classList.contains("fener-isik-acik") || hareketAzaltTercihi() || dokunmatikCihazMi()) {
        return;
      }

      const kutu = fenerAlani.getBoundingClientRect();
      if (!merkezHazir) {
        mevcutX = kutu.width / 2;
        mevcutY = kutu.height / 2;
        merkezHazir = true;
      }

      hedefX = istemciX - kutu.left;
      hedefY = istemciY - kutu.top;
      fenerAlani.classList.add("fener-aktif");

      if (animasyonId === null) {
        animasyonId = requestAnimationFrame(konumuUygula);
      }
    };

    merkezeSabitle();

    if (!hareketAzaltTercihi() && !dokunmatikCihazMi()) {
      fenerAlani.addEventListener("mousemove", (olay) => {
        hedefBelirle(olay.clientX, olay.clientY);
      });

      window.addEventListener("resize", () => {
        if (!fenerAlani.classList.contains("fener-aktif")) {
          merkezeSabitle();
        }
      });
    }

    if (fenerButon) {
      fenerButon.addEventListener("click", (olay) => {
        const acik = fenerAlani.classList.toggle("fener-isik-acik");
        fenerButon.setAttribute("aria-pressed", acik ? "true" : "false");
        fenerButon.textContent = acik ? "Işığı Kapat" : "Işığı Aç";
        animasyonuDurdur();
        fenerAlani.classList.remove("fener-aktif");
        merkezeSabitle();
        if (!acik && olay.detail > 0) {
          fenerButon.blur();
        }
      });
    }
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

  /* 3. ETKİLEŞİMLİ GERÇEK SALON KOLTUK HARİTASI (6 FORMAT MİMARİSİ) */
  const aralikDizisi = (bas, bit) => {
    const sonuc = [];
    const adim = bas <= bit ? 1 : -1;
    for (let i = bas; adim > 0 ? i <= bit : i >= bit; i += adim) {
      sonuc.push(i);
    }
    return sonuc;
  };

  const SALON_HARITALARI = {
    "gold-class": {
      sinif: "harita-format-gold",
      ustYon: { sol: "", sag: "ÇIKIŞ →" },
      altYon: { sol: "↑ GİRİŞ", sag: "" },
      varsayilan: "C4",
      numaraGoster: true,
      satirlar: ["A", "B", "C", "D", "E"].map((harf) => ({
        harf,
        bolumler: [
          { tip: "cift", koltuklar: [1, 2] },
          { tip: "cift", koltuklar: [3, 4] },
          { tip: "cift", koltuklar: [5, 6] },
          { tip: "cift", koltuklar: [7, 8] }
        ]
      })),
      degerlendir: (harf, no) => {
        const kenar = no <= 2 || no >= 7;
        const bolge = kenar ? (no <= 2 ? "Sol Kenar" : "Sağ Kenar") : "Merkez İkili";
        if (harf === "A" && kenar) {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — Perdeye yakın kenar açı, tam yatışta perspektif daralır.` };
        }
        if (harf === "E" && kenar) {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — Arka yan sehpa ışığı karanlık sahnelerde hafif yansıma yapabilir.` };
        }
        if ((harf === "C" || harf === "D") && !kenar) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${bolge} — Tam yatışta bile altyazılar kesintisiz ve göz hizasında.` };
        }
        if (harf === "A") {
          return { sinif: "standart", mesaj: `${harf}${no} · Ön Merkez — Diz mesafesi ferah, perde biraz yakından izlenir.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${bolge} — Konforlu yatar açı ve dengeli perde mesafesi.` };
      }
    },

    "premium-cinema": {
      sinif: "harita-format-premium",
      ustYon: { sol: "GİRİŞ →", sag: "ÇIKIŞ →" },
      varsayilan: "D5",
      numaraGoster: true,
      satirlar: ["A", "B", "C", "D", "E", "F", "G"].map((harf) => ({
        harf,
        bolumler: [
          { tip: "cift", koltuklar: [1, 2] },
          { tip: "koridor" },
          { tip: "cift", koltuklar: [3, 4] },
          { tip: "cift", koltuklar: [5, 6] },
          { tip: "cift", koltuklar: [7, 8] },
          { tip: "koridor" },
          { tip: "cift", koltuklar: [9, 10] }
        ]
      })),
      degerlendir: (harf, no) => {
        const merkez = no >= 3 && no <= 8;
        const bolge = merkez ? "Merkez İkili" : no <= 2 ? "Sol Kanat" : "Sağ Kanat";
        if (harf === "A") {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — Perdeye yakın, başı hafif yukarıda tutmayı gerektirir.` };
        }
        if ((harf === "C" || harf === "D" || harf === "E") && merkez) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${bolge} — Perde tam göz hizasında, sehpa ve diz mesafesi ideal.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${bolge} — Kademeli amfi yüksekliğiyle engelsiz görüş.` };
      }
    },

    "4dx": {
      sinif: "harita-format-4dx",
      ustYon: { sol: "← ÇIKIŞ", sag: "" },
      altYon: { sol: "", sag: "↑ GİRİŞ" },
      varsayilan: "E9",
      numaraGoster: true,
      satirlar: [
        ...["A", "B"].map((harf) => ({
          harf,
          bolumler: [
            { tip: "platform", koltuklar: [16, 15, 14, 13] },
            { tip: "platform", koltuklar: [12, 11, 10, 9] },
            { tip: "koridor" },
            { tip: "platform", koltuklar: [8, 7, 6, 5] },
            { tip: "platform", koltuklar: [4, 3, 2, 1] }
          ]
        })),
        { tip: "yatay-koridor", etiket: "GEÇİŞ KORİDORU" },
        ...["C", "D", "E", "F", "G", "H", "I"].map((harf) => ({
          harf,
          bolumler: [
            { tip: "platform", koltuklar: [16, 15, 14, 13] },
            { tip: "platform", koltuklar: [12, 11, 10, 9] },
            { tip: "koridor" },
            { tip: "platform", koltuklar: [8, 7, 6, 5] },
            { tip: "platform", koltuklar: [4, 3, 2, 1] }
          ]
        }))
      ],
      degerlendir: (harf, no) => {
        const merkezPlatform = no >= 5 && no <= 12;
        const platformAd = no >= 13 ? "Sol Dış 4'lü" : no >= 9 ? "Sol Merkez 4'lü" : no >= 5 ? "Sağ Merkez 4'lü" : "Sağ Dış 4'lü";
        if (harf === "A" || harf === "B") {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${platformAd} — Yoğun sis sahnelerinde altyazı kısa süreli perdelenebilir.` };
        }
        if ((harf === "E" || harf === "F") && merkezPlatform) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${platformAd} — Tavan fanları, yan ışık ve hareket dengesi zirvede.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${platformAd} — Dengeli hareket senkronizasyonu ve ferah görüş.` };
      }
    },

    starium: {
      sinif: "harita-format-starium",
      ustYon: { sol: "← ÇIKIŞ", sag: "← GİRİŞ" },
      varsayilan: "H11",
      numaraGoster: false,
      satirlar: [
        ...["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"].map((harf) => ({
          harf,
          bolumler: [
            { tip: "seri", koltuklar: aralikDizisi(1, 4) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(5, 18) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(19, 22) }
          ]
        })),
        {
          harf: "K",
          bolumler: [
            [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13, 14], [15, 16], [17, 18]
          ].map((cift) => ({ tip: "sweetbox", koltuklar: cift }))
        }
      ],
      degerlendir: (harf, no) => {
        if (harf === "K") {
          const ciftBas = no % 2 === 1 ? no : no - 1;
          return { sinif: "sweetbox", mesaj: `K${ciftBas}–K${ciftBas + 1} · Sweetbox İkili — En arka sırada geniş kanepe konforu ve tüm perdeye hakim bakış.` };
        }
        const bolge = no <= 4 ? "Sol Kanat" : no >= 19 ? "Sağ Kanat" : "Orta Blok";
        if (harf === "A" || harf === "B" || harf === "C" || harf === "D") {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — İlk 4 sırada geniş yatay ekranın iki ucunu takip etmek yorucudur.` };
        }
        if ((harf === "H" || harf === "I" || harf === "J") && no >= 8 && no <= 15) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${bolge} — Tüm kadraj tek bakışta, Dolby Atmos tavan odağı tam tepede.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${bolge} — Yüksek 4K lazer kontrastı ve temiz görüş açısı.` };
      }
    },

    screenx: {
      sinif: "harita-format-screenx",
      screenxYanPerde: true,
      ustYon: { sol: "SOL MERDİVEN", sag: "SAĞ MERDİVEN" },
      varsayilan: "H8",
      numaraGoster: true,
      satirlar: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"].map((harf) => ({
        harf,
        bolumler: [{ tip: "seri", koltuklar: aralikDizisi(1, 16) }]
      })),
      degerlendir: (harf, no) => {
        const kenar = no <= 3 || no >= 14;
        const tamMerkez = no >= 6 && no <= 11;
        const bolge = tamMerkez ? "Tam Merkez" : kenar ? (no <= 3 ? "Sol Kenar" : "Sağ Kenar") : "Orta-Yan";
        if (harf === "A" || harf === "B" || harf === "C") {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — İlk 3 sıra yan perdeleri geride bırakır, 270° etki kaybolur.` };
        }
        if ((harf === "D" || harf === "E" || harf === "F" || harf === "G" || harf === "H" || harf === "I") && kenar) {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — Yakın yan duvar dik açıda kalır, üç cephe simetrisi bozulur.` };
        }
        if ((harf === "G" || harf === "H" || harf === "I") && tamMerkez) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${bolge} — Ana perde ve iki yan duvarı eşit açıyla gören en simetrik 270° nokta.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${bolge} — Panoramik sahnelerde dengeli ve rahat görüş.` };
      }
    },

    imax: {
      sinif: "harita-format-imax",
      varsayilan: "G13",
      numaraGoster: false,
      satirlar: [
        ...["A", "B"].map((harf) => ({
          harf,
          dar: true,
          bolumler: [
            { tip: "seri", koltuklar: aralikDizisi(1, 4) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(5, 18) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(19, 22) }
          ]
        })),
        ...["C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map((harf) => ({
          harf,
          bolumler: [
            { tip: "seri", koltuklar: aralikDizisi(1, 5) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(6, 21) },
            { tip: "koridor" },
            { tip: "seri", koltuklar: aralikDizisi(22, 26) }
          ]
        }))
      ],
      degerlendir: (harf, no) => {
        const darMi = harf === "A" || harf === "B";
        const bolge = darMi
          ? no <= 4 ? "Ön Sol" : no >= 19 ? "Ön Sağ" : "Ön Orta"
          : no <= 5 ? "Sol Kanat" : no >= 22 ? "Sağ Kanat" : "Orta Blok";
        if (harf === "A" || harf === "B" || harf === "C") {
          return { sinif: "yakin", mesaj: `${harf}${no} · ${bolge} — Dev perde görüş alanını aşar, boyun yorgunluğu oluşur.` };
        }
        if ((harf === "G" || harf === "H" || harf === "I") && no >= 9 && no <= 18) {
          return { sinif: "ideal", mesaj: `★ ${harf}${no} · ${bolge} — Göz hizası tam merkezde, görüntü ve lazer ses odağı maksimum.` };
        }
        return { sinif: "standart", mesaj: `${harf}${no} · ${bolge} — Dik stadyum eğimiyle engelsiz ve net görüş.` };
      }
    }
  };

  const kapiSatiriOlustur = (yon, altMi) => {
    if (!yon || (!yon.sol && !yon.sag)) return null;
    const satir = document.createElement("div");
    satir.className = altMi ? "harita-kapi-satir harita-kapi-alt" : "harita-kapi-satir";
    satir.setAttribute("aria-hidden", "true");

    const sol = document.createElement("span");
    sol.className = yon.sol ? "harita-kapi-yon" : "harita-kapi-yon harita-kapi-bos";
    sol.textContent = yon.sol || ".";

    const sag = document.createElement("span");
    sag.className = yon.sag ? "harita-kapi-yon" : "harita-kapi-yon harita-kapi-bos";
    sag.textContent = yon.sag || ".";

    satir.appendChild(sol);
    satir.appendChild(sag);
    return satir;
  };

  const koltukRadarlari = document.querySelectorAll(".koltuk-radari");

  koltukRadarlari.forEach((radar) => {
    const salonAnahtar = (radar.dataset.salonHarita || "").trim();
    const haritaVeri = SALON_HARITALARI[salonAnahtar];
    const mevcutIzgara = radar.querySelector(".radar-sira-izgara");

    const bilgiSatiri = document.createElement("p");
    bilgiSatiri.className = "radar-canli-bilgi";
    bilgiSatiri.setAttribute("aria-live", "polite");

    if (haritaVeri && mevcutIzgara) {
      const sahneSarici = document.createElement("div");
      sahneSarici.className = haritaVeri.screenxYanPerde
        ? `harita-sahne-sarici harita-screenx-sahne ${haritaVeri.sinif}`
        : `harita-sahne-sarici ${haritaVeri.sinif}`;

      if (haritaVeri.screenxYanPerde) {
        const solYan = document.createElement("div");
        solYan.className = "harita-yan-perde harita-yan-perde-sol";
        solYan.setAttribute("aria-hidden", "true");
        solYan.innerHTML = "<span>270° SOL PERDE</span>";

        const sagYan = document.createElement("div");
        sagYan.className = "harita-yan-perde harita-yan-perde-sag";
        sagYan.setAttribute("aria-hidden", "true");
        sagYan.innerHTML = "<span>270° SAĞ PERDE</span>";

        sahneSarici.appendChild(solYan);
        sahneSarici.appendChild(sagYan);
      }

      const ustYonSatir = kapiSatiriOlustur(haritaVeri.ustYon, false);
      if (ustYonSatir) sahneSarici.appendChild(ustYonSatir);

      const govde = document.createElement("div");
      govde.className = "harita-govde";

      const koltukButonlari = [];
      let varsayilanButon = null;

      const koltukButonuOlustur = (harf, no) => {
        const bilgi = haritaVeri.degerlendir(harf, no);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "harita-koltuk";
        if (bilgi.sinif === "ideal") btn.classList.add("harita-koltuk-ideal");
        else if (bilgi.sinif === "yakin") btn.classList.add("harita-koltuk-yakin");
        else if (bilgi.sinif === "sweetbox") btn.classList.add("harita-koltuk-sweetbox");

        const kod = `${harf}${no}`;
        btn.dataset.kod = kod;
        btn.dataset.not = bilgi.mesaj;
        btn.setAttribute("aria-label", `${kod} koltuğu — ${bilgi.mesaj}`);
        btn.setAttribute("aria-pressed", "false");
        btn.title = kod;
        if (haritaVeri.numaraGoster) {
          btn.textContent = String(no);
        }

        if (kod === haritaVeri.varsayilan) {
          varsayilanButon = btn;
        }
        koltukButonlari.push(btn);
        return btn;
      };

      haritaVeri.satirlar.forEach((satir) => {
        if (satir.tip === "yatay-koridor") {
          const ara = document.createElement("div");
          ara.className = "harita-yatay-koridor";
          ara.setAttribute("aria-hidden", "true");
          ara.textContent = satir.etiket || "KORİDOR";
          govde.appendChild(ara);
          return;
        }

        const satirEl = document.createElement("div");
        satirEl.className = satir.dar ? "harita-sira-satir harita-sira-dar" : "harita-sira-satir";

        const solHarf = document.createElement("span");
        solHarf.className = "harita-harf";
        solHarf.setAttribute("aria-hidden", "true");
        solHarf.textContent = satir.harf;

        const koltukAlani = document.createElement("div");
        koltukAlani.className = "harita-koltuklar";

        satir.bolumler.forEach((bolum) => {
          if (bolum.tip === "koridor") {
            const koridor = document.createElement("span");
            koridor.className = "harita-koridor";
            koridor.setAttribute("aria-hidden", "true");
            koltukAlani.appendChild(koridor);
          } else if (bolum.tip === "cift" || bolum.tip === "sweetbox") {
            const cift = document.createElement("div");
            cift.className = bolum.tip === "sweetbox" ? "harita-cift-grup harita-sweetbox-grup" : "harita-cift-grup";
            bolum.koltuklar.forEach((no) => cift.appendChild(koltukButonuOlustur(satir.harf, no)));
            koltukAlani.appendChild(cift);
          } else if (bolum.tip === "platform") {
            const plat = document.createElement("div");
            plat.className = "harita-platform-dortlu";
            bolum.koltuklar.forEach((no) => plat.appendChild(koltukButonuOlustur(satir.harf, no)));
            koltukAlani.appendChild(plat);
          } else if (bolum.tip === "seri") {
            bolum.koltuklar.forEach((no) => koltukAlani.appendChild(koltukButonuOlustur(satir.harf, no)));
          }
        });

        const sagHarf = document.createElement("span");
        sagHarf.className = "harita-harf";
        sagHarf.setAttribute("aria-hidden", "true");
        sagHarf.textContent = satir.harf;

        satirEl.appendChild(solHarf);
        satirEl.appendChild(koltukAlani);
        satirEl.appendChild(sagHarf);
        govde.appendChild(satirEl);
      });

      sahneSarici.appendChild(govde);

      const altYonSatir = kapiSatiriOlustur(haritaVeri.altYon, true);
      if (altYonSatir) sahneSarici.appendChild(altYonSatir);

      mevcutIzgara.replaceWith(sahneSarici);
      radar.appendChild(bilgiSatiri);

      let seciliButon = null;

      const secimiUygula = (buton) => {
        if (seciliButon && seciliButon !== buton) {
          seciliButon.classList.remove("secili");
          seciliButon.setAttribute("aria-pressed", "false");
        }
        seciliButon = buton;
        buton.classList.add("secili");
        buton.setAttribute("aria-pressed", "true");
        bilgiSatiri.textContent = buton.dataset.not || "";
      };

      koltukButonlari.forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
          bilgiSatiri.textContent = btn.dataset.not || "";
        });
        btn.addEventListener("focus", () => {
          bilgiSatiri.textContent = btn.dataset.not || "";
        });
        btn.addEventListener("click", () => {
          secimiUygula(btn);
        });
      });

      sahneSarici.addEventListener("mouseleave", () => {
        if (seciliButon) {
          bilgiSatiri.textContent = seciliButon.dataset.not || "";
        }
      });

      if (varsayilanButon) {
        secimiUygula(varsayilanButon);
      } else {
        bilgiSatiri.textContent = "Haritadaki herhangi bir koltuğa tıklayarak o koltuğa özel açı ve konfor notunu görebilirsiniz.";
      }
      return;
    }

    /* Yedek (data-salon-harita olmayan şemalar için) */
    const bloklar = radar.querySelectorAll(".radar-blok");
    if (bloklar.length === 0) return;

    bilgiSatiri.textContent = "Haritadaki koltuk bloklarını seçerek (tıklama veya Enter/Space) sıraya özel notu görebilirsiniz.";
    radar.appendChild(bilgiSatiri);

    bloklar.forEach((blok) => {
      if (blok.tagName !== "BUTTON") {
        blok.setAttribute("tabindex", "0");
        blok.setAttribute("role", "button");
      }
      blok.setAttribute("aria-pressed", "false");

      let mesaj = (blok.dataset.not || "").trim();
      if (!mesaj) {
        mesaj = "Standart Bölge: Dengeli görüş açısı, hafif yan veya üst perspektif.";
        if (blok.classList.contains("radar-blok-ideal")) {
          mesaj = "★ İdeal Radar Bölgesi: Perde tam göz hizasında, ses dengesi ve görüntü bütünlüğü maksimum.";
        } else if (blok.classList.contains("radar-blok-yakin")) {
          mesaj = "Dikkat Bölgesi: Perdeye çok yakın veya dik yan açı; boyun açısı yorucu olabilir.";
        }
      }
      if (!blok.getAttribute("aria-label")) {
        blok.setAttribute("aria-label", mesaj);
      }

      const notuGoster = () => {
        bilgiSatiri.textContent = mesaj;
      };

      const bloguSec = () => {
        bloklar.forEach((diger) => {
          const secili = diger === blok;
          diger.classList.toggle("secili", secili);
          diger.setAttribute("aria-pressed", secili ? "true" : "false");
        });
        notuGoster();
      };

      blok.addEventListener("mouseenter", notuGoster);
      blok.addEventListener("focus", notuGoster);
      blok.addEventListener("click", bloguSec);
      blok.addEventListener("keydown", (olay) => {
        if (olay.key === "Enter" || olay.key === " ") {
          olay.preventDefault();
          bloguSec();
        }
      });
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
      window.scrollTo({ top: 0, behavior: hareketAzaltTercihi() ? "auto" : "smooth" });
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

  const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const alanGecerliMi = (alan) => {
    if (!alan || !alan.matches || !alan.matches(".form-girdi, .form-secim, .form-metin-alani")) {
      return true;
    }

    alan.setCustomValidity("");
    const deger = String(alan.value || "").trim();

    if (alan.hasAttribute("required") && deger === "") {
      alan.setCustomValidity("Bu alan boş bırakılamaz.");
    } else if (alan.type === "email" && deger !== "" && !EPOSTA_DESENI.test(deger)) {
      alan.setCustomValidity("Lütfen geçerli bir alan adı ve uzantı içeren e-posta adresi girin.");
    }

    const gecersiz = !alan.validity.valid;
    alan.classList.toggle("hatali-alan", gecersiz);
    if (gecersiz) {
      alan.setAttribute("aria-invalid", "true");
    } else {
      alan.removeAttribute("aria-invalid");
    }
    return !gecersiz;
  };

  if (deneyimFormu && sonucKutusu) {
    deneyimFormu.noValidate = true;

    if (dosyaGirdisi) {
      dosyaGirdisi.addEventListener("change", () => {
        dosyaGecerliMi(dosyaGirdisi);
      });
    }

    deneyimFormu.addEventListener(
      "blur",
      (olay) => {
        const alan = olay.target;
        if (alan && alan.matches && alan.matches(".form-girdi, .form-secim, .form-metin-alani")) {
          alanGecerliMi(alan);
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
      const alan = olay.target;
      if (alan && alan.matches && alan.matches(".form-girdi, .form-metin-alani")) {
        alan.setCustomValidity("");
        const deger = String(alan.value || "").trim();
        const gecerli =
          (!alan.hasAttribute("required") || deger !== "") &&
          (alan.type !== "email" || EPOSTA_DESENI.test(deger)) &&
          alan.validity.valid;
        if (gecerli) {
          alan.classList.remove("hatali-alan");
          alan.removeAttribute("aria-invalid");
        }
      }
    });

    deneyimFormu.addEventListener("change", (olay) => {
      if (olay.target !== dosyaGirdisi) {
        alanGecerliMi(olay.target);
      }
    });

    deneyimFormu.addEventListener("submit", (olay) => {
      olay.preventDefault();

      const zorunluAlanlar = deneyimFormu.querySelectorAll(".form-girdi, .form-secim, .form-metin-alani");
      let ilkHataliAlan = null;

      zorunluAlanlar.forEach((alan) => {
        const gecerli = alanGecerliMi(alan);
        if (!gecerli && !ilkHataliAlan) {
          ilkHataliAlan = alan;
        }
      });

      if (ilkHataliAlan) {
        sonucKutusu.hidden = true;
        ilkHataliAlan.focus();
        return;
      }

      if (!dosyaGecerliMi(dosyaGirdisi)) {
        sonucKutusu.hidden = true;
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
        `Önizleme gönderimi doğrulandı — Teşekkürler ${adSoyad}! ${ilce} / ${sinemaAdi} (${format}, ${koltukNo}) için formunuz istemci tarafında kontrol edildi. (Not: Statik demo sürümünde veriler ve fotoğraflar bir sunucuya kaydedilmez.)`;
      sonucKutusu.hidden = false;
      sonucKutusu.scrollIntoView({ behavior: hareketAzaltTercihi() ? "auto" : "smooth", block: "nearest" });
    });

    deneyimFormu.addEventListener("reset", () => {
      if (dosyaGirdisi) dosyaGirdisi.setCustomValidity("");
      onizlemeTemizle();
      const alanlar = deneyimFormu.querySelectorAll(".form-girdi, .form-secim, .form-metin-alani, .form-dosya-girdi");
      alanlar.forEach((alan) => {
        alan.setCustomValidity("");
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

  /* 7. DETAY SAYFASI — AÇILIR SİNEMA LİSTESİ PANELİ */
  const sinemaAcButonlar = document.querySelectorAll(".detay-sinema-buton[aria-controls]");

  sinemaAcButonlar.forEach((buton) => {
    const panelId = buton.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    buton.addEventListener("click", () => {
      const acik = buton.getAttribute("aria-expanded") === "true";
      buton.setAttribute("aria-expanded", acik ? "false" : "true");
      panel.hidden = acik;
    });

    panel.addEventListener("keydown", (olay) => {
      if (olay.key === "Escape") {
        buton.setAttribute("aria-expanded", "false");
        panel.hidden = true;
        buton.focus();
      }
    });
  });

  /* 8. DETAY SAYFASI — EDİTORYAL FOTOĞRAF LIGHTBOX (<dialog>) */
  const galeriOgeleri = Array.from(document.querySelectorAll(".tam-perde-kapsayici, .bento-kare"));

  if (galeriOgeleri.length > 0 && typeof HTMLDialogElement !== "undefined") {
    const fotograflar = galeriOgeleri
      .map((oge) => {
        const img = oge.querySelector("img");
        if (!img) return null;
        const baslikEl = oge.querySelector(".bento-baslik, .tam-perde-altyazi strong");
        return {
          oge,
          src: img.getAttribute("src") || "",
          alt: img.getAttribute("alt") || "",
          baslik: baslikEl ? baslikEl.textContent.trim() : img.getAttribute("alt") || ""
        };
      })
      .filter(Boolean);

    if (fotograflar.length > 0) {
      const dialog = document.createElement("dialog");
      dialog.className = "foto-lightbox";
      dialog.setAttribute("aria-label", "Fotoğraf büyütülmüş görünümü");

      const ic = document.createElement("div");
      ic.className = "lightbox-ic";

      const kapatBtn = document.createElement("button");
      kapatBtn.type = "button";
      kapatBtn.className = "lightbox-kapat";
      kapatBtn.setAttribute("aria-label", "Kapat");
      kapatBtn.textContent = "✕";

      const oncekiBtn = document.createElement("button");
      oncekiBtn.type = "button";
      oncekiBtn.className = "lightbox-yon lightbox-onceki";
      oncekiBtn.setAttribute("aria-label", "Önceki fotoğraf");
      oncekiBtn.textContent = "‹";

      const sonrakiBtn = document.createElement("button");
      sonrakiBtn.type = "button";
      sonrakiBtn.className = "lightbox-yon lightbox-sonraki";
      sonrakiBtn.setAttribute("aria-label", "Sonraki fotoğraf");
      sonrakiBtn.textContent = "›";

      const imgEl = document.createElement("img");
      imgEl.className = "lightbox-gorsel";
      imgEl.alt = "";

      const altBar = document.createElement("div");
      altBar.className = "lightbox-alt-bar";

      const sayacEl = document.createElement("span");
      sayacEl.className = "lightbox-sayac";

      const baslikEl = document.createElement("span");
      baslikEl.className = "lightbox-baslik";

      altBar.appendChild(sayacEl);
      altBar.appendChild(baslikEl);
      ic.appendChild(imgEl);
      ic.appendChild(altBar);
      dialog.appendChild(kapatBtn);
      if (fotograflar.length > 1) {
        dialog.appendChild(oncekiBtn);
        dialog.appendChild(sonrakiBtn);
      }
      dialog.appendChild(ic);
      document.body.appendChild(dialog);

      let aktifIndeks = 0;

      const goster = (indeks) => {
        aktifIndeks = (indeks + fotograflar.length) % fotograflar.length;
        const secili = fotograflar[aktifIndeks];
        imgEl.src = secili.src;
        imgEl.alt = secili.alt;
        baslikEl.textContent = secili.baslik;
        const no = String(aktifIndeks + 1).padStart(2, "0");
        const top = String(fotograflar.length).padStart(2, "0");
        sayacEl.textContent = `${no} / ${top}`;
      };

      const ac = (indeks) => {
        goster(indeks);
        if (!dialog.open) {
          dialog.showModal();
        }
      };

      fotograflar.forEach((f, idx) => {
        const tetik = f.oge.classList.contains("tam-perde-kapsayici")
          ? f.oge.querySelector(".tam-perde-gorsel-alan") || f.oge
          : f.oge;
        if (tetik.classList.contains("tam-perde-gorsel-alan")) {
          tetik.classList.add("tam-perde-tiklanabilir");
        }
        tetik.setAttribute("tabindex", "0");
        tetik.setAttribute("role", "button");
        tetik.setAttribute("aria-label", `${f.baslik} — büyüt`);

        tetik.addEventListener("click", () => ac(idx));
        tetik.addEventListener("keydown", (olay) => {
          if (olay.key === "Enter" || olay.key === " ") {
            olay.preventDefault();
            ac(idx);
          }
        });
      });

      kapatBtn.addEventListener("click", () => dialog.close());
      oncekiBtn.addEventListener("click", () => goster(aktifIndeks - 1));
      sonrakiBtn.addEventListener("click", () => goster(aktifIndeks + 1));

      dialog.addEventListener("click", (olay) => {
        if (olay.target === dialog || olay.target === ic) {
          dialog.close();
        }
      });

      dialog.addEventListener("keydown", (olay) => {
        if (olay.key === "ArrowLeft" && fotograflar.length > 1) {
          olay.preventDefault();
          goster(aktifIndeks - 1);
        } else if (olay.key === "ArrowRight" && fotograflar.length > 1) {
          olay.preventDefault();
          goster(aktifIndeks + 1);
        }
      });
    }
  }
});
