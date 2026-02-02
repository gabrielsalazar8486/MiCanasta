import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'currency' | 'danger' | 'neutral';
}

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const { colors } = useTheme();

  const variants: Record<string, { bg: string; text: string }> = {
    success: { bg: colors.successBg, text: colors.success },
    currency: { bg: colors.usdGreen + '20', text: colors.usdGreen },
    danger: { bg: colors.dangerBg, text: colors.danger },
    neutral: { bg: colors.bgChip, text: colors.textMuted },
  };

  const v = variants[variant];

  return (
    <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: v.bg }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: v.text }}>{label}</Text>
    </View>
  );
}
