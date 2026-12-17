# Akıllı Kampüs

Expo Router ve React Native kullanılarak geliştirilmiş kampüs bildirim ve takip mobil uygulaması.

## Özellikler
- **Ana Sayfa ve Durum İstatistikleri:** Toplam, Açık, İnceleniyor ve Çözüldü bildirim sayıları.
- **Yeni Bildirim Oluşturma:** Başlık, kategori, açıklama, kamera/galeri fotoğraf seçimi, GPS konum alma ve adres dönüşümü (reverseGeocodeAsync).
- **Kalıcı Saklama:** AsyncStorage ile bildirim verileri ve expo-file-system/legacy ile kalıcı fotoğraf kopyalama.
- **Listeleme, Arama ve Filtreleme:** FlatList ile anlık arama ve kategori filtreleme.
- **Detay ve Harita:** MapView + Marker, harici harita açma (Linking), durum güncelleme ve paylaşma (Share).

## Kurulum ve Çalıştırma
npx expo install --fix
npx expo-doctor
npx expo start

## Fiziksel Cihaz Test Senaryoları (16 Senaryo)
1. Uygulama fiziksel cihazda sorunsuz açılır (app/index.js).
2. Ana sayfa istatistikleri başlangıçta doğru görünür.
3. "Yeni Bildirim Oluştur" ile app/yeni-bildirim.js ekranına geçilir.
4. Başlık boş bırakıldığında validasyon uyarısı gösterilir.
5. Kategori seçimi (Altyapı, Güvenlik, vb.) doğru çalışır.
6. Kamera izni verilir ve fotoğraf çekilir.
7. Galeri izni verilir ve görsel seçilir.
8. Konum izni verilir, GPS koordinatı ve adres bilgisi alınır.
9. Kayıt sonrası başarılı titreşim geri bildirimi (expo-haptics) tetiklenir.
10. Uygulama kapatılıp açıldığında bildirimler AsyncStorage üzerinden korunur.
11. Kopyalanan fotoğraf kalıcı dizinde uygulama yeniden başlatıldıktan sonra da görünür.
12. app/bildirimler.js ekranında arama çubuğu sonuçları filtreler.
13. Kategori filtre butonları listeyi doğru daraltır.
14. Bildirim kartına basıldığında app/bildirim/[id].js detay ekranı açılır.
15. Durum güncelleme (Açık -> İnceleniyor -> Çözüldü) kaydedilir ve ana sayfa istatistiklerine yansır.
16. Harita işareti, harici harita açma ve paylaşma (Share) menüsü çalışır.