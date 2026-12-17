import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { bildirimleriGetir } from '../utils/storage';
import Buton from '../components/Buton';

export default function AnaSayfa() {
  const router = useRouter();
  const [bildirimler, setBildirimler] = useState([]);

  const yukle = useCallback(async () => {
    const veri = await bildirimleriGetir();
    setBildirimler(veri);
  }, []);

  useFocusEffect(
    useCallback(() => {
      yukle();
    }, [yukle])
  );

  const toplam = bildirimler.length;
  const acik = bildirimler.filter((b) => (b.durum || 'Açık') === 'Açık').length;
  const incelenen = bildirimler.filter((b) => b.durum === 'İnceleniyor').length;
  const cozulen = bildirimler.filter((b) => b.durum === 'Çözüldü').length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.baslik}>Kampüs Bildirim Merkezi</Text>
      <Text style={styles.altBaslik}>
        Arıza, güvenlik ve çevre bildirimlerini konum ve fotoğraf ile kaydedin.
      </Text>

      <View style={styles.istatistikGrid}>
        <View style={styles.kart}>
          <Text style={styles.sayi}>{toplam}</Text>
          <Text style={styles.etiket}>Toplam</Text>
        </View>
        <View style={[styles.kart, styles.acikKart]}>
          <Text style={styles.sayi}>{acik}</Text>
          <Text style={styles.etiket}>Açık</Text>
        </View>
        <View style={[styles.kart, styles.incelemeKart]}>
          <Text style={styles.sayi}>{incelenen}</Text>
          <Text style={styles.etiket}>İnceleniyor</Text>
        </View>
        <View style={[styles.kart, styles.cozulenKart]}>
          <Text style={styles.sayi}>{cozulen}</Text>
          <Text style={styles.etiket}>Çözüldü</Text>
        </View>
      </View>

      <View style={styles.aksiyonlar}>
        <Buton
          title="+ Yeni Bildirim Oluştur"
          onPress={() => router.push('/yeni-bildirim')}
        />
        <Buton
          title="Tüm Bildirimleri Gör"
          variant="secondary"
          onPress={() => router.push('/bildirimler')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
  baslik: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  altBaslik: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  istatistikGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kart: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  acikKart: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  incelemeKart: {
    borderColor: '#FCD34D',
    backgroundColor: '#FFFBEB',
  },
  cozulenKart: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  sayi: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },
  etiket: {
    fontSize: 13,
    color: '#334155',
    marginTop: 4,
    fontWeight: '600',
  },
  aksiyonlar: {
    gap: 12,
    marginTop: 8,
  },
});
