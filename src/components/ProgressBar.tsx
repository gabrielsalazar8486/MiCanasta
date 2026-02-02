import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
  label?: string;
  showPercentage?: boolean;
}

export function ProgressBar({ progress, color, label, showPercentage }: ProgressBarProps) {
  const { colors } = useTheme();
  const c = color ?? colors.emerald;
  const clamped = Math.min(1, Math.max(0, progress));
  const overBudget = progress > 1;

  return (
    <View style={{ gap: 4 }}>
      {(label || showPercentage) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {label && <Text style={{ fontSize: 13, color: colors.textPrimary, fontWeight: '500' }}>{label}</Text>}
          {showPercentage && (
            <Text style={{ fontSize: 12, fontWeight: '600', color: overBudget ? colors.danger : colors.textMuted }}>
              {Math.round(progress * 100)}%
            </Text>
          )}
        </View>
      )}
      <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.bgChip, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${clamped * 100}%`, borderRadius: 4, backgroundColor: overBudget ? colors.danger : c }} />
      </View>
    </View>
  );
}
