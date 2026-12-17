import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { bildirimleriGetir } from '../utils/storage';
import Buton from '../components/Buton';

const FILTRE_KATEGORILER = ['Tümü', 'Altyapı', 'Güvenlik', 'Temizlik', 'Ulaşım', 'Genel'];

export default function Bildirimler() {
  const router = useRouter();
  const [bildirimler, setBildirimler] = useState([]);
  const [arama, setArama] = useState('');
  const [seciliKategori, setSeciliKategori] = useState('Tümü');

  const yukle = useCallback(async () => {
    const veri = await bildirimleriGetir();
    setBildirimler(veri);
  }, []);

  useFocusEffect(
    useCallback(() => {
      yukle();
    }, [yukle])
  );

  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLowerCase();
    return bildirimler.filter((item) => {
      const kategoriUygun =
        seciliKategori === 'Tümü' || item.kategori === seciliKategori;
      const aramaUygun =
        !q ||
        item.baslik?.toLowerCase().includes(q) ||
        item.aciklama?.toLowerCase().includes(q) ||
        item.adres?.toLowerCase().includes(q);
      return kategoriUygun && aramaUygun;
    });
  }, [bildirimler, arama, seciliKategori]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.kart}
      onPress={() => router.push(`/bildirim/${item.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.kartUst}>
        <Text style={styles.kategoriRozet}>{item.kategori}</Text>
        <Text style={styles.durumRozet}>{item.durum || 'Açık'}</Text>
      </View>

      <Text style={styles.kartBaslik}>{item.baslik}</Text>
      {item.aciklama ? (
        <Text style={styles.kartAciklama} numberOfLines={2}>
          {item.aciklama}
        </Text>
      ) : null}

      {item.fotoUri ? (
        <Image source={{ uri: item.fotoUri }} style={styles.kartFoto} resizeMode="cover" />
      ) : null}

      {item.adres ? (
        <Text style={styles.adresMetin} numberOfLines={1}>
          📍 {item.adres}
        </Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.aramaInput}
        placeholder="Başlık, açıklama veya adreste ara..."
        value={arama}
        onChangeText={setArama}
      />

      <View style={styles.filtreSatiri}>
        {FILTRE_KATEGORILER.map((kat) => {
          const aktif = seciliKategori === kat;
          return (
            <TouchableOpacity
              key={kat}
              style={[styles.filtreChip, aktif && styles.aktifFiltreChip]}
              onPress={() => setSeciliKategori(kat)}
            >
              <Text style={[styles.filtreText, aktif && styles.aktifFiltreText]}>
                {kat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtrelenmis}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.liste}
        ListEmptyComponent={
          <View style={styles.bosKutu}>
            <Text style={styles.bosMetin}>Kriterlere uygun bildirim bulunamadı.</Text>
            <Buton
              title="+ Yeni Bildirim Ekle"
              onPress={() => router.push('/yeni-bildirim')}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
  aramaInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  filtreSatiri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filtreChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  aktifFiltreChip: {
    backgroundColor: '#1E3A8A',
  },
  filtreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  aktifFiltreText: {
    color: '#FFFFFF',
  },
  liste: {
    gap: 12,
    paddingBottom: 24,
  },
  kart: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  kartUst: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  kartBaslik: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  kartAciklama: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  kartFoto: {
    width: '100%',
    height: 150,
    borderRadius: 10,
  },
  adresMetin: {
    fontSize: 12,
    color: '#64748B',
  },
  bosKutu: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 14,
  },
  bosMetin: {
    fontSize: 14,
    color: '#64748B',
  },
});
