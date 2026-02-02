import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { getAllProducts, type Product } from '../database/products';
import { getPriceComparisons, type PriceComparison } from '../database/storeProducts';
import PriceDisplay from '../components/PriceDisplay';
import { useTheme } from '../theme/ThemeContext';
import { Card, Chip, IconCircle, Badge, EmptyState, SectionHeader } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'Compare'>;

export default function CompareScreen({ route }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const initialProductId = route.params?.productId;
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(initialProductId ?? null);
  const [comparisons, setComparisons] = useState<PriceComparison[]>([]);

  useFocusEffect(useCallback(() => {
    getAllProducts(db).then(setProducts);
  }, [db]));

  useEffect(() => {
    if (selectedId) {
      getPriceComparisons(db, selectedId).then(setComparisons);
    } else {
      setComparisons([]);
    }
  }, [selectedId, db]);

  const selectedProduct = products.find((p) => p.id === selectedId);

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
        <SectionHeader title="Selecciona un producto" />
      </View>
      <FlatList
        horizontal
        data={products}
        keyExtractor={(item) => item.id.toString()}
        style={styles.chipList}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12 }}
        renderItem={({ item }) => (
          <View style={{ marginRight: 8 }}>
            <Chip label={item.name} selected={selectedId === item.id} onPress={() => setSelectedId(item.id)} />
          </View>
        )}
      />

      {selectedProduct && (
        <Card variant="highlighted" style={{ marginHorizontal: 12, marginBottom: 12 }}>
          <View style={styles.selectedRow}>
            <IconCircle name="bar-chart-outline" size="md" color={colors.sky} bgColor={colors.sky + '18'} />
            <View style={{ marginLeft: 12 }}>
              <Text style={[styles.selectedName, { color: colors.textPrimary }]}>{selectedProduct.name} ({selectedProduct.unit})</Text>
              <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>Comparación de precios</Text>
            </View>
          </View>
        </Card>
      )}

      {selectedId && comparisons.length === 0 && (
        <EmptyState icon="pricetag-outline" title="Sin precios" message="No hay precios registrados para este producto" />
      )}

      <FlatList
        data={comparisons}
        keyExtractor={(item) => item.store_id.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
        renderItem={({ item, index }) => (
          <Card
            variant={index === 0 ? 'highlighted' : 'default'}
            style={{ marginBottom: 8 }}
            padding={16}
          >
            {index === 0 && (
              <View style={{ position: 'absolute', top: -1, left: 16 }}>
                <Badge label="MEJOR PRECIO" variant="success" />
              </View>
            )}
            <View style={[styles.compRow, index === 0 && { marginTop: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.storeName, { color: colors.textPrimary }]}>{item.store_name}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>{item.store_code}</Text>
              </View>
              <PriceDisplay priceBs={item.price_bs} priceUsd={item.price_usd} />
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipList: { maxHeight: 50, marginBottom: 12 },
  selectedRow: { flexDirection: 'row', alignItems: 'center' },
  selectedName: { fontSize: 16, fontWeight: '700' },
  compRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  storeName: { fontSize: 16, fontWeight: '700' },
});
