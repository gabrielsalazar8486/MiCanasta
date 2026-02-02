import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { getAllProducts, createProduct, updateProduct, deleteProduct, type Product } from '../database/products';
import { getExchangeRate } from '../database/settings';
import { useTheme } from '../theme/ThemeContext';
import { Card, Input, Button, FAB, ListItem, EmptyState, SectionHeader, ChipGroup, Badge } from '../components';

const UNITS = [
  { label: 'unidad', value: 'unidad' },
  { label: 'kg', value: 'kg' },
  { label: 'g', value: 'g' },
  { label: 'l', value: 'l' },
  { label: 'ml', value: 'ml' },
  { label: 'empaque', value: 'empaque' },
];

export default function ProductsScreen() {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('unidad');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [priceCurrency, setPriceCurrency] = useState<'bs' | 'usd'>('bs');
  const [rate, setRate] = useState(36.5);

  const load = useCallback(async () => {
    setProducts(await getAllProducts(db));
    setRate(await getExchangeRate(db));
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setCode(''); setName(''); setUnit('unidad'); setEstimatedPrice(''); setPriceCurrency('bs');
    setShowForm(false); setEditingProduct(null);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setCode(product.code);
    setName(product.name);
    setUnit(product.unit);
    if (product.estimated_price_bs != null) {
      setEstimatedPrice(product.estimated_price_bs.toFixed(2));
      setPriceCurrency('bs');
    } else if (product.estimated_price_usd != null) {
      setEstimatedPrice(product.estimated_price_usd.toFixed(2));
      setPriceCurrency('usd');
    } else {
      setEstimatedPrice('');
      setPriceCurrency('bs');
    }
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!code.trim() || !name.trim()) {
      Alert.alert('Error', 'Codigo y nombre son requeridos');
      return;
    }
    let estBs: number | undefined;
    let estUsd: number | undefined;
    const val = parseFloat(estimatedPrice);
    if (!isNaN(val) && val > 0) {
      if (priceCurrency === 'bs') {
        estBs = val;
        estUsd = rate > 0 ? val / rate : undefined;
      } else {
        estUsd = val;
        estBs = val * rate;
      }
    }
    try {
      if (editingProduct) {
        await updateProduct(db, editingProduct.id, code.trim(), name.trim(), unit, estBs, estUsd);
      } else {
        await createProduct(db, code.trim(), name.trim(), unit, estBs, estUsd);
      }
      resetForm();
      await load();
    } catch (e: any) {
      Alert.alert('Error', e.message?.includes('UNIQUE') ? 'El codigo ya existe' : 'Error al guardar producto');
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert('Eliminar', `¿Eliminar "${product.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { await deleteProduct(db, product.id); await load(); } },
    ]);
  };

  const toggleCurrency = () => {
    const val = parseFloat(estimatedPrice);
    if (priceCurrency === 'bs') {
      if (!isNaN(val) && val > 0 && rate > 0) setEstimatedPrice((val / rate).toFixed(2));
      setPriceCurrency('usd');
    } else {
      if (!isNaN(val) && val > 0 && rate > 0) setEstimatedPrice((val * rate).toFixed(2));
      setPriceCurrency('bs');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {showForm && (
        <Card variant="default" style={{ margin: 12 }}>
          <SectionHeader title={editingProduct ? 'Editar producto' : 'Nuevo producto'} />
          <View style={{ gap: 12 }}>
            <Input placeholder="Codigo (ej: ARR01)" value={code} onChangeText={setCode} />
            <Input placeholder="Nombre" value={name} onChangeText={setName} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textMuted }}>Unidad:</Text>
            <ChipGroup items={UNITS} selected={unit} onSelect={setUnit} />
            <Input
              label="Precio estimado (opcional)"
              placeholder={priceCurrency === 'bs' ? 'Precio en Bs' : 'Precio en USD'}
              keyboardType="decimal-pad"
              value={estimatedPrice}
              onChangeText={setEstimatedPrice}
              currencyToggle={{ isBs: priceCurrency === 'bs', onToggle: toggleCurrency }}
            />
            <View style={styles.formButtons}>
              <Button title="Cancelar" variant="ghost" onPress={resetForm} />
              <Button title="Guardar" onPress={handleSave} icon="checkmark-outline" />
            </View>
          </View>
        </Card>
      )}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <Card variant="default" onPress={() => openEdit(item)} onLongPress={() => handleDelete(item)} style={{ marginBottom: 8 }}>
            <ListItem
              icon="cube-outline"
              iconColor={colors.teal}
              title={item.name}
              subtitle={`${item.unit} · ${item.code}`}
              right={
                item.estimated_price_bs != null ? (
                  <Badge label={`~Bs ${item.estimated_price_bs.toFixed(2)}`} variant="currency" />
                ) : undefined
              }
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState icon="cube-outline" title="No hay productos" message="Agrega uno con el botón +" />
        }
      />
      {!showForm && <FAB onPress={() => { resetForm(); setShowForm(true); }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  formButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
});
