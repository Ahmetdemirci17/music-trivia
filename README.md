# Music Trivia

> **Dinle. Hisset. Çal.** — Gerçek akustik enstrüman sesleriyle tek notadan 6 notalık melodilere uzanan, enstrüman çizimi üzerinde doğrudan oynanan Web & Android (Capacitor) kulak eğitimi oyunu.

![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20PWA%20%7C%20Android%20APK-0a84ff?style=flat-square)
![Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API%20%2B%20FluidR3__GM-30d158?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-Vanilla%20ES%20Modules%20%7C%20SVG%20%7C%20Capacitor-1c1c1e?style=flat-square)

---

## Ekran Görüntüleri

### Ana Ekran (Masaüstü — Apple Dark Studio Arayüzü)
Siyah zemin üzerinde kar yağışı tarzında süzülen parlak `♪` notaları, buzlu cam üst çubuk ve 5 enstrüman kartı.

![Ana Ekran](docs/screenshots/home-desktop.png)

### Mobil Oyun Ekranı (`390×844`)
Dokunmatik uyumlu interaktif enstrüman çizimi, melodi slotları ve mobil güvenli alan (`safe-area`) desteği.

<p align="center">
  <img src="docs/screenshots/play-mobile.png" alt="Mobil Oyun Ekranı" width="320" />
</p>

---

## Öne Çıkan Özellikler

- **Gerçek Akustik Enstrüman Sesleri (`FluidR3_GM` & `Tone.js Acoustic Kit`):** 6 enstrümana ait **51 adet gerçek MP3 kaydı** (`www/assets/sounds/`, toplam ~1 MB) yerel olarak gömülüdür. İnternet bağlantısı olmadan hem tarayıcıda hem Android APK içinde sıfır gecikmeyle çalışır.
- **6 Enstrüman & İnteraktif SVG Çizimleri:** Oyuncu dinlediği notaları veya ritimleri doğrudan ilgili enstrümanın çizimi üzerinde görür ve dokunarak çalar:
  - **Piyano:** Beyaz ve siyah tuşlardan oluşan tam oktav klavye (`Do4–Do5`).
  - **Ksilofon:** Renkli, kademeli ahşap çubuklar (`Do5–Do6`).
  - **Akustik Gitar:** 6 telli klavye ve perde pozisyonları üzerinde nota rozetleri (`Mi3–Mi4`).
  - **Yan Flüt:** Gövde ve nota tuş pozisyonları (`Do5–Do6`).
  - **Keman:** 4 telli (`Sol - Re - La - Mi`) keman klavyesi ve parmak pozisyonları.
  - **Bateri (Drum Kit):** Gerçek akustik davul seti (`Kick`, `Trampet`, `Hi-Hat`, `Tom 1`, `Tom 2`, `Alt Tom`).
- **36 Aşamalı Bölüm (6 Enstrüman × 6 Bölüm):** Tek notadan 6 notalık karmaşık melodilere / ritim kalıplarına kadar kademeli kulak eğitimi.
- **Dinamik Kar Yağışı Arka Planı & Kaydırmasız Mobil Arayüz:** Ana sayfada beyaz `♪` notaları, seçilen her enstrümanın bölüm ve oyun ekranlarında ise o enstrümanın kendi beyaz simgeleri süzülür; mobil görünümde hem ana sayfa hem bölüm seçimi tek ekrana (**2×3 Bento**) sığar.
- **Öğretici Geri Bildirim:** Yanlış cevap verildiğinde doğru melodi enstrüman çizimi üzerinde altın vurguyla tek tek çalınarak gösterilir.
- **Serbest Çalma (Pratik) Modu:** Her enstrümanda puan kaygısı olmadan özgürce nota ve tını pratiği.
- **Kişiselleştirilebilir Ayarlar:** `Do-Re-Mi` / `C-D-E` / `İkisi` nota gösterimi, melodi hızı (`Yavaş / Normal / Hızlı`), ses seviyesi, nota etiketlerini gizleme (zor mod) ve tüm bölümlere serbest erişim.

---

## Bölüm İlerleme Yapısı

Her enstrümanda **6 bölüm** ve bölüm başına **5 soru** bulunur. Performansa göre **1–3 yıldız** kazanılır ve bir sonraki bölüm açılır:

| Bölüm | Başlık | Nota Sayısı | İçerik |
| :---: | --- | :---: | --- |
| **1** | İlk Sesler | `1 nota` | Temel nota havuzundan tek nota tanıma |
| **2** | İkili Aralıklar | `2 nota` | Peş peşe 2 notalık kısa aralıklar |
| **3** | Üçlü Motifler | `3 nota` | 3 notalık akor kırılımları ve motifler |
| **4** | Dörtlü Cümleler | `4 nota` | 4 notalık melodik cümleler |
| **5** | Melodi Ustası | `5 nota` | 5 notalık zengin melodiler |
| **6** | Virtüöz | `6 → 10 nota` | Giderek uzayan ve `1.15× → 1.95×` hızlanan, 3 can + rekor takipli sonsuz ustalık sınavı |

---

## Hızlı Başlangıç (Tarayıcı)

Sıfır derleme ve sıfır bağımlılıkla doğrudan yerel sunucu üzerinden çalıştırabilirsiniz:

```bash
git clone https://github.com/Ahmetdemirci17/music-trivia.git
cd music-trivia
python3 -m http.server 8080 --directory www
```

Tarayıcıda **`http://localhost:8080`** adresini açın.

---

## Android APK Oluşturma (Capacitor)

Proje, `www/` kök klasörü, `capacitor.config.json`, `manifest.json` ve çevrimdışı Service Worker (`sw.js`) ile doğrudan **Capacitor Android** paketlemesine hazırdır.

**Gereksinimler:** Node.js (v18+) ve Android Studio (Android SDK)

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio açıldığında **Build → Build Bundle(s) / APK(s) → Build APK(s)** adımıyla `.apk` çıktısını üretebilirsiniz. `www/` içinde yaptığınız değişiklikleri mobil projeye aktarmak için `npx cap sync android` yeterlidir.

---

## Proje Mimarisi

```text
music-trivia/
├── package.json                  # Capacitor bağımlılıkları ve yardımcı scriptler
├── capacitor.config.json         # Android APK yapılandırması (webDir: "www")
├── docs/screenshots/             # Masaüstü ve mobil ekran görüntüleri
└── www/                          # Web & Mobil ortak uygulama kökü
    ├── index.html                # Mobil-öncelikli uygulama kabuğu
    ├── manifest.json             # PWA manifest
    ├── sw.js                     # Network-first çevrimdışı Service Worker
    ├── assets/sounds/            # 5 enstrüman × 45 gerçek FluidR3_GM MP3 kaydı
    ├── css/
    │   ├── tokens.css            # Apple Dark Studio renk ve tema değişkenleri
    │   ├── layout.css            # Duyarlı düzen, kar yağışı nota animasyonu, iOS kontrolleri
    │   └── instruments.css       # SVG etkileşim ve vurgulama stilleri
    └── js/
        ├── main.js               # Uygulama giriş noktası, yönlendirici ve arka plan efektleri
        ├── audio/audioEngine.js  # Web Audio API örnek yükleyici ve zamanlanmış melodi motoru
        ├── data/                 # Nota teorisi, enstrüman tanımları ve 5×6 bölüm üretici
        ├── instruments/          # 5 interaktif SVG enstrüman çizimi ve ortak arayüz
        ├── state/                # Oyun durum makinesi ve kalıcı ilerleme kaydı
        └── ui/                   # Ana ekran, bölüm haritası, oyun ekranı, ayarlar ve vektör ikonlar
```

---

## Ses Kaynakları & Lisans

- Akustik enstrüman örnekleri, açık kaynaklı [FluidR3_GM (midi-js-soundfonts)](https://github.com/gleitz/midi-js-soundfonts) ve [Tone.js Audio (acoustic-kit)](https://github.com/Tonejs/audio) kütüphanelerinden alınmıştır.
