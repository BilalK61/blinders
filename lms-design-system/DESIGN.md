# LMS Tasarım Sistemi

Öğrenme platformları (LMS), panolar ve yönetim ekranları için taşınabilir bir tasarım dili. Herhangi bir
framework'e bağlı değildir: React, Vue, Svelte, düz HTML ya da Tailwind ile kullanılabilir.

**Renkler projeye göre değişir; geri kalan her şey (yerleşim, ölçüler, köşeler, yazı, bileşenler, hareket) sabittir.**
Yeni bir projede yalnızca `tokens.css` içindeki renk değerlerini markaya göre doldurursun.

Kullanım: bu klasördeki `DESIGN.md` ve `tokens.css` dosyalarını yeni projenin köküne kopyala. Yapay zekâ ajanlarına
"görünümle ilgili her işten önce DESIGN.md'yi oku; renk kodunu yalnızca tokens.css'e yaz" demen yeterli.

---

## 1. Karakter

- **Sade, ferah, güven veren.** Açık gri sayfa zemini üzerinde beyaz kartlar; tek bir vurgu rengi.
- **Uygulama hissi:** solda sabit ikon menüsü (rail), telefonda altta sekme çubuğu. Sayfalar tam genişlik.
- **Vurgu rengi az kullanılır:** birincil buton, link, aktif sekme çizgisi, ikon kutuları. Büyük vurgu rengi alanı yok.
- **Kenarlık > gölge.** Kartlar 1 px açık kenarlık ve çok hafif gölgeyle ayrılır; derin gölge yok.
- **Yasak:** cam efekti (glassmorphism), yıldızlı/gradyan arka plan, 3D kart, neon, dekoratif desen.
- **Hareket kısa ve yumuşak;** "hareketi azalt" seçen kullanıcıda hiç yok.
- **Gösteriş yalnızca tanıtım sayfasında** (fotoğraflı hero, büyük renk blokları). Giriş sonrası uygulama sade kalır.

---

## 2. Renkler

### 2.1 Roller

Renkler rol adıyla tanımlanır, renk adıyla değil (`--accent`, `--orange` değil). Bileşenler yalnızca bu rolleri
kullanır; palet değişince tek değişen `tokens.css` olur.

| Token | Rol | Nerede |
|---|---|---|
| `--accent` | Markanın vurgu rengi | Birincil buton zemini, link, aktif sekme çizgisi, odak çizgisi, ilerleme dolgusu |
| `--accent-hover` | Vurgunun hover/basılı hali | Buton ve link hover |
| `--on-accent` | Vurgu üzerindeki yazı | Birincil buton yazısı |
| `--accent-soft` | Vurgunun çok açık tonu | İkon kutusu, seçili satır, bilgi bandı, "dikkat" kutusu, aktif menü öğesi |
| `--accent-tint` | Vurgunun açık tonu | Görselsiz kart kapağı, dikkat kutusu kenarı |
| `--ink` | Ana yazı | Gövde metni, başlıklar |
| `--muted` | İkincil yazı | Açıklama, etiket, tablo başlığı, pasif sekme |
| `--bg` | Sayfa zemini | Sayfa, tablo başlık satırı, hover satırı, takvim günleri |
| `--card` | Yüzey | Kart, menü, form alanı |
| `--border` | İnce çizgi | Kart kenarlığı, ayraçlar, sekme alt çizgisi |
| `--border-strong` | Belirgin çizgi | Form alanı ve ikincil buton kenarlığı |
| `--track` | Boş çubuk | İlerleme çubuğu zemini |
| `--success` / `--success-soft` | Başarı | Tamamlandı, aktif durum noktası / zemini |
| `--danger` / `--danger-soft` | Hata | Yalnızca hata ve silme |
| `--contrast` / `--on-contrast` / `--on-contrast-muted` | Sayfanın tek koyu yüzeyi | Video oynatıcı, öne çıkan "sıradaki" kartı, mobil sekme çubuğu |

### 2.2 Yeni bir proje için palet seçmek

1. **Vurguyu seç** (markanın ana rengi). Diğer tonları ondan türet:
   - `--accent-hover`: vurgunun %10–15 koyusu.
   - `--accent-soft`: vurgunun %4–6'sı beyazla karışmış hali (neredeyse beyaz).
   - `--accent-tint`: vurgunun %20–25'i beyazla karışmış hali.
   CSS ile: `color-mix(in oklab, var(--accent) 6%, white)`.
2. **`--ink`**: saf siyah değil; ya nötr koyu gri (`#1F2328` gibi) ya da vurgunun çok koyu tonu (yeşil markada koyu
   yeşil). Beyazla en az 12:1.
3. **Griler**: vurgu soğuksa hafif mavi-gri, sıcaksa nötr ya da hafif sıcak gri. `--muted` beyazla en az 4.5:1.
4. **`--success` ve `--danger` vurgudan ayrışmalı.** Vurgu kırmızı/turuncuysa hata rengi daha koyu ve daha kırmızı
   olur; vurgu yeşilse başarı rengi farklı bir yeşil tonu ya da mavi-yeşil olur.
5. **Kontrastı ölç:** `--on-accent` / `--accent` en az 4.5:1. Vurgu açıksa (sarı, açık turuncu, açık yeşil)
   butonda `--on-accent` koyu yazı olur, ya da buton için vurgunun koyu tonunu kullan.

### 2.3 Sabit kalanlar (palet ne olursa olsun)

Bu nötr değerler çoğu markada aynen çalışır; istersen griyi markaya göre hafif ısıt/soğut.

| Token | Açık tema | Koyu tema |
|---|---|---|
| `--bg` | `#F7F7F8` | `#111316` |
| `--card` | `#FFFFFF` | `#1A1D21` |
| `--ink` | `#1F2328` | `#ECEDEF` |
| `--muted` | `#63666A` | `#A3A7AD` |
| `--border` | `#E4E4E7` | `#2C3036` |
| `--border-strong` | `#C9C9CF` | `#3F444C` |
| `--track` | `#EDEDEF` | `#2C3036` |
| `--success` / `--success-soft` | `#1F7A4D` / `#EAF5EF` | `#4CC38A` / `#13301F` |
| `--danger` / `--danger-soft` | `#B42318` / `#FEF3F2` | `#F97066` / `#3A1A17` |

### 2.4 Koyu tema

- Kullanıcı seçer; seçim yoksa cihazın `prefers-color-scheme` ayarı geçerli.
- `--card` koyu gri, `--ink` açık olur; griler ters döner. Sayfa (`--bg`) karttan bir ton daha koyu.
- Vurgu aynı kalabilir ya da bir ton açılır (koyu zeminde en az 4.5:1). `--accent-hover` koyu temada **açık** ton olur.
- `--on-accent` koyu temada genelde **kart rengi** olur (açık vurgu + koyu yazı).
- `--accent-soft` / `--accent-tint`: vurgunun koyu zemine %10 / %25 karışmış hali.
- `--contrast` koyu temada `--bg`, `--on-contrast` ise `--ink` olur: sayfada beyaz leke kalmaz.
- Tek renkli kendi logon `filter: brightness(0) invert(1)` ile beyaz olur. Renkli logolar (partner, müşteri) için ayrı
  bir koyu tema dosyası kullan; filtreyle bozma.

### 2.5 Örnek paletler

Yalnızca örnek; projede kendi markanın renkleri kullanılır.

| Token | Turuncu (açık) | Turuncu (koyu) | Yeşil (açık) | Yeşil (koyu) |
|---|---|---|---|---|
| `--accent` | `#C2410C` | `#FF7A3D` | `#127A42` | `#3DD27F` |
| `--accent-hover` | `#9A3412` | `#FF9B6B` | `#053225` | `#6EE2A1` |
| `--on-accent` | `#FFFFFF` | `#1A1D21` | `#FFFFFF` | `#161D1A` |
| `--accent-soft` | `#FFF4ED` | `#2B1C14` | `#EFFBE4` | `#14261B` |
| `--accent-tint` | `#FFD8C2` | `#4A2B1B` | `#D4F7A8` | `#1F3B24` |
| `--ink` | `#1F2328` | `#ECEDEF` | `#053225` | `#E8EFEB` |
| `--bg` | `#F7F7F8` | `#111316` | `#F7F9F8` | `#0E1311` |

---

## 3. Tipografi

- **Tek aile.** Önerilen: Plus Jakarta Sans ya da Inter (ikisi de SIL OFL, ücretsiz). Proje başka bir font isterse
  ölçüler aynı kalır.
- Fontu **kendi sunucundan** servis et (`woff2`, `font-display: swap`). Google Fonts gibi CDN'ler AB'de GDPR sorunu
  çıkarabiliyor.
- Ağırlıklar: gövde 400, arayüz 500–600, buton 600, başlık 700, büyük rakam 800.

| Kullanım | Boyut | Ağırlık | Not |
|---|---|---|---|
| Sayfa başlığı | `1.5rem` (24px) | 700 | Arama ile aynı satırda, sola yaslı |
| Kart başlığı | `1rem` | 700 | Kartın içinde, ikonla yan yana |
| Ders/öğe kartı başlığı | `1.125rem` | 700 | |
| Gövde | `1rem` (16px), asla daha küçük değil | 400 | `line-height: 1.5` |
| Tablo | `.875rem` | 400 | Başlık hücresi `.75rem` 600, `--muted` |
| Küçük etiket / meta | `.8125rem` | 400–500 | `--muted` |
| Büyük rakam | `1.5rem` | 800 | `line-height: 1.2` |

Uzun metin (açıklama, ders içeriği) en fazla `48rem` genişlikte akar; sayfanın geri kalanı tam genişlik.

---

## 4. Ölçüler ve köşeler

- **Taban birim 4px;** sık kullanılanlar `.25 / .5 / .75 / .875 / 1 / 1.25 / 1.5 / 2rem`.
- Kart iç boşluğu `1.25rem` (telefonda `1rem`); kartlar arası `1rem`; sayfa yan boşluğu `1.5rem`.
- Tıklanabilir alan en az **44 × 44 px**.

| Öğe | Köşe |
|---|---|
| Buton, form alanı, açılır menü, uyarı, rozet | `--radius` 14px |
| Küçük buton | Tam yuvarlak (14px küçük butonda altıgen gibi durur) |
| Kart, istatistik kutusu, video oynatıcı | `--radius-card` 20px |
| İlerleme çubuğu | Tam yuvarlak |
| Sekmeler | **0** (köşesiz) |

---

## 5. Sayfa iskeleti (app shell)

```
┌────┬──────────────────────────────────────────────────────┐
│logo│  Sayfa başlığı                [ Ara...   ] (🔔)(💬)  │  ← başlık satırı: üstten 1.25rem, yükseklik 3.25rem
│ ▣  │  Sekme  Sekme  Sekme ─────────────────────── [ara]   │  ← sekmeler; sayfanın kendi araması satırın sağ ucunda
│ ▣  │ ┌──────┐┌──────┐┌──────┐┌──────┐                      │
│ ▣  │ │ 12   ││  7   ││  4   ││ 56%  │  ← istatistik satırı │
│ ▣  │ └──────┘└──────┘└──────┘└──────┘                      │
│    │ ┌─────────────────────────┐┌───────────────┐          │
│ ⚙  │ │ Kart                    ││ Yan sütun     │          │
│ ☾  │ └─────────────────────────┘└───────────────┘          │
│ (A)│                                                       │
└────┴──────────────────────────────────────────────────────┘
```

**Sol ikon menüsü (rail), 768px ve üstü**
- Kapalı `4.5rem` (72px), açık `15rem`. Logoya tıklayınca açılır; tercih kullanıcıda saklanır.
- Sıra: üstte logo (kapalıyken kare işaret, açıkken tam logo; arkasında plaka yok) → ana yerler (Pano, Keşfet,
  Derslerim, Takvim, Notlar, Yardım) → yönetim grubu (⚙ açılır menü, yalnızca yetkisi olana) → altta koyu/açık tema,
  destek, tercihler, avatar (+ açıkken kullanıcının adı).
- Açılıp kapanırken **ikonlar yerinde kalır**; yalnızca genişlik ve yazılar hareket eder (`width .25s`, linkler
  `justify-content: flex-start`, ikon sabit `1.25rem` genişlik).
- Aktif öğe `--accent-soft` zemin + `--accent` ikon. Kapalıyken adlar üzerine gelince tooltip olarak çıkar.
- Açılır menüler rail'in içinde kırpılmamalı (`overflow: clip` + `overflow-clip-margin`, ya da menüyü portal ile dışarı al).

**Mobil sekme çubuğu, 768px altı**
- Altta `4rem`, `--contrast` zemin, ikon + altında kısa etiket. Aktif öğe vurgu zeminli. En fazla 5 öğe.

**Başlık satırı**
- Ayrı bir üst bar yok: sayfa başlığı, genel arama ve bildirim/mesaj düğmeleri aynı satırda.
- Bildirim ve mesaj panelleri düğmenin altında açılan `24rem` kart; telefonda tam ekran.

**İçerik**
- Tam genişlik (rail'in yanından ekranın sonuna), yanlarda `1.5rem`.
- Panolar 12 sütunlu grid; kartlar `span 4 / 6 / 8`.

**Sağdan açılan çekmece** (ders içeriği, filtreler, ayrıntı paneli)
- En üstten başlar (`top: 0; height: 100dvh`), açılınca **başlık satırı dahil bütün sayfayı daraltır**, üstüne binmez.
- Kayarak açılır/kapanır: `right .3s`, sayfanın `margin-right` değeri de aynı sürede.

**Ayrıntı sayfası** (ders, etkinlik): ana sütun + sağda `~20rem` yan sütun (ilerleme, yaklaşan işler, puan kartı).
Telefonda yan sütun ana sütunun altına iner.

---

## 6. Bileşenler

**Buton**
- Birincil: `--accent` zemin, `--on-accent` yazı, 600, köşe 14px, yükseklik ≥ 44px. Hover `--accent-hover`, 1px
  yukarı kalkar ve hafif gölge alır; basılıyken `scale(.985)`. Geçişler `.15s`.
- İkincil: `--card` zemin, `1px --border-strong`, `--ink` yazı; hover'da kenarlık `--accent`.
- Metin butonu / link: `--accent`, alt çizgisiz; hover `--accent-hover`.
- Tehlikeli eylem: `--danger`. Vurgu rengi hata için kullanılmaz.

**Form alanı**
- `--card` zemin, `1px --border-strong`, köşe 14px, etiket alanın **üstünde**.
- Uzun formlarda her bölüm bir kart, alanlar alt alta.
- Hata mesajı `--danger`, alanın altında.

**Odak (focus)**
- Fareyle tıklamada iz yok (`:focus-visible`).
- Klavyede ikon düğmelerinde `2px --accent` çizgi; buton ve form alanlarında `1px`, hover kenarlığı gibi.

**Sekmeler**
- Kenarlıksız, köşesiz düz yazı; satırın altında `1px --border`.
- Pasif `--muted`, aktif `--ink` + altında **3px `--accent`** çizgi.
- Sayfaya özel arama varsa sekme satırının sağ ucuna sabitlenir.

**Kart**
- `--card` zemin, `1px --border`, köşe 20px, `--shadow-sm`, iç boşluk `1.25rem`.
- Başlık satırı: ikon + `1rem` 700 başlık, altında `1rem` boşluk. Sağda "Tümü →" gibi metin linki olabilir.
- Boş kart gösterilmez; içerik yoksa tek satır `--muted` boş durum metni.

**İstatistik kutusu**
- Yatay: solda `2.75rem` kare ikon kutusu (`--accent-soft` zemin, `--accent` ikon, köşe 14px); sağda büyük rakam
  (`1.5rem` 800) ve altında `.8125rem --muted` etiket.
- Kutu: `--card`, `1px --border`, köşe 20px, `1rem 1.25rem` boşluk.
- Dikkat isteyen rakam: zemin `--accent-soft`, kenarlık `--accent-tint`, rakam `--accent`.
- 4–5 kutu yan yana; telefonda 2'li grid.

**Tablo**
- Kenarlıksız, `.875rem`.
- Başlık satırı `--bg` zemin, `.75rem` 600 `--muted`, `nowrap`.
- Satırlar arasında `1px --border`, hover `--bg`. Hücre `.875rem 1rem`.
- İlk sütunda ad 600 `--ink` (link hover'da `--accent`), altında `--muted` meta satırı (kod, e-posta).
- Durum noktası: `.5rem` daire; aktif `--success`, değilse `--border`. Yanında yazı da olur.
- Dar ekranda tablo yatay kaydırılan bir kabın içinde.

**İlerleme çubuğu**
- `.375rem` yükseklik, tam yuvarlak, zemin `--track`, dolgu `--accent` (tamamlandıysa `--success`). Yanında yüzde.

**Ders/öğe kartı**
- Üstte kapak: görsel ya da `--accent-tint` zemin üzerinde baş harfler.
- Kapakta etkinlik sayısı, üstte tür etiketi; kayıtlıysa sağ üstte favori yıldızı.
- Başlık `1.125rem` 700, altında ilerleme çubuğu ve eylem butonu (Başla / Devam et / Görüntüle).
- Hover'da kart **3px yukarı** kalkar, başlık `--accent` olur.

**Etiket / rozet / kod**
- Köşe 14px (oval değil), `.75rem` 600. `--accent-soft` + `--accent` ya da `--bg` + `--muted`.

**Uyarı / bilgi bandı**
- `--accent-soft` zemin, `--ink` yazı, köşe 14px. Başarı `--success-soft` + `--success`, hata `--danger-soft` + `--danger`.

**Açılır menü / panel**
- `--card`, `1px --border`, köşe 14px, `--shadow`. Öğeler 44px yüksek, hover `--bg`.

**Koyu yüzey** (video oynatıcı, öne çıkan kart, mobil sekme çubuğu)
- `--contrast` zemin, `--on-contrast` yazı. Bir sayfada genelde bir tane.

**Video oynatıcı + işaretler**
- Oynatıcı `--contrast` zeminli, köşe 20px.
- Altında kart: not alanı + "İşaretle 0:07" butonu; liste satırında zaman rozeti, not, sil ikonu.
- Satıra tıklayınca video o saniyeye gider.

**Oyunlaştırma kartı** (puan / seviye)
- Yan sütunda kart: seviye rozeti, toplam puan (büyük rakam), sonraki seviyeye ilerleme çubuğu, sıralama, son
  kazanılanlar listesi.

**Takvim**
- Her gün yuvarlak köşeli `--bg` kutu. Bugün `--accent-soft` zemin, gün numarası `--accent` daire içinde.
- Etkinlikler türünün renginde kısa çizgili satırlar.

**İkonlar**
- Çizgili (outline) set: Lucide (ya da benzeri ince çizgili set).
- Rail'de `1.25rem`, kartta `1rem`. Dolu ikon yalnızca durum bildirir (ör. okunmamış bildirim).

---

## 7. Hareket

| Ne | Nasıl |
|---|---|
| Hover renk geçişi | `.15s ease` |
| Menü / panel açılışı | `pop`: opaklık 0→1, ölçek .96→1, 6px yukarıdan; `--ease-spring`, ~.26s |
| Sayfa blokları | `rise`: opaklık 0→1, 12px aşağıdan; `--ease-out`, ~.5s; kardeşler **50ms** arayla (en fazla 8 adım) |
| Grafikler | Çubuklar `scale` ile büyür, halkalar `stroke-dasharray` ile çizilir |
| Kart hover | 3px yukarı, `.2s --ease-out`, gölge biraz derinleşir |
| Rail aç/kapa | `width .25s --ease-std` |
| Çekmece aç/kapa | `right .3s --ease-std` + içerik `margin-right` aynı süre |

Animasyon kalıpları `tokens.css` içinde hazır.

---

## 8. Erişilebilirlik

- Metin/zemin en az **4.5:1**; büyük başlık 3:1. Yeni bir zemin/yazı eşleşmesi kontrast ölçülmeden eklenmez.
- Gövde metni ≥ 16px; dokunma hedefi ≥ 44px.
- Yalnızca renkle bilgi verilmez (durum noktasının yanında yazı da olur).
- İkon-only düğmelerde `aria-label`; dekoratif ikonlarda `aria-hidden="true"`.
- Bölümler `<section aria-labelledby>`; tablolarda `<th scope="col">`.
- `prefers-reduced-motion: reduce` seçiliyse animasyon ve geçiş yok.

---

## 9. Kurallar

1. Renk kodu yalnızca `tokens.css` içinde. Bileşen dosyalarında `#...` / `rgb()` yok. Kontrol:
   `grep -rnE '#[0-9A-Fa-f]{3,8}\b|rgba?\(' src --include=*.css | grep -v tokens.css` boş olmalı.
2. Rol adlı tokenlar; palet değişince yalnızca `tokens.css` değişir.
3. Her yeni ekran açık **ve** koyu temada, masaüstü **ve** 375px genişlikte kontrol edilir.
4. Vurgu rengi bir ekranda az yerde: birincil buton, aktif sekme, ikon kutuları, linkler.
5. Ölçüler, köşeler ve yerleşim projeden projeye değişmez; değişen marka rengi ve logodur.
