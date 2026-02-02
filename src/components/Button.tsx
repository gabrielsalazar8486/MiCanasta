import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
}

export function Button({ title, onPress, variant = 'primary', size = 'md', icon, loading, disabled }: ButtonProps) {
  const { colors } = useTheme();

  const heights = { sm: 36, md: 44, lg: 52 };
  const fontSizes = { sm: 13, md: 15, lg: 17 };
  const iconSizes = { sm: 16, md: 18, lg: 20 };
  const paddings = { sm: 12, md: 16, lg: 20 };

  const variants: Record<string, { bg: string; text: string; border?: string }> = {
    primary: { bg: colors.emerald, text: colors.textOnPrimary },
    secondary: { bg: colors.bgSecondary, text: colors.emerald },
    outline: { bg: 'transparent', text: colors.emerald, border: colors.emerald },
    ghost: { bg: 'transparent', text: colors.emerald },
    danger: { bg: colors.danger, text: '#FFFFFF' },
  };

  const v = variants[variant];

  const containerStyle: ViewStyle = {
    height: heights[size],
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: paddings[size],
    backgroundColor: v.bg,
    opacity: disabled ? 0.5 : 1,
    gap: 6,
    ...(v.border ? { borderWidth: 1.5, borderColor: v.border } : {}),
  };

  return (
    <TouchableOpacity style={containerStyle} onPress={onPress} disabled={disabled || loading} activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={iconSizes[size]} color={v.text} />}
          <Text style={{ fontSize: fontSizes[size], fontWeight: '600', color: v.text }}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
