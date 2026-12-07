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
- **Personel:** ad, TC, görev, işe giriş/çıkış, doğum tarihi, aylık maaş (net/brüt).
- **Puantaj:** aylık gün gün tablo. Ç çalıştı, H hafta tatili, T resmi tatil, RT resmi tatilde çalıştı, İ yıllık izin, R raporlu, Ü ücretsiz izin, D devamsız. Fazla mesai saati aylık girilir.
- **Avanslar:** avans kaydı ve hangi ayın maaşından düşüleceği.
- **Maaş Hesabı:** 30 gün esaslı ücret, kesinti günleri, fazla mesai, resmi tatil ilavesi, avans düşümü ve ödenecek tutar. CSV (Excel) çıktısı ve yazdırma.
- **Yıllık İzin:** kıdeme göre hak ediş (1–5 yıl 14, 5–15 yıl 20, 15+ yıl 26 gün; 18 yaş altı / 50 yaş üstü en az 20 gün), kullanılan ve kalan izin.

## Hesaplama kuralları (Ayarlar'dan değiştirilebilir)
- Saatlik ücret = aylık maaş ÷ 225
- Fazla mesai = saatlik ücret × 1,5 × saat
- Günlük ücret = aylık maaş ÷ 30; ücretsiz izin, devamsızlık ve (isteğe bağlı) rapor günleri düşülür
- Resmi tatilde çalışılan her gün için +1 günlük ücret

Not: Vergi ve SGK kesintileri hesaplanmaz; girilen maaş üzerinden ödenecek tutar bulunur.
