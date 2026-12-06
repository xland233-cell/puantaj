# Puantaj ve Maaş Takip

Personelin aylık puantajını, maaşını, fazla mesaisini, avanslarını ve yıllık izinlerini tutan tek dosyalık web uygulaması.

## Kullanım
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
