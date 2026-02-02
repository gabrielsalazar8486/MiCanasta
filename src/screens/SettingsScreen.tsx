import React, { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getExchangeRate, setExchangeRateAndUpdatePrices } from '../database/settings';
import { useTheme } from '../theme/ThemeContext';
import { Card, Button, IconCircle, SectionHeader } from '../components';

type ThemeMode = 'light' | 'dark' | 'system';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const { colors, mode, setMode } = useTheme();
  const [rate, setRate] = useState('');
  const [saved, setSaved] = useState(false);

  useFocusEffect(useCallback(() => {
    getExchangeRate(db).then((r) => setRate(r.toString()));
    setSaved(false);
  }, [db]));

  const handleSave = async () => {
    const val = parseFloat(rate);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Error', 'Ingresa una tasa valida');
      return;
    }
    await setExchangeRateAndUpdatePrices(db, val);
    setSaved(true);
  };

  const themeOptions: { value: ThemeMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { value: 'light', label: 'Claro', icon: 'sunny-outline' },
    { value: 'dark', label: 'Oscuro', icon: 'moon-outline' },
    { value: 'system', label: 'Sistema', icon: 'phone-portrait-outline' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bgPrimary }]}>
      {/* Exchange rate card */}
      <Card variant="default" style={{ marginBottom: 12 }}>
        <View style={styles.cardHeader}>
          <IconCircle name="swap-horizontal-outline" size="lg" color={colors.sky} bgColor={colors.sky + '18'} />
          <View style={{ marginLeft: 14 }}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Tasa de cambio</Text>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>Bolivares por 1 USD (Bs/USD)</Text>
          </View>
        </View>
        <TextInput
          style={[styles.rateInput, { borderColor: colors.emeraldLight, backgroundColor: colors.bgInput, color: colors.textPrimary }]}
          keyboardType="decimal-pad"
          value={rate}
          onChangeText={(t) => { setRate(t); setSaved(false); }}
          placeholder="Ej: 36.50"
          placeholderTextColor={colors.textLight}
        />
        <Button title="Guardar tasa" onPress={handleSave} icon="checkmark-circle-outline" />
        {saved && (
          <View style={[styles.savedBanner, { backgroundColor: colors.successBg }]}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.success, marginLeft: 6 }}>Tasa guardada correctamente</Text>
          </View>
        )}
      </Card>

      {/* Theme card */}
      <Card variant="default" style={{ marginBottom: 12 }}>
        <View style={styles.cardHeader}>
          <IconCircle name="color-palette-outline" size="lg" color={colors.teal} bgColor={colors.teal + '18'} />
          <View style={{ marginLeft: 14 }}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Tema</Text>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>Apariencia de la aplicación</Text>
          </View>
        </View>
        <View style={styles.themeRow}>
          {themeOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.themeBtn,
                { backgroundColor: colors.bgSecondary, borderColor: colors.border },
                mode === opt.value && { backgroundColor: colors.emerald, borderColor: colors.emerald },
              ]}
              onPress={() => setMode(opt.value)}
              activeOpacity={0.7}
            >
              <Ionicons name={opt.icon} size={22} color={mode === opt.value ? colors.textOnPrimary : colors.textMuted} />
              <Text style={[
                styles.themeBtnLabel,
                { color: colors.textPrimary },
                mode === opt.value && { color: colors.textOnPrimary },
              ]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {/* Info card */}
      <Card variant="outlined">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Ionicons name="information-circle-outline" size={22} color={colors.emerald} />
          <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>¿Cómo funciona?</Text>
        </View>
        <Text style={{ fontSize: 14, lineHeight: 21, color: colors.textMuted }}>
          Los precios se registran en Bolívares (Bs) o Dólares (USD). Al cambiar la tasa, los precios en Bs se recalculan automáticamente.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 20, fontWeight: '800' },
  rateInput: { borderWidth: 2, borderRadius: 14, padding: 16, fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  savedBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, borderRadius: 10, marginTop: 8 },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', gap: 4, borderWidth: 1.5 },
  themeBtnLabel: { fontSize: 13, fontWeight: '700' },
  infoTitle: { fontSize: 17, fontWeight: '700' },
});
