import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { getAllProducts, type Product } from '../database/products';
import { upsertStoreProduct } from '../database/storeProducts';
import { getExchangeRate } from '../database/settings';
import { useTheme } from '../theme/ThemeContext';
import { Card, Input, Button, ListItem, EmptyState, IconCircle } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'AddPriceToStore'>;
type Currency = 'bs' | 'usd';

export default function AddPriceToStoreScreen({ route, navigation }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const { storeId, productId: editProductId, productName: editProductName, currentPriceBs, currentPriceUsd } = route.params;
  const isEditMode = editProductId != null;

  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<Currency>('bs');
  const [search, setSearch] = useState('');
  const [rate, setRate] = useState(36.5);

  useEffect(() => {
    getExchangeRate(db).then(setRate);
    if (isEditMode) {
      navigation.setOptions({ title: 'Editar Precio' });
      setSelected({ id: editProductId, name: editProductName ?? '', code: '', unit: '' } as Product);
      setPrice(currentPriceBs != null ? currentPriceBs.toFixed(2) : '');
    } else {
      getAllProducts(db).then(setProducts);
    }
  }, [db]);

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase())
  );

  const computedBs = currency === 'bs' ? price : (parseFloat(price) * rate || 0).toFixed(2);
  const computedUsd = currency === 'usd' ? price : (rate > 0 ? (parseFloat(price) / rate || 0).toFixed(2) : '0.00');

  const handleSave = async () => {
    if (!selected) return;
    const val = parseFloat(price);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Error', 'Ingresa un precio valido');
      return;
    }
    const priceBs = currency === 'bs' ? val : val * rate;
    const priceUsd = currency === 'usd' ? val : (rate > 0 ? val / rate : 0);
    await upsertStoreProduct(db, storeId, selected.id, priceBs, priceUsd);
    navigation.goBack();
  };

  if (selected) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
        <Card variant="default" style={{ margin: 12 }}>
          <View style={styles.selectedHeader}>
            <IconCircle name="cube-outline" size="lg" color={colors.teal} bgColor={colors.teal + '18'} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.selectedName, { color: colors.textPrimary }]}>{selected.name}</Text>
              {!isEditMode && <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>{selected.unit} · {selected.code}</Text>}
            </View>
          </View>

          <View style={[styles.currencyToggle, { backgroundColor: colors.bgSecondary }]}>
            <TouchableOpacity
              style={[styles.currencyBtn, currency === 'bs' && { backgroundColor: colors.emerald }]}
              onPress={() => {
                if (currency === 'usd' && price) {
                  const val = parseFloat(price);
                  if (!isNaN(val) && val > 0) setPrice((val * rate).toFixed(2));
                }
                setCurrency('bs');
              }}
            >
              <Text style={[styles.currencyBtnText, { color: colors.textMuted }, currency === 'bs' && { color: colors.textOnPrimary }]}>Bs</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.currencyBtn, currency === 'usd' && { backgroundColor: colors.emerald }]}
              onPress={() => {
                if (currency === 'bs' && price) {
                  const val = parseFloat(price);
                  if (!isNaN(val) && val > 0 && rate > 0) setPrice((val / rate).toFixed(2));
                }
                setCurrency('usd');
              }}
            >
              <Text style={[styles.currencyBtnText, { color: colors.textMuted }, currency === 'usd' && { color: colors.textOnPrimary }]}>USD</Text>
            </TouchableOpacity>
          </View>

          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textMuted }}>
            {currency === 'bs' ? 'Precio en Bolívares' : 'Precio en Dólares'}
          </Text>
          <TextInput
            style={[styles.priceInput, { borderColor: colors.emeraldLight, backgroundColor: colors.bgInput, color: colors.textPrimary }]}
            placeholder="0.00"
            placeholderTextColor={colors.textLight}
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
            autoFocus
          />

          {price !== '' && parseFloat(price) > 0 && (
            <View style={[styles.conversionBox, { backgroundColor: colors.bgSecondary }]}>
              {currency === 'bs' ? (
                <Text style={[styles.conversionText, { color: colors.usdGreen }]}>≈ $ {computedUsd}</Text>
              ) : (
                <Text style={[styles.conversionText, { color: colors.usdGreen }]}>≈ Bs {computedBs}</Text>
              )}
              <Text style={{ fontSize: 12, color: colors.textMuted }}>Tasa: {rate.toFixed(2)} Bs/USD</Text>
            </View>
          )}

          <View style={styles.actionRow}>
            {!isEditMode ? (
              <Button title="Cambiar producto" variant="secondary" size="sm" onPress={() => setSelected(null)} icon="swap-horizontal-outline" />
            ) : (
              <View />
            )}
            <Button title="Guardar" onPress={handleSave} icon="checkmark-outline" />
          </View>
        </Card>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.searchContainer, { backgroundColor: colors.bgCard, borderColor: colors.borderInput }]}>
        <Ionicons name="search-outline" size={18} color={colors.textLight} />
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Buscar producto..."
          placeholderTextColor={colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <Card variant="default" onPress={() => setSelected(item)} style={{ marginBottom: 8 }}>
            <ListItem
              icon="cube-outline"
              iconColor={colors.teal}
              title={item.name}
              subtitle={`${item.unit} · ${item.code}`}
            />
          </Card>
        )}
        ListEmptyComponent={<EmptyState icon="cube-outline" title="Sin productos" message="Crea uno primero." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  selectedHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  selectedName: { fontSize: 22, fontWeight: '800' },
  currencyToggle: { flexDirection: 'row', borderRadius: 12, padding: 4, marginBottom: 12 },
  currencyBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  currencyBtnText: { fontSize: 16, fontWeight: '700' },
  priceInput: { borderWidth: 2, borderRadius: 14, padding: 16, fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  conversionBox: { padding: 12, borderRadius: 10, alignItems: 'center', gap: 2, marginBottom: 8 },
  conversionText: { fontSize: 18, fontWeight: '700' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', margin: 12, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, gap: 8 },
  searchInput: { flex: 1, padding: 14, fontSize: 16 },
});
