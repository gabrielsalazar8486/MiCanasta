import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  priceBs: number;
  priceUsd: number;
}

export default function PriceDisplay({ priceBs, priceUsd }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.bs, { color: colors.textPrimary }]}>Bs {priceBs.toFixed(2)}</Text>
      <View style={[styles.usdBadge, { backgroundColor: colors.bgSecondary }]}>
        <Text style={[styles.usd, { color: colors.usdGreen }]}>$ {priceUsd.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  bs: { fontSize: 16, fontWeight: '700' },
  usdBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  usd: { fontSize: 13, fontWeight: '600' },
});
