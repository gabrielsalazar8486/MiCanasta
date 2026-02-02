import React, { useState } from 'react';
import { View, Text, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { exportData, importData } from '../utils/exportImport';
import { useTheme } from '../theme/ThemeContext';
import { Card, IconCircle } from '../components';

export default function ImportExportScreen() {
  const db = useSQLiteContext();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      await exportData(db);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Error al exportar');
    }
    setLoading(false);
  };

  const handleImport = async () => {
    setLoading(true);
    try {
      const result = await importData(db);
      Alert.alert(result.imported ? 'Listo' : 'Info', result.message);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Error al importar');
    }
    setLoading(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {loading && <ActivityIndicator size="large" color={colors.emerald} style={{ marginBottom: 20 }} />}

      <Card variant="default" onPress={handleExport} style={{ marginBottom: 12, opacity: loading ? 0.5 : 1 }}>
        <View style={styles.cardHeader}>
          <IconCircle name="cloud-upload-outline" size="lg" color={colors.sky} bgColor={colors.sky + '18'} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary, marginLeft: 14 }]}>Exportar datos</Text>
        </View>
        <Text style={{ fontSize: 14, lineHeight: 21, color: colors.textMuted }}>
          Genera un archivo JSON con todas tus tiendas, productos y precios. Puedes compartirlo o guardarlo como respaldo.
        </Text>
      </Card>

      <Card variant="default" onPress={handleImport} style={{ marginBottom: 12, opacity: loading ? 0.5 : 1 }}>
        <View style={styles.cardHeader}>
          <IconCircle name="cloud-download-outline" size="lg" color={colors.tealLight} bgColor={colors.tealLight + '18'} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary, marginLeft: 14 }]}>Importar datos</Text>
        </View>
        <Text style={{ fontSize: 14, lineHeight: 21, color: colors.textMuted }}>
          Carga un archivo JSON exportado previamente. Los datos se combinan por código: si un registro ya existe, se actualiza solo si los datos importados son más recientes.
        </Text>
      </Card>

      <Card variant="outlined">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Ionicons name="document-text-outline" size={22} color={colors.emerald} />
          <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>Formato del archivo</Text>
        </View>
        <Text style={{ fontSize: 13, lineHeight: 19, color: colors.textMuted }}>
          El archivo contiene: tiendas, productos, precios y configuración. Al importar, los registros se identifican por su código único y se aplica merge inteligente por fecha de actualización.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  infoTitle: { fontSize: 16, fontWeight: '700' },
});
