import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { getAllShoppingLists, createShoppingList, updateShoppingList, deleteShoppingList, type ShoppingList } from '../database/shoppingLists';
import { getExchangeRate } from '../database/settings';
import { useTheme } from '../theme/ThemeContext';
import { Card, Input, Button, FAB, ListItem, EmptyState, SectionHeader, Badge } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'ShoppingLists'>;

export default function ShoppingListsScreen({ navigation }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingList, setEditingList] = useState<ShoppingList | null>(null);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [budgetCurrency, setBudgetCurrency] = useState<'bs' | 'usd'>('bs');
  const [rate, setRate] = useState(36.5);

  const load = useCallback(async () => {
    setLists(await getAllShoppingLists(db));
    setRate(await getExchangeRate(db));
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setName(''); setBudget(''); setBudgetCurrency('bs');
    setShowForm(false); setEditingList(null);
  };

  const openEdit = (list: ShoppingList) => {
    setEditingList(list);
    setName(list.name);
    if (list.budget_bs != null) {
      setBudget(list.budget_bs.toFixed(2));
      setBudgetCurrency('bs');
    } else if (list.budget_usd != null) {
      setBudget(list.budget_usd.toFixed(2));
      setBudgetCurrency('usd');
    } else {
      setBudget('');
      setBudgetCurrency('bs');
    }
    setShowForm(true);
  };

  const toggleCurrency = () => {
    const val = parseFloat(budget);
    if (budgetCurrency === 'bs') {
      if (!isNaN(val) && val > 0 && rate > 0) setBudget((val / rate).toFixed(2));
      setBudgetCurrency('usd');
    } else {
      if (!isNaN(val) && val > 0 && rate > 0) setBudget((val * rate).toFixed(2));
      setBudgetCurrency('bs');
    }
  };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'El nombre es requerido'); return; }
    let budgetBs: number | undefined;
    let budgetUsd: number | undefined;
    const val = parseFloat(budget);
    if (!isNaN(val) && val > 0) {
      if (budgetCurrency === 'bs') {
        budgetBs = val;
        budgetUsd = rate > 0 ? val / rate : undefined;
      } else {
        budgetUsd = val;
        budgetBs = val * rate;
      }
    }
    if (editingList) {
      await updateShoppingList(db, editingList.id, name.trim(), budgetBs, budgetUsd);
    } else {
      await createShoppingList(db, name.trim(), budgetBs, budgetUsd);
    }
    resetForm();
    await load();
  };

  const handleDelete = (list: ShoppingList) => {
    Alert.alert('Eliminar', `¿Eliminar "${list.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { await deleteShoppingList(db, list.id); await load(); } },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {showForm && (
        <Card variant="default" style={{ margin: 12 }}>
          <SectionHeader title={editingList ? 'Editar lista' : 'Nueva lista'} />
          <View style={{ gap: 12 }}>
            <Input placeholder="Nombre de la lista" value={name} onChangeText={setName} autoFocus />
            <Input
              label="Presupuesto (opcional)"
              placeholder={budgetCurrency === 'bs' ? 'Presupuesto en Bs' : 'Presupuesto en USD'}
              keyboardType="decimal-pad"
              value={budget}
              onChangeText={setBudget}
              currencyToggle={{ isBs: budgetCurrency === 'bs', onToggle: toggleCurrency }}
            />
            <View style={styles.formButtons}>
              <Button title="Cancelar" variant="ghost" onPress={resetForm} />
              <Button title="Guardar" onPress={handleSave} icon="checkmark-outline" />
            </View>
          </View>
        </Card>
      )}
      <FlatList
        data={lists}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <Card variant="default" onPress={() => navigation.navigate('ShoppingListDetail', { listId: item.id, listName: item.name })} onLongPress={() => handleDelete(item)} style={{ marginBottom: 8 }}>
            <ListItem
              icon="cart-outline"
              iconColor={colors.tealLight}
              title={item.name}
              subtitle={item.budget_bs != null ? `Presupuesto: Bs ${item.budget_bs.toFixed(2)}` : undefined}
              right={
                <Button title="Editar" variant="ghost" size="sm" onPress={() => openEdit(item)} icon="create-outline" />
              }
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState icon="cart-outline" title="No hay listas" message="Crea una con el botón +" />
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
