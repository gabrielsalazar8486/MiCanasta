import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { getStoreById, updateStore, type Store } from '../database/stores';
import { getStoreProducts, deleteStoreProduct, type StoreProductWithDetails } from '../database/storeProducts';
import PriceDisplay from '../components/PriceDisplay';
import { useTheme } from '../theme/ThemeContext';
import { Card, Input, Button, FAB, ListItem, EmptyState, SectionHeader, IconCircle } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'StoreDetail'>;

export default function StoreDetailScreen({ route, navigation }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const { storeId } = route.params;
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<StoreProductWithDetails[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');

  const load = useCallback(async () => {
    const s = await getStoreById(db, storeId);
    setStore(s);
    if (s) { setName(s.name); setCode(s.code); setAddress(s.address ?? ''); }
    setProducts(await getStoreProducts(db, storeId));
  }, [db, storeId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    if (store) navigation.setOptions({ title: store.name });
  }, [store]);

  const handleSave = async () => {
    if (!code.trim() || !name.trim()) { Alert.alert('Error', 'Codigo y nombre son requeridos'); return; }
    try {
      await updateStore(db, storeId, code.trim(), name.trim(), address.trim() || undefined);
      setEditing(false);
      await load();
    } catch (e: any) {
      Alert.alert('Error', e.message?.includes('UNIQUE') ? 'El codigo ya existe' : 'Error al actualizar');
    }
  };

  const handleDeleteProduct = (sp: StoreProductWithDetails) => {
    Alert.alert('Quitar precio', `¿Quitar "${sp.product_name}" de esta tienda?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: async () => { await deleteStoreProduct(db, sp.id); await load(); } },
    ]);
  };

  if (!store) return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      <Text style={{ textAlign: 'center', marginTop: 40, color: colors.textMuted }}>Cargando...</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {editing ? (
        <Card variant="default" style={{ margin: 12 }}>
          <SectionHeader title="Editar tienda" />
          <View style={{ gap: 12 }}>
            <Input placeholder="Codigo" value={code} onChangeText={setCode} />
            <Input placeholder="Nombre" value={name} onChangeText={setName} />
            <Input placeholder="Direccion" value={address} onChangeText={setAddress} />
            <View style={styles.formButtons}>
              <Button title="Cancelar" variant="ghost" onPress={() => setEditing(false)} />
              <Button title="Guardar" onPress={handleSave} icon="checkmark-outline" />
            </View>
          </View>
        </Card>
      ) : (
        <Card variant="default" style={{ margin: 12 }}>
          <View style={styles.headerRow}>
            <IconCircle name="storefront-outline" size="lg" color={colors.emerald} bgColor={colors.emerald + '18'} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={[styles.storeName, { color: colors.textPrimary }]}>{store.name}</Text>
              <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>{store.code}</Text>
              {store.address ? <Text style={{ fontSize: 13, color: colors.textLight, marginTop: 1 }}>{store.address}</Text> : null}
            </View>
            <Button title="Editar" variant="secondary" size="sm" onPress={() => setEditing(true)} icon="create-outline" />
          </View>
        </Card>
      )}

      <View style={{ marginHorizontal: 16, marginTop: 4 }}>
        <SectionHeader title="Productos con precio" />
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <Card
            variant="default"
            onPress={() => navigation.navigate('AddPriceToStore', {
              storeId,
              productId: item.product_id,
              productName: item.product_name,
              currentPriceBs: item.price_bs,
              currentPriceUsd: item.price_usd,
            })}
            onLongPress={() => handleDeleteProduct(item)}
            style={{ marginBottom: 8 }}
          >
            <ListItem
              icon="cube-outline"
              iconColor={colors.teal}
              title={item.product_name}
              subtitle={`${item.product_unit} · ${item.product_code}`}
              right={<PriceDisplay priceBs={item.price_bs} priceUsd={item.price_usd} />}
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState icon="pricetag-outline" title="Sin productos" message="Agrega precios con el botón +" />
        }
      />
      <FAB onPress={() => navigation.navigate('AddPriceToStore', { storeId })} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  storeName: { fontSize: 20, fontWeight: '800' },
  formButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
});
