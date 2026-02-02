import React, { useState, useCallback, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import {
  getShoppingListItems, removeItemFromList, addItemToList,
  getListItemProductIds, updateItemQuantity, toggleItemPurchased,
  type ShoppingListItem, type ShoppingList,
} from '../database/shoppingLists';
import { getAllProducts, type Product } from '../database/products';
import { getExchangeRate } from '../database/settings';
import PriceDisplay from '../components/PriceDisplay';
import { useTheme } from '../theme/ThemeContext';
import { Card, Button, FAB, ListItem, EmptyState, SectionHeader, Badge, ProgressBar, Divider, IconCircle } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'ShoppingListDetail'>;

function getEffectivePrice(item: ShoppingListItem): { bs: number; usd: number } | null {
  if (item.best_price_bs != null && item.best_price_usd != null) {
    return { bs: item.best_price_bs, usd: item.best_price_usd };
  }
  if (item.estimated_price_bs != null && item.estimated_price_usd != null) {
    return { bs: item.estimated_price_bs, usd: item.estimated_price_usd };
  }
  if (item.estimated_price_bs != null) {
    return { bs: item.estimated_price_bs, usd: 0 };
  }
  if (item.estimated_price_usd != null) {
    return { bs: 0, usd: item.estimated_price_usd };
  }
  return null;
}

export default function ShoppingListDetailScreen({ route, navigation }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const { listId, listName } = route.params;
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [existingIds, setExistingIds] = useState<number[]>([]);
  const [listData, setListData] = useState<ShoppingList | null>(null);
  const [rate, setRate] = useState(36.5);
  // Local state for quantity text editing — keyed by product_id
  const [editingQty, setEditingQty] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    const loadedItems = await getShoppingListItems(db, listId);
    setItems(loadedItems);
    const row = await db.getFirstAsync<ShoppingList>('SELECT * FROM shopping_lists WHERE id = ?', listId);
    setListData(row);
    setRate(await getExchangeRate(db));
  }, [db, listId]);

  useFocusEffect(useCallback(() => {
    navigation.setOptions({ title: listName });
    load();
  }, [load, listName]));

  const openAddProducts = async () => {
    const products = await getAllProducts(db);
    const ids = await getListItemProductIds(db, listId);
    setAllProducts(products);
    setExistingIds(ids);
    setAdding(true);
  };

  const handleAdd = async (productId: number) => {
    await addItemToList(db, listId, productId);
    setExistingIds([...existingIds, productId]);
    await load();
  };

  const handleRemove = (item: ShoppingListItem) => {
    Alert.alert('Quitar producto', `¿Quitar "${item.product_name}" de la lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: async () => {
        await removeItemFromList(db, listId, item.product_id);
        setExistingIds(existingIds.filter(id => id !== item.product_id));
        await load();
      }},
    ]);
  };

  const commitQuantity = async (item: ShoppingListItem, text: string) => {
    const qty = parseFloat(text);
    if (!isNaN(qty) && qty > 0) {
      await updateItemQuantity(db, listId, item.product_id, qty);
    }
    // Clear local editing state and reload
    setEditingQty((prev) => {
      const next = { ...prev };
      delete next[item.product_id];
      return next;
    });
    await load();
  };

  const handleTogglePurchased = async (item: ShoppingListItem) => {
    await toggleItemPurchased(db, listId, item.product_id, item.purchased === 0);
    await load();
  };

  // Calculate totals
  const totalBs = items.reduce((sum, i) => {
    const price = getEffectivePrice(i);
    return sum + (price ? price.bs * i.quantity : 0);
  }, 0);
  const totalUsd = items.reduce((sum, i) => {
    const price = getEffectivePrice(i);
    return sum + (price ? price.usd * i.quantity : 0);
  }, 0);

  const spentBs = items.filter(i => i.purchased).reduce((sum, i) => {
    const price = getEffectivePrice(i);
    return sum + (price ? price.bs * i.quantity : 0);
  }, 0);
  const spentUsd = items.filter(i => i.purchased).reduce((sum, i) => {
    const price = getEffectivePrice(i);
    return sum + (price ? price.usd * i.quantity : 0);
  }, 0);

  const hasBudget = listData && (listData.budget_bs != null || listData.budget_usd != null);
  const budgetBs = listData?.budget_bs ?? 0;
  const budgetUsd = listData?.budget_usd ?? 0;
  const remainingBs = budgetBs - spentBs;
  const remainingUsd = budgetUsd - spentUsd;

  if (adding) {
    const available = allProducts.filter(p => !existingIds.includes(p.id));
    return (
      <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
        <Card variant="default" style={{ margin: 12 }}>
          <View style={styles.addHeader}>
            <Text style={[styles.addTitle, { color: colors.textPrimary }]}>Agregar productos</Text>
            <Button title="Listo" onPress={() => setAdding(false)} size="sm" icon="checkmark-outline" />
          </View>
        </Card>
        <FlatList
          data={available}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 12, paddingBottom: 20 }}
          renderItem={({ item }) => (
            <Card variant="default" onPress={() => handleAdd(item.id)} style={{ marginBottom: 8 }}>
              <ListItem
                icon="cube-outline"
                iconColor={colors.teal}
                title={item.name}
                subtitle={`${item.unit} · ${item.code}`}
                right={
                  <View style={[styles.addBadge, { backgroundColor: colors.emerald }]}>
                    <Ionicons name="add" size={20} color="#FFF" />
                  </View>
                }
              />
            </Card>
          )}
          ListEmptyComponent={<EmptyState icon="checkmark-done-outline" title="Todo agregado" message="Todos los productos ya están en la lista" />}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Budget card */}
      {hasBudget && (
        <Card variant="default" style={{ marginHorizontal: 12, marginTop: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 6 }}>Presupuesto</Text>
          <ProgressBar
            progress={budgetBs > 0 ? spentBs / budgetBs : 0}
            label={`Gastado: Bs ${spentBs.toFixed(2)} / ${budgetBs.toFixed(2)}`}
            showPercentage
          />
          <View style={[styles.remainingRow, { marginTop: 10 }]}>
            <Badge label={`Restante: Bs ${remainingBs.toFixed(2)}`} variant={remainingBs >= 0 ? 'success' : 'danger'} />
            <Badge label={`$ ${remainingUsd.toFixed(2)}`} variant="currency" />
          </View>
        </Card>
      )}

      {/* Total card */}
      {items.length > 0 && (
        <Card variant="outlined" style={{ marginHorizontal: 12, marginTop: 8 }}>
          <View style={styles.totalRow}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: colors.textMuted }}>Total estimado</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={[styles.totalBs, { color: colors.textPrimary }]}>Bs {totalBs.toFixed(2)}</Text>
              <Badge label={`$ ${totalUsd.toFixed(2)}`} variant="currency" />
            </View>
          </View>
        </Card>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.product_id.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 80, paddingTop: 4 }}
        renderItem={({ item }) => {
          const price = getEffectivePrice(item);
          const isEstimated = item.best_price_bs == null && price != null;
          const qtyText = editingQty[item.product_id] ?? String(item.quantity);

          return (
            <Card
              variant="default"
              onLongPress={() => handleRemove(item)}
              style={{ marginBottom: 8, opacity: item.purchased ? 0.6 : 1 }}
              padding={12}
            >
              <View style={styles.itemRow}>
                {/* Checkbox */}
                <TouchableOpacity
                  style={[styles.checkbox, { borderColor: colors.borderInput }, item.purchased ? { backgroundColor: colors.emerald, borderColor: colors.emerald } : undefined]}
                  onPress={() => handleTogglePurchased(item)}
                >
                  {item.purchased ? <Ionicons name="checkmark" size={16} color="#FFF" /> : null}
                </TouchableOpacity>

                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text
                    style={[styles.prodName, { color: colors.textPrimary }, item.purchased ? styles.strikethrough : undefined]}
                    numberOfLines={1}
                  >
                    {item.product_name}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>{item.product_unit}</Text>
                  {item.best_store_name ? (
                    <View style={[styles.storeBadge, { backgroundColor: colors.bgSecondary }]}>
                      <Ionicons name="storefront-outline" size={10} color={colors.emerald} />
                      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.emerald, marginLeft: 4 }}>{item.best_store_name}</Text>
                    </View>
                  ) : isEstimated ? (
                    <Text style={{ fontSize: 11, color: colors.textLight, marginTop: 4, fontStyle: 'italic' }}>Precio estimado</Text>
                  ) : (
                    <Text style={{ fontSize: 11, color: colors.textLight, marginTop: 4 }}>Sin precio registrado</Text>
                  )}
                </View>

                {/* Quantity */}
                <View style={styles.qtyContainer}>
                  <TouchableOpacity
                    style={[styles.qtyBtn, { backgroundColor: colors.bgSecondary }]}
                    onPress={() => {
                      if (item.quantity > 0.5) {
                        const newQty = Math.round((item.quantity - 0.5) * 10) / 10;
                        commitQuantity(item, String(newQty));
                      }
                    }}
                  >
                    <Ionicons name="remove" size={16} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.qtyInput, { color: colors.textPrimary, borderColor: colors.borderInput }]}
                    keyboardType="decimal-pad"
                    value={qtyText}
                    onChangeText={(text) => setEditingQty((prev) => ({ ...prev, [item.product_id]: text }))}
                    onEndEditing={(e) => commitQuantity(item, e.nativeEvent.text)}
                    onBlur={() => commitQuantity(item, qtyText)}
                    selectTextOnFocus
                  />
                  <TouchableOpacity
                    style={[styles.qtyBtn, { backgroundColor: colors.bgSecondary }]}
                    onPress={() => {
                      const newQty = Math.round((item.quantity + 1) * 10) / 10;
                      commitQuantity(item, String(newQty));
                    }}
                  >
                    <Ionicons name="add" size={16} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>

                {/* Price */}
                {price && (
                  <View style={{ alignItems: 'flex-end', marginLeft: 6 }}>
                    <PriceDisplay priceBs={price.bs * item.quantity} priceUsd={price.usd * item.quantity} />
                  </View>
                )}
              </View>

            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="cart-outline" title="Sin productos" message="Agrega con el botón +" />}
      />
      <FAB onPress={openAddProducts} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  addHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addTitle: { fontSize: 18, fontWeight: '700' },
  addBadge: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  remainingRow: { flexDirection: 'row', gap: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalBs: { fontSize: 18, fontWeight: '800' },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  prodName: { fontSize: 15, fontWeight: '600' },
  strikethrough: { textDecorationLine: 'line-through' as const },
  storeBadge: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginTop: 4 },
  qtyContainer: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 6 },
  qtyBtn: { width: 26, height: 26, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  qtyInput: { fontSize: 14, fontWeight: '700', minWidth: 34, textAlign: 'center', borderBottomWidth: 1, paddingVertical: 2 },
});
