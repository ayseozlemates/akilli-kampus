import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { bildirimKaydet } from '../utils/storage';
import Buton from '../components/Buton';

const KATEGORILER = ['Altyapı', 'Güvenlik', 'Temizlik', 'Ulaşım', 'Genel'];

export default function YeniBildirim() {
  const router = useRouter();
  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategori, setKategori] = useState('Altyapı');
  const [fotoUri, setFotoUri] = useState(null);
  const [konum, setKonum] = useState(null);
  const [adres, setAdres] = useState('');
  const [konumYukleniyor, setKonumYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const kameradanSec = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('İzin Gerekli', 'Fotoğraf çekmek için kamera izni vermelisiniz.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.75,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setFotoUri(result.assets[0].uri);
    }
  };

  const galeridenSec = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('İzin Gerekli', 'Galeriye erişmek için izin vermelisiniz.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.75,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setFotoUri(result.assets[0].uri);
    }
  };

  const konumAl = async () => {
    setKonumYukleniyor(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('İzin Gerekli', 'Konum almak için konum izni vermelisiniz.');
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setKonum(coords);

      const geocoded = await Location.reverseGeocodeAsync(coords);
      if (geocoded && geocoded.length > 0) {
        const ilk = geocoded[0];
        const parcalar = [
          ilk.street,
          ilk.name,
          ilk.district,
          ilk.subregion,
          ilk.city,
        ].filter(Boolean);
        setAdres(parcalar.join(', '));
      } else {
        setAdres(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
      }
    } catch (error) {
      Alert.alert('Konum Hatası', 'Konum bilgisi alınamadı.');
    } finally {
      setKonumYukleniyor(false);
    }
  };

  const kaydet = async () => {
    if (!baslik.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen bildirim başlığı girin.');
      return;
    }

    setKaydediliyor(true);
    try {
      await bildirimKaydet({
        baslik,
        aciklama,
        kategori,
        durum: 'Açık',
        fotoUri,
        konum,
        adres,
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Başarılı', 'Bildirim kaydedildi.', [
        { text: 'Tamam', onPress: () => router.replace('/bildirimler') },
      ]);
    } catch (error) {
      Alert.alert('Kayıt Hatası', 'Bildirim kaydedilirken bir hata oluştu.');
    } finally {
      setKaydediliyor(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.etiket}>Başlık *</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn: Mühendislik Binası Giriş Aydınlatması"
        value={baslik}
        onChangeText={setBaslik}
      />

      <Text style={styles.etiket}>Kategori</Text>
      <View style={styles.chipSatiri}>
        {KATEGORILER.map((kat) => {
          const aktif = kategori === kat;
          return (
            <TouchableOpacity
              key={kat}
              style={[styles.chip, aktif && styles.aktifChip]}
              onPress={() => setKategori(kat)}
            >
              <Text style={[styles.chipText, aktif && styles.aktifChipText]}>{kat}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.etiket}>Açıklama</Text>
      <TextInput
        style={[styles.input, styles.textarea]}
        placeholder="Sorun detayını yazın..."
        value={aciklama}
        onChangeText={setAciklama}
        multiline
        numberOfLines={4}
      />

      <Text style={styles.etiket}>Fotoğraf</Text>
      <View style={styles.ikiSutun}>
        <Buton
          title="Kamera"
          variant="secondary"
          onPress={kameradanSec}
          style={styles.yarimButon}
        />
        <Buton
          title="Galeri"
          variant="secondary"
          onPress={galeridenSec}
          style={styles.yarimButon}
        />
      </View>

      {fotoUri && (
        <Image source={{ uri: fotoUri }} style={styles.onizleme} resizeMode="cover" />
      )}

      <Text style={styles.etiket}>Konum ve Adres</Text>
      <Buton
        title="Mevcut Konumu Al"
        variant="secondary"
        onPress={konumAl}
        loading={konumYukleniyor}
      />

      {konum && (
        <View style={styles.konumKutu}>
          <Text style={styles.konumMetin}>
            Koordinat: {konum.latitude.toFixed(5)}, {konum.longitude.toFixed(5)}
          </Text>
          {adres ? <Text style={styles.konumMetin}>Adres: {adres}</Text> : null}
        </View>
      )}

      <Buton
        title="Bildirimi Kaydet"
        onPress={kaydet}
        loading={kaydediliyor}
        style={styles.kaydetButon}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  etiket: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  textarea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  chipSatiri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
  },
  aktifChip: {
    backgroundColor: '#1E3A8A',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  aktifChipText: {
    color: '#FFFFFF',
  },
  ikiSutun: {
    flexDirection: 'row',
    gap: 10,
  },
  yarimButon: {
    flex: 1,
  },
  onizleme: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginTop: 4,
  },
  konumKutu: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  konumMetin: {
    fontSize: 13,
    color: '#334155',
  },
  kaydetButon: {
    marginTop: 10,
    marginBottom: 24,
  },
});
