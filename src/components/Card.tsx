import React from 'react';
import { View, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'highlighted';
  onPress?: () => void;
  onLongPress?: () => void;
  padding?: number;
  style?: ViewStyle;
}

export function Card({ children, variant = 'default', onPress, onLongPress, padding = 16, style }: CardProps) {
  const { colors } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding,
    ...(variant === 'elevated' && {
      elevation: 3,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      shadowColor: colors.shadow,
    }),
    ...(variant === 'outlined' && {
      borderWidth: 1,
      borderColor: colors.border,
    }),
    ...(variant === 'highlighted' && {
      borderWidth: 1.5,
      borderColor: colors.emerald,
      backgroundColor: colors.bgSecondary,
    }),
    ...(variant === 'default' && {
      elevation: 2,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowColor: colors.shadow,
      borderWidth: 1,
      borderColor: colors.border,
    }),
  };

  if (onPress || onLongPress) {
    return (
      <TouchableOpacity style={[cardStyle, style]} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.7}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[cardStyle, style]}>{children}</View>;
}
