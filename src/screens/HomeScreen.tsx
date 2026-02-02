import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StatusBar, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { useTheme } from '../theme/ThemeContext';
import { Card, IconButton, SectionHeader, ProgressBar, ListItem, Divider } from '../components';
import {
  getDashboardStats,
  getBudgetSummaries,
  getRecentPrices,
  type DashboardStats,
  type BudgetSummary,
  type RecentPrice,
} from '../database/dashboard';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 18) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function HomeScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const db = useSQLiteContext();

  const [stats, setStats] = useState<DashboardStats>({ totalProducts: 0, totalStores: 0, totalPrices: 0, activeListsCount: 0 });
  const [budgets, setBudgets] = useState<BudgetSummary[]>([]);
  const [recentPrices, setRecentPrices] = useState<RecentPrice[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        getDashboardStats(db),
        getBudgetSummaries(db),
        getRecentPrices(db),
      ]).then(([s, b, r]) => {
        setStats(s);
        setBudgets(b);
        setRecentPrices(r);
      });
    }, [db])
  );

  const statItems = [
    { label: 'Productos', value: stats.totalProducts, icon: 'cube-outline' as const, color: colors.teal },
    { label: 'Tiendas', value: stats.totalStores, icon: 'storefront-outline' as const, color: colors.emerald },
    { label: 'Precios', value: stats.totalPrices, icon: 'pricetag-outline' as const, color: colors.sky },
  ];

  const quickActions = [
    { label: 'Tiendas', icon: 'storefront-outline' as const, color: colors.emerald, route: 'Stores' as const },
    { label: 'Productos', icon: 'cube-outline' as const, color: colors.teal, route: 'Products' as const },
    { label: 'Comparar', icon: 'bar-chart-outline' as const, color: colors.sky, route: 'Compare' as const },
    { label: 'Listas', icon: 'cart-outline' as const, color: colors.tealLight, route: 'ShoppingLists' as const },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bgPrimary }]} bounces={false}>
      <StatusBar barStyle={isDark ? 'light-content' : 'light-content'} backgroundColor={colors.heroBg} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.heroBg }]}>
        <View style={[styles.heroGlow, { backgroundColor: colors.heroGlow }]} />
        <Text style={[styles.greeting, { color: colors.heroSubtext }]}>{getGreeting()}</Text>
        <Text style={[styles.title, { color: colors.heroText }]}>MiCanasta</Text>
      </View>

      <View style={styles.body}>
        {/* Stats */}
        <Card variant="default" padding={14}>
          <View style={styles.statsRow}>
            {statItems.map((s) => (
              <View key={s.label} style={styles.statItem}>
                <Ionicons name={s.icon} size={22} color={s.color} />
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Quick Actions */}
        <View>
          <SectionHeader title="Acciones rápidas" />
          <Card variant="default" padding={18}>
            <View style={styles.actionsGrid}>
              {quickActions.map((a) => (
                <IconButton
                  key={a.route}
                  name={a.icon}
                  label={a.label}
                  color={a.color}
                  onPress={() => navigation.navigate(a.route)}
                />
              ))}
            </View>
          </Card>
        </View>

        {/* Budgets */}
        {budgets.length > 0 && (
          <View>
            <SectionHeader title="Presupuestos" actionLabel="Ver listas" onAction={() => navigation.navigate('ShoppingLists')} />
            <Card variant="default" padding={14}>
              {budgets.map((b, i) => (
                <View key={b.id}>
                  {i > 0 && <Divider marginVertical={8} />}
                  <ProgressBar
                    progress={b.budget_bs > 0 ? b.spent_bs / b.budget_bs : 0}
                    label={`${b.name} — ${b.spent_bs.toFixed(0)} / ${b.budget_bs.toFixed(0)} Bs`}
                    showPercentage
                  />
                </View>
              ))}
            </Card>
          </View>
        )}

        {/* Recent activity */}
        {recentPrices.length > 0 && (
          <View>
            <SectionHeader title="Actividad reciente" actionLabel="Comparar" onAction={() => navigation.navigate('Compare')} />
            <Card variant="default" padding={14}>
              {recentPrices.map((p, i) => (
                <View key={`${p.product_name}-${p.store_name}-${i}`}>
                  {i > 0 && <Divider marginVertical={4} />}
                  <ListItem
                    icon="pricetag-outline"
                    iconColor={colors.emerald}
                    title={p.product_name}
                    subtitle={`${p.store_name} — ${p.price_bs.toFixed(2)} Bs`}
                    right={
                      p.price_usd ? (
                        <Text style={{ fontSize: 12, fontWeight: '600', color: colors.usdGreen }}>${p.price_usd.toFixed(2)}</Text>
                      ) : undefined
                    }
                  />
                </View>
              ))}
            </Card>
          </View>
        )}

        {/* Settings row */}
        <View>
          <SectionHeader title="Configuración" />
          <Card variant="default" padding={18}>
            <View style={styles.settingsRow}>
              <IconButton
                name="settings-outline"
                label="Ajustes"
                color={colors.textMuted}
                onPress={() => navigation.navigate('Settings')}
              />
              <IconButton
                name="cloud-download-outline"
                label="Respaldo"
                color={colors.textMuted}
                onPress={() => navigation.navigate('ImportExport')}
              />
            </View>
          </Card>
        </View>
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 56,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: 10,
    right: -30,
  },
  greeting: { fontSize: 15, fontWeight: '500' },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -1, marginTop: 2 },
  body: { padding: 16, gap: 18, marginTop: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12 },
  actionsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  settingsRow: { flexDirection: 'row', justifyContent: 'space-evenly' },
});
