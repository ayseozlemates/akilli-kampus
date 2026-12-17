import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const STORAGE_KEY = '@akilli_kampus_bildirimler_v1';
const PHOTO_DIR = `${FileSystem.documentDirectory}bildirim_fotograflari/`;

export const DURUMLAR = ['Açık', 'İnceleniyor', 'Çözüldü'];

export async function fotografinKaliciKopyasiniAl(kaynakUri) {
  if (!kaynakUri) return null;

  const dirInfo = await FileSystem.getInfoAsync(PHOTO_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });
  }

  const uzanti = kaynakUri.split('.').pop()?.split('?')[0] || 'jpg';
  const dosyaAdi = `bildirim_${Date.now()}.${uzanti}`;
  const hedefUri = `${PHOTO_DIR}${dosyaAdi}`;

  if (kaynakUri.startsWith(PHOTO_DIR)) {
    return kaynakUri;
  }

  await FileSystem.copyAsync({
    from: kaynakUri,
    to: hedefUri,
  });

  return hedefUri;
}

export async function bildirimleriGetir() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Bildirimler okunamadı:', error);
    return [];
  }
}

export async function bildirimKaydet(yeniBildirim) {
  const mevcut = await bildirimleriGetir();
  const kaliciFotoUri = yeniBildirim.fotoUri
    ? await fotografinKaliciKopyasiniAl(yeniBildirim.fotoUri)
    : null;

  const kayit = {
    id: yeniBildirim.id || String(Date.now()),
    baslik: yeniBildirim.baslik.trim(),
    aciklama: yeniBildirim.aciklama.trim(),
    kategori: yeniBildirim.kategori || 'Genel',
    durum: yeniBildirim.durum || 'Açık',
    fotoUri: kaliciFotoUri,
    konum: yeniBildirim.konum || null,
    adres: yeniBildirim.adres || '',
    olusturulmaTarihi: yeniBildirim.olusturulmaTarihi || new Date().toISOString(),
  };

  const guncelListe = [kayit, ...mevcut];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(guncelListe));
  return kayit;
}

export async function bildirimGetirById(id) {
  const liste = await bildirimleriGetir();
  return liste.find((item) => String(item.id) === String(id)) || null;
}

export async function bildirimDurumGuncelle(id, yeniDurum) {
  const liste = await bildirimleriGetir();
  let guncellenen = null;

  const yeniListe = liste.map((item) => {
    if (String(item.id) === String(id)) {
      guncellenen = {
        ...item,
        durum: yeniDurum,
        guncellenmeTarihi: new Date().toISOString(),
      };
      return guncellenen;
    }
    return item;
  });

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(yeniListe));
  return guncellenen;
}

export async function bildirimSil(id) {
  const liste = await bildirimleriGetir();
  const silinecek = liste.find((item) => String(item.id) === String(id));

  if (silinecek?.fotoUri && silinecek.fotoUri.startsWith(PHOTO_DIR)) {
    try {
      await FileSystem.deleteAsync(silinecek.fotoUri, { idempotent: true });
    } catch {
      // Dosya yoksa yok say
    }
  }

  const yeniListe = liste.filter((item) => String(item.id) !== String(id));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(yeniListe));
  return yeniListe;
}
