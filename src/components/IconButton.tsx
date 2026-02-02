import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface IconButtonProps {
  name: keyof typeof Ionicons.glyphMap;
  label?: string;
  onPress: () => void;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  bgColor?: string;
}

const SIZES = { sm: { box: 40, icon: 20 }, md: { box: 52, icon: 26 }, lg: { box: 64, icon: 30 } };

export function IconButton({ name, label, onPress, size = 'md', color, bgColor }: IconButtonProps) {
  const { colors } = useTheme();
  const s = SIZES[size];
  const c = color ?? colors.emerald;
  const bg = bgColor ?? c + '18';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={{ alignItems: 'center', gap: 6 }}>
      <View style={{ width: s.box, height: s.box, borderRadius: s.box / 2, backgroundColor: bg, justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name={name} size={s.icon} color={c} />
      </View>
      {label && <Text style={{ fontSize: 12, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' }}>{label}</Text>}
    </TouchableOpacity>
  );
}
