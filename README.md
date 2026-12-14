# Puantaj ve Maaş Takip

Personelin aylık puantajını, maaşını, fazla mesaisini, avanslarını ve yıllık izinlerini tutan tek dosyalık web uygulaması.

## Masaüstü uygulaması (Windows)
1. [İndirme sayfasından](../../releases/tag/masaustu) **Puantaj-Kurulum-….exe** dosyasını indirin ve çift tıklayın.
2. Windows "Bilgisayarınız korundu" uyarısı çıkarsa **Ek bilgi → Yine de çalıştır** deyin (program imzasız olduğu için bu uyarı normaldir).
3. Kurulumdan sonra masaüstündeki **Puantaj ve Maaş Takip** simgesiyle açın.

Kurmadan kullanmak için **Puantaj-Tasinabilir-….exe** dosyası da var (USB bellekte taşınabilir).

- Veriler `Belgeler\Puantaj Verileri\veriler.json` dosyasında tutulur.
- Program her gün ilk açılışta `Belgeler\Puantaj Verileri\Yedekler` klasörüne otomatik yedek alır (son 60 gün).
- Tarayıcı sürümünde girilmiş veriler varsa: tarayıcıda **Ayarlar / Yedek → Yedek indir**, sonra masaüstü uygulamasında **Yedekten geri yükle**.

Geliştirici notu: `npm install` ve `npm start` ile çalışır. `index.html`, `desktop/` veya `package.json` her değiştiğinde GitHub Actions Windows kurulum dosyalarını yeniden derleyip `masaustu` sürümüne koyar.

## Tarayıcıda kullanım
`index.html` dosyasını çift tıklayıp tarayıcıda açın. Kurulum gerekmez, internet gerekmez.
Veriler tarayıcının yerel hafızasında (localStorage) saklanır; **Ayarlar / Yedek** sekmesinden düzenli yedek alın.

## Sekmeler
- **Personel:** ad, TC, görev, işe giriş/çıkış, doğum tarihi, resmi maaş (bankadan) ve gayriresmi maaş (elden) ayrı ayrı girilir, toplam aylık maaş bunların toplamıdır.
- **Puantaj:** aylık gün gün tablo, **saatlik giriş**: hücreye o gün çalışılan saat yazılır (örn. 6 veya 5,5). Boş hücre tam gün (varsayılan 7,5 saat) sayılır; eksik saatler maaştan düşülür, fazlası fazla mesaiye eklenir, 0 devamsız demektir. Saat yerine kod da yazılabilir: Ç çalıştı, H hafta tatili, T resmi tatil, RT resmi tatilde çalıştı, İ yıllık izin, R raporlu, Ü ücretsiz izin, D devamsız, YG yarım gün. Lejanttan bir kod seçip hücrelere tıklayarak hızlı işaretleme yapılır. Fazla mesai saati aylık girilir. Satır sonunda devamsız, ücretsiz izin, yarım gün ve kesilen gün toplamı görünür.
- **Avans / Kesinti:** avans, ceza, borç/taksit ve diğer kesinti kayıtları; tutar (₺) ya da gün (yevmiye) olarak girilir ve seçilen ayın maaşından düşülür.
- **Maaş Hesabı:** 30 gün esaslı ücret, günlük ücret, kesilen günler ve nedeni, devamsızlık kesintisi (₺), fazla mesai, resmi tatil ilavesi, avans ve diğer kesintiler, ödenecek tutar; resmi (banka) ve gayriresmi (elden) tutarlar ayrı sütunda, ödeme şekli ve yatırıldı/yatırılmadı filtresi. Resmi (banka) ve gayriresmi (elden) tutarlar tabloda o ay için elle değiştirilebilir, Ödenecek = Resmi + Gayriresmi (silinirse hesaplanan tutara döner). "Yattı" kutusu işaretlenen çalışanın satırı yeşil ve üstü çizili görünür. CSV (Excel) çıktısı ve yazdırma.
- **Yıllık İzin:** kıdeme göre hak ediş (1–5 yıl 14, 5–15 yıl 20, 15+ yıl 26 gün; 18 yaş altı / 50 yaş üstü en az 20 gün), kullanılan ve kalan izin.

## Hesaplama kuralları (Ayarlar'dan değiştirilebilir)
- Saatlik ücret = aylık maaş ÷ 225
- Fazla mesai = saatlik ücret × 1,5 × saat
- Günlük ücret = aylık maaş ÷ 30, günlük çalışma saati 7,5 (Ayarlar'dan değişir)
- Eksik saat kesintisi = eksik saat × (günlük ücret ÷ 7,5)
- Devamsızlık kesintisi = (D + Ü + 0,5 × YG + isteğe bağlı rapor günleri + isteğe bağlı hafta tatili) × günlük ücret
- Hafta tatili kesintisi (varsayılan kapalı): H gününden önceki 6 gün içinde devamsız (D) günü varsa o H günü de düşülür
- Ödenecek = hakediş − avans − diğer kesintiler
- Resmi tatilde çalışılan her gün için +1 günlük ücret

Not: Vergi ve SGK kesintileri hesaplanmaz; girilen maaş üzerinden ödenecek tutar bulunur.
