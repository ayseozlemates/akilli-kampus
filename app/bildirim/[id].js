import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Share,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import * as Linking from 'expo-linking';
import * as Haptics from 'expo-haptics';
import {
  bildirimGetirById,
  bildirimDurumGuncelle,
  bildirimSil,
  DURUMLAR,
} from '../../utils/storage';
import Buton from '../../components/Buton';

export default function BildirimDetay() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    let aktif = true;
    (async () => {
      const kayit = await bildirimGetirById(id);
      if (aktif) {
        setBildirim(kayit);
        setYukleniyor(false);
      }
    })();
    return () => {
      aktif = false;
    };
  }, [id]);

  const durumDegistir = async (yeniDurum) => {
    if (!bildirim) return;
    const guncel = await bildirimDurumGuncelle(bildirim.id, yeniDurum);
    if (guncel) {
      setBildirim(guncel);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const hariciHaritadaAc = async () => {
    if (!bildirim?.konum) return;
    const { latitude, longitude } = bildirim.konum;
    const url = `https://maps.google.com/?q=${latitude},${longitude}`;
    await Linking.openURL(url);
  };

  const paylas = async () => {
    if (!bildirim) return;
    const konumSatiri = bildirim.konum
      ? `\nKonum: ${bildirim.konum.latitude.toFixed(5)}, ${bildirim.konum.longitude.toFixed(5)} (${bildirim.adres || 'Adres belirtilmedi'})`
      : '';

    const mesaj = [
      `📢 Akıllı Kampüs Bildirimi`,
      `Başlık: ${bildirim.baslik}`,
      `Kategori: ${bildirim.kategori} | Durum: ${bildirim.durum || 'Açık'}`,
      bildirim.aciklama ? `Açıklama: ${bildirim.aciklama}` : '',
      konumSatiri,
    ]
      .filter(Boolean)
      .join('\n');

    await Share.share({
      title: bildirim.baslik,
      message: mesaj,
    });
  };

  const silOnay = () => {
    Alert.alert('Bildirimi Sil', 'Bu bildirimi kalıcı olarak silmek istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await bildirimSil(bildirim.id);
          router.replace('/bildirimler');
        },
      },
    ]);
  };

  if (yukleniyor) {
    return (
      <View style={styles.merkez}>
        <Text style={styles.bilgiMetin}>Yükleniyor...</Text>
      </View>
    );
  }

  if (!bildirim) {
    return (
      <View style={styles.merkez}>
        <Text style={styles.bilgiMetin}>Bildirim bulunamadı.</Text>
        <Buton title="Listeye Dön" onPress={() => router.replace('/bildirimler')} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.rozetSatiri}>
        <Text style={styles.kategoriRozet}>{bildirim.kategori}</Text>
        <Text style={styles.durumRozet}>Durum: {bildirim.durum || 'Açık'}</Text>
      </View>

      <Text style={styles.baslik}>{bildirim.baslik}</Text>

      {bildirim.aciklama ? (
        <Text style={styles.aciklama}>{bildirim.aciklama}</Text>
      ) : null}

      {bildirim.fotoUri ? (
        <Image source={{ uri: bildirim.fotoUri }} style={styles.foto} resizeMode="cover" />
      ) : null}

      <Text style={styles.bolumBaslik}>Durum Güncelle</Text>
      <View style={styles.durumSatiri}>
        {DURUMLAR.map((durum) => {
          const aktif = (bildirim.durum || 'Açık') === durum;
          return (
            <TouchableOpacity
              key={durum}
              style={[styles.durumButon, aktif && styles.aktifDurumButon]}
              onPress={() => durumDegistir(durum)}
            >
              <Text style={[styles.durumText, aktif && styles.aktifDurumText]}>
                {durum}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {bildirim.konum && (
        <View style={styles.haritaBolumu}>
          <Text style={styles.bolumBaslik}>Konum</Text>
          {bildirim.adres ? (
            <Text style={styles.adres}>📍 {bildirim.adres}</Text>
          ) : null}
          <MapView
            style={styles.harita}
            initialRegion={{
              latitude: bildirim.konum.latitude,
              longitude: bildirim.konum.longitude,
              latitudeDelta: 0.004,
              longitudeDelta: 0.004,
            }}
          >
            <Marker
              coordinate={{
                latitude: bildirim.konum.latitude,
                longitude: bildirim.konum.longitude,
              }}
              title={bildirim.baslik}
              description={bildirim.adres || bildirim.kategori}
            />
          </MapView>
          <Buton
            title="Harici Haritada Aç"
            variant="secondary"
            onPress={hariciHaritadaAc}
          />
        </View>
      )}

      <View style={styles.altAksiyonlar}>
        <Buton title="Bildirimi Paylaş" onPress={paylas} />
        <Buton title="Bildirimi Sil" variant="danger" onPress={silOnay} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
    paddingBottom: 32,
  },
  merkez: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  bilgiMetin: {
    fontSize: 15,
    color: '#475569',
  },
  rozetSatiri: {
    flexDirection: 'row',
    gap: 8,
  },
  kategoriRozet: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E3A8A',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durumRozet: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  baslik: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  aciklama: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  foto: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  bolumBaslik: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  durumSatiri: {
    flexDirection: 'row',
    gap: 8,
  },
  durumButon: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  aktifDurumButon: {
    backgroundColor: '#1E3A8A',
  },
  durumText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  aktifDurumText: {
    color: '#FFFFFF',
  },
  haritaBolumu: {
    gap: 10,
  },
  adres: {
    fontSize: 13,
    color: '#475569',
  },
  harita: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  altAksiyonlar: {
    gap: 10,
    marginTop: 8,
  },
});