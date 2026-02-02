import React, { useState, useCallback } from 'react';
import { View, FlatList, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { getAllStores, createStore, deleteStore, type Store } from '../database/stores';
import { useTheme } from '../theme/ThemeContext';
import { Card, Input, Button, FAB, ListItem, EmptyState, SectionHeader } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'Stores'>;

export default function StoresScreen({ navigation }: Props) {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [stores, setStores] = useState<Store[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const load = useCallback(async () => {
    setStores(await getAllStores(db));
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleAdd = async () => {
    if (!code.trim() || !name.trim()) {
      Alert.alert('Error', 'Codigo y nombre son requeridos');
      return;
    }
    try {
      await createStore(db, code.trim(), name.trim(), address.trim() || undefined);
      setCode(''); setName(''); setAddress(''); setShowForm(false);
      await load();
    } catch (e: any) {
      Alert.alert('Error', e.message?.includes('UNIQUE') ? 'El codigo ya existe' : 'Error al crear tienda');
    }
  };

  const handleDelete = (store: Store) => {
    Alert.alert('Eliminar', `¿Eliminar "${store.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { await deleteStore(db, store.id); await load(); } },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {showForm && (
        <Card variant="default" style={{ margin: 12 }}>
          <SectionHeader title="Nueva tienda" />
          <View style={{ gap: 12 }}>
            <Input placeholder="Codigo (ej: BIO01)" value={code} onChangeText={setCode} />
            <Input placeholder="Nombre" value={name} onChangeText={setName} />
            <Input placeholder="Direccion (opcional)" value={address} onChangeText={setAddress} />
            <View style={styles.formButtons}>
              <Button title="Cancelar" variant="ghost" onPress={() => setShowForm(false)} />
              <Button title="Guardar" onPress={handleAdd} icon="checkmark-outline" />
            </View>
          </View>
        </Card>
      )}
      <FlatList
        data={stores}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 12, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <Card variant="default" onPress={() => navigation.navigate('StoreDetail', { storeId: item.id })} onLongPress={() => handleDelete(item)} style={{ marginBottom: 8 }}>
            <ListItem
              icon="storefront-outline"
              iconColor={colors.emerald}
              title={item.name}
              subtitle={`${item.code}${item.address ? ` · ${item.address}` : ''}`}
            />
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState icon="storefront-outline" title="No hay tiendas" message="Agrega una con el botón +" />
        }
      />
      {!showForm && <FAB onPress={() => setShowForm(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  formButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
});
